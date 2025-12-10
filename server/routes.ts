import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertCalendarTaskSchema,
  insertSubjectSchema,
  insertTimetableSchema,
  insertStudyTodoSchema,
  insertStudyRecordSchema,
  insertUserTestResultSchema,
  insertWeeklyContentSchema,
  updateWeeklyContentSchema,
  insertDailyPlanSchema,
  insertTimeBlockSchema,
  insertReflectionSchema,
  insertReviewScheduleSchema,
  insertMonthlyPlanSchema,
  insertUserSettingsSchema,
  insertAcademicEventSchema,
} from "@shared/schema";
import { getTimetableTemplate, dayNames } from "./data/timetableTemplates";
import { getSubjectCurriculumContent, type SchoolLevel } from "@shared/curriculum-content";
import { google } from "googleapis";
import { randomBytes } from "crypto";
import OpenAI from "openai";
import multer from "multer";
import { parse as parseHWP } from "hwp.js";
import PDFDocument from "pdfkit";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const REDIRECT_URI =
  process.env.NODE_ENV === "development"
    ? "https://fa24dea9-70dd-4cfa-980d-7acc7e5029f6-00-1tsdbm1p8t480.sisko.replit.dev/auth/user-login/google/callback"
    : "https://sturship-gimyangu062.replit.app/auth/user-login/google/callback";

// OAuth2 클라이언트 설정 (Calendar API용)
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  REDIRECT_URI,
);

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events.readonly",
  "https://www.googleapis.com/auth/calendar.events",
];

console.log("REDIRECT_URI: ", REDIRECT_URI);

// OAuth2 클라이언트 설정 (사용자 로그인용)
const userOauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  // `${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : "http://localhost:5000"}/auth/user-login/google/callback`,
  REDIRECT_URI,
);

const USER_SCOPES = [
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events.readonly",
  "https://www.googleapis.com/auth/calendar.events",
];

// Helper function to ensure fresh access token with auto-refresh
async function getAuthenticatedOAuth2Client() {
  const token = await storage.getGoogleToken();

  if (!token) {
    throw new Error("NOT_CONNECTED");
  }

  oauth2Client.setCredentials({
    access_token: token.accessToken,
    refresh_token: token.refreshToken ?? undefined,
    expiry_date: new Date(token.expiryDate).getTime(),
  });

  // Check if token is expired or about to expire (within 5 minutes)
  const expiryTime = new Date(token.expiryDate).getTime();
  const now = Date.now();
  const fiveMinutes = 5 * 60 * 1000;

  if (expiryTime - now < fiveMinutes) {
    if (!token.refreshToken) {
      throw new Error("TOKEN_EXPIRED_NO_REFRESH");
    }

    try {
      const { credentials } = await oauth2Client.refreshAccessToken();

      // Update token in storage
      await storage.updateGoogleToken({
        accessToken: credentials.access_token!,
        expiryDate: new Date(credentials.expiry_date!).toISOString(),
      });

      oauth2Client.setCredentials(credentials);
    } catch (error) {
      console.error("Failed to refresh token:", error);

      // Clear refresh token and expire access token immediately
      // so requiresReauth and isExpired both become true
      await storage.updateGoogleToken({
        refreshToken: null,
        expiryDate: new Date().toISOString(),
      });

      throw new Error("TOKEN_REFRESH_FAILED");
    }
  }

  return oauth2Client;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // User Login OAuth Routes
  app.get("/auth/user-login/google", (req, res) => {
    // Generate cryptographically secure random state for CSRF protection
    const state = randomBytes(32).toString("hex");
    req.session.regenerate((err) => {
      if (err) {
        console.error(
          "[User Login] Failed to regenerate session during state generation:",
          err,
        );
        return res.redirect("/?error=session_error");
      }
      req.session.oauthState = state;

      const authUrl = userOauth2Client.generateAuthUrl({
        access_type: "offline",
        scope: USER_SCOPES,
        prompt: "consent",
        state: state,
        redirect_uri: REDIRECT_URI,
      });
      req.session.save((saveErr) => {
        if (saveErr) {
          console.error("[User Login] Failed to save session:", saveErr);
          return res.redirect("/?error=session_error");
        }
        res.redirect(authUrl);
      });
    });
  });

  app.get("/auth/user-login/google/callback", async (req, res) => {
    const { code, state } = req.query;

    console.log("code: ", code);
    console.log("state: ", state);
    console.log("session: ", req.session);
    // Verify state parameter for CSRF protection
    if (!state || state !== req.session.oauthState) {
      console.error("[User Login] Invalid or missing state parameter");
      return res.redirect("/?error=invalid_state");
    }

    // Clear the state from session
    delete req.session.oauthState;

    if (!code || typeof code !== "string") {
      return res.redirect("/?error=auth_failed");
    }

    try {
      const { tokens } = await userOauth2Client.getToken(code);
      userOauth2Client.setCredentials(tokens);

      // Get user info from Google
      const oauth2 = google.oauth2({ version: "v2", auth: userOauth2Client });
      const { data } = await oauth2.userinfo.get();

      if (!data.id || !data.email || !data.name) {
        throw new Error("Incomplete user data from Google");
      }

      // Check if user exists
      let user = await storage.getUserByGoogleId(data.id);

      if (user) {
        // Update last login time
        user = (await storage.updateUserLastLogin(user.id)) || user;
      } else {
        // Create new user
        user = await storage.createUser({
          googleId: data.id,
          email: data.email,
          name: data.name,
          picture: data.picture || undefined,
        });
      }

      // Save Google Calendar tokens (combined login + calendar flow)
      if (tokens.access_token && tokens.expiry_date) {
        await storage.saveGoogleToken({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token ?? null,
          expiryDate: new Date(tokens.expiry_date).toISOString(),
        });
        console.log("[User Login] Calendar tokens saved successfully");
      }

      // Regenerate session to prevent session fixation
      req.session.regenerate((err) => {
        if (err) {
          console.error("[User Login] Failed to regenerate session:", err);
          return res.redirect("/?error=session_error");
        }

        // Set user ID in the new session
        req.session.userId = user.id;

        // Save session and redirect
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error("[User Login] Failed to save session:", saveErr);
            return res.redirect("/?error=session_error");
          }
          res.redirect("/?login=success");
        });
      });
    } catch (error) {
      console.error("Error during user login:", error);
      res.redirect("/?error=auth_failed");
    }
  });

  // Google OAuth Routes (for Calendar API)
  app.get("/auth/google", (req, res) => {
    console.log("[Google OAuth] Starting authentication flow");
    console.log(
      "[Google OAuth] Client ID:",
      process.env.GOOGLE_CLIENT_ID?.substring(0, 20) + "...",
    );
    console.log("[Google OAuth] Redirect URI:", REDIRECT_URI);

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: SCOPES,
      prompt: "consent",
    });

    console.log(
      "[Google OAuth] Generated auth URL:",
      authUrl.substring(0, 100) + "...",
    );
    res.redirect(authUrl);
  });

  app.get("/auth/google/callback", async (req, res) => {
    const { code } = req.query;

    if (!code || typeof code !== "string") {
      return res.status(400).send("Authorization code missing");
    }

    try {
      const { tokens } = await oauth2Client.getToken(code);

      // 토큰 저장
      await storage.saveGoogleToken({
        accessToken: tokens.access_token!,
        refreshToken: tokens.refresh_token,
        expiryDate: new Date(tokens.expiry_date!).toISOString(),
      });

      // 프론트엔드로 리디렉션
      res.redirect("/calendar?connected=true");
    } catch (error) {
      console.error("Error exchanging code for tokens:", error);
      res.redirect("/calendar?error=auth_failed");
    }
  });

  // Google API Routes
  app.get("/api/google/status", async (req, res) => {
    try {
      const token = await storage.getGoogleToken();

      // Disable caching and ETag to ensure fresh requiresReauth state
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.removeHeader("ETag");

      if (!token) {
        return res.json({
          connected: false,
          requiresReauth: false,
        });
      }

      // Check if token is expired
      const expiryTime = new Date(token.expiryDate).getTime();
      const now = Date.now();
      const isExpired = expiryTime <= now;
      const hasRefreshToken = !!token.refreshToken;

      // Require reauth if:
      // 1. Token is expired and no refresh token exists
      // 2. No refresh token exists (regardless of expiry, since refresh will fail)
      const requiresReauth = !hasRefreshToken;

      res.json({
        connected: true,
        expiryDate: token.expiryDate,
        isExpired,
        requiresReauth,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to check status" });
    }
  });

  app.post("/api/google/sync", async (req, res) => {
    try {
      const authenticatedClient = await getAuthenticatedOAuth2Client();

      // Calendar API 클라이언트
      const calendar = google.calendar({
        version: "v3",
        auth: authenticatedClient,
      });

      // 현재 날짜부터 30일 후까지 이벤트 가져오기
      const now = new Date();
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);

      const response = await calendar.events.list({
        calendarId: "primary",
        timeMin: now.toISOString(),
        timeMax: futureDate.toISOString(),
        singleEvents: true,
        orderBy: "startTime",
      });

      const events = response.data.items || [];

      // Google Calendar 이벤트를 캘린더 태스크로 변환 (중복 방지)
      let syncedCount = 0;
      let updatedCount = 0;

      for (const event of events) {
        if (!event.start || !event.summary || !event.id) continue;

        const dueDate = event.start.date || event.start.dateTime?.split("T")[0];
        if (!dueDate) continue;

        // 이미 동기화된 이벤트인지 확인
        const existingTask = await storage.getCalendarTaskByGoogleEventId(
          event.id,
        );

        if (existingTask) {
          // 기존 태스크 업데이트
          await storage.updateCalendarTask(existingTask.id, {
            title: event.summary,
            description: event.description || null,
            dueDate: dueDate,
          });
          updatedCount++;
        } else {
          // 새 태스크 생성
          const newTask = await storage.createCalendarTask({
            title: event.summary,
            description: event.description || null,
            dueDate: dueDate,
          });

          // source와 googleEventId 업데이트
          await storage.updateCalendarTask(newTask.id, {
            source: "google",
            googleEventId: event.id,
          });
          syncedCount++;
        }
      }

      res.json({
        message: "Sync completed",
        syncedCount,
        updatedCount,
        totalEvents: events.length,
      });
    } catch (error: any) {
      console.error("Error syncing calendar:", error);

      if (error.message === "NOT_CONNECTED") {
        return res
          .status(401)
          .json({ error: "Not connected to Google Calendar" });
      }

      if (error.message === "TOKEN_EXPIRED_NO_REFRESH") {
        return res.status(401).json({
          error:
            "Token expired and no refresh token available. Please reconnect.",
          requiresReauth: true,
        });
      }

      if (error.message === "TOKEN_REFRESH_FAILED") {
        return res.status(401).json({
          error: "Failed to refresh access token. Please reconnect.",
          requiresReauth: true,
        });
      }

      res.status(500).json({ error: "Failed to sync calendar" });
    }
  });

  app.post("/api/google/disconnect", async (req, res) => {
    try {
      await storage.deleteGoogleToken();
      res.json({ message: "Disconnected successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to disconnect" });
    }
  });

  // Calendar Tasks
  app.get("/api/calendar-tasks", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { date, month, includeShared } = req.query;
      
      // Calculate groupId if includeShared is requested
      let groupId: string | null = null;
      if (includeShared === "true") {
        const settings = await storage.getUserSettings(userId);
        if (settings?.schoolName && settings?.grade && settings?.className) {
          groupId = `${settings.schoolName}-${settings.grade}-${settings.className}`;
        }
      }

      if (date && typeof date === "string") {
        // Validate date format (YYYY-MM-DD)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return res
            .status(400)
            .json({ error: "Invalid date format. Expected YYYY-MM-DD" });
        }
        const tasks = await storage.getCalendarTasksByUserAndDate(userId, date);
        return res.json(tasks);
      }

      if (month && typeof month === "string") {
        // Validate month format (YYYY-MM)
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
          return res
            .status(400)
            .json({ error: "Invalid month format. Expected YYYY-MM" });
        }
        if (includeShared === "true") {
          const tasks = await storage.getCalendarTasksByUserAndMonthWithGroup(
            userId,
            month,
            groupId,
          );
          return res.json(tasks);
        }
        const tasks = await storage.getCalendarTasksByUserAndMonth(
          userId,
          month,
        );
        return res.json(tasks);
      }

      if (includeShared === "true") {
        const tasks = await storage.getCalendarTasksByUserAndGroup(userId, groupId);
        return res.json(tasks);
      }
      
      const tasks = await storage.getCalendarTasksByUser(userId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch calendar tasks" });
    }
  });

  app.post("/api/calendar-tasks", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { scope } = req.body;
      
      // Calculate groupId if scope is shared
      let groupId: string | null = null;
      if (scope === "shared") {
        const settings = await storage.getUserSettings(userId);
        if (settings?.schoolName && settings?.grade && settings?.className) {
          groupId = `${settings.schoolName}-${settings.grade}-${settings.className}`;
        }
      }
      
      const validated = insertCalendarTaskSchema.parse({
        ...req.body,
        userId: userId,
        scope: scope || "personal",
        groupId: groupId,
      });
      const task = await storage.createCalendarTask(validated);

      // Sync to Google Calendar if connected
      try {
        const authClient = await getAuthenticatedOAuth2Client();
        const calendar = google.calendar({ version: "v3", auth: authClient });

        // Create event in Google Calendar
        const event = {
          summary: task.title,
          description: task.description || "",
          start: {
            date: task.dueDate,
            timeZone: "Asia/Seoul",
          },
          end: {
            date: task.dueDate,
            timeZone: "Asia/Seoul",
          },
          colorId:
            task.category === "시험"
              ? "11"
              : task.category === "과제"
                ? "5"
                : "9",
        };

        const googleEvent = await calendar.events.insert({
          calendarId: "primary",
          requestBody: event,
        });

        console.log(
          "[Calendar Sync] Event created in Google Calendar:",
          googleEvent.data.id,
        );

        // Update task with Google Calendar event ID
        if (googleEvent.data.id) {
          await storage.updateCalendarTaskGoogleEventId(
            task.id,
            googleEvent.data.id,
          );
        }
      } catch (syncError: any) {
        // Don't fail the request if Google sync fails, just log it
        console.log(
          "[Calendar Sync] Failed to sync to Google Calendar:",
          syncError.message,
        );
      }

      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Toggle D-day status for calendar task
  app.patch("/api/calendar-tasks/:id/dday", async (req, res) => {
    try {
      const { id } = req.params;
      const { isDday } = req.body;
      
      if (typeof isDday !== "number" && typeof isDday !== "boolean") {
        return res.status(400).json({ error: "isDday must be a number or boolean" });
      }
      
      const isDdayValue = typeof isDday === "boolean" ? (isDday ? 1 : 0) : isDday;
      const task = await storage.updateCalendarTaskDday(id, isDdayValue);
      res.json(task);
    } catch (error) {
      console.error("Error updating D-day status:", error);
      res.status(500).json({ error: "Failed to update D-day status" });
    }
  });

  // Get all D-day tasks
  app.get("/api/calendar-tasks/dday", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const tasks = await storage.getDdayTasksByUser(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching D-day tasks:", error);
      res.status(500).json({ error: "Failed to fetch D-day tasks" });
    }
  });

  // User API Routes
  app.get("/api/user/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.json({ loggedIn: false });
      }

      const user = await storage.getUserById(req.session.userId);
      if (!user) {
        req.session.userId = undefined;
        return res.json({ loggedIn: false });
      }

      res.json({
        loggedIn: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          picture: user.picture,
        },
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/user/logout", async (req, res) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying session:", err);
          return res.status(500).json({ error: "Failed to logout" });
        }
        res.json({ message: "Logged out successfully" });
      });
    } catch (error) {
      console.error("Error during logout:", error);
      res.status(500).json({ error: "Failed to logout" });
    }
  });

  // User Test Result API Routes (supporting both singular and plural endpoints)
  app.get("/api/user-test-result", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      const result = await storage.getUserTestResult(userId);
      if (!result) {
        return res.json(null);
      }

      res.json(result);
    } catch (error) {
      console.error("Error fetching test result:", error);
      res.status(500).json({ error: "Failed to fetch test result" });
    }
  });

  app.get("/api/user-test-results", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      const result = await storage.getUserTestResult(userId);
      if (!result) {
        return res.json(null);
      }

      res.json(result);
    } catch (error) {
      console.error("Error fetching test result:", error);
      res.status(500).json({ error: "Failed to fetch test result" });
    }
  });

  app.post("/api/user-test-result", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      const validated = insertUserTestResultSchema.parse({
        ...req.body,
        userId: userId,
      });

      const result = await storage.upsertUserTestResult(validated);
      res.status(201).json(result);
    } catch (error) {
      console.error("Error saving test result:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.delete("/api/user-test-result", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      const success = await storage.deleteUserTestResult(userId);
      if (!success) {
        return res.status(404).json({ error: "Test result not found" });
      }

      res.json({ message: "Test result deleted successfully" });
    } catch (error) {
      console.error("Error deleting test result:", error);
      res.status(500).json({ error: "Failed to delete test result" });
    }
  });

  // User Settings API Routes
  app.get("/api/settings", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const settings = await storage.getUserSettings(userId);
      if (!settings) {
        return res.json({
          userId,
          schoolLevel: "high",
          grade: 1,
          schoolRegion: null,
          schoolName: null,
        });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.put("/api/settings", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertUserSettingsSchema.parse({
        ...req.body,
        userId,
        updatedAt: new Date().toISOString(),
      });
      const settings = await storage.upsertUserSettings(validated);
      res.json(settings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // School Search API (NEIS)
  app.get("/api/schools/search", async (req, res) => {
    try {
      const { region, keyword } = req.query;
      if (!keyword || typeof keyword !== "string" || keyword.length < 2) {
        return res.json([]);
      }

      const neisApiKey = process.env.NEIS_API_KEY;

      const params = new URLSearchParams({
        Type: "json",
        pIndex: "1",
        pSize: "20",
        SCHUL_NM: keyword,
      });

      if (neisApiKey) {
        params.append("KEY", neisApiKey);
      }

      if (region && typeof region === "string") {
        params.append("ATPT_OFCDC_SC_CODE", region);
      }

      const url = `https://open.neis.go.kr/hub/schoolInfo?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.schoolInfo && data.schoolInfo[1]?.row) {
        const schools = data.schoolInfo[1].row.map((school: any) => ({
          code: school.SD_SCHUL_CODE,
          name: school.SCHUL_NM,
          address: school.ORG_RDNMA,
          region: school.ATPT_OFCDC_SC_CODE,
          regionName: school.ATPT_OFCDC_SC_NM,
          schoolLevel: school.SCHUL_KND_SC_NM,
        }));
        res.json(schools);
      } else {
        res.json([]);
      }
    } catch (error) {
      console.error("Error searching schools:", error);
      res.json([]);
    }
  });

  // Academic Events API Routes
  app.get("/api/academic-events", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const includeShared = req.query.includeShared === "true";
      
      if (includeShared) {
        const userSettings = await storage.getUserSettings(userId);
        let groupId: string | null = null;
        
        if (userSettings?.schoolName && userSettings?.grade && userSettings?.className) {
          groupId = `${userSettings.schoolName}-${userSettings.grade}-${userSettings.className}`;
        }
        
        const events = await storage.getAcademicEventsByUserAndGroup(userId, groupId);
        res.json(events);
      } else {
        const events = await storage.getAcademicEventsByUser(userId);
        res.json(events);
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch academic events" });
    }
  });

  app.post("/api/academic-events", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { scope = "personal" } = req.body;
      
      let groupId: string | null = null;
      if (scope === "shared") {
        const userSettings = await storage.getUserSettings(userId);
        if (userSettings?.schoolName && userSettings?.grade && userSettings?.className) {
          groupId = `${userSettings.schoolName}-${userSettings.grade}-${userSettings.className}`;
        }
      }
      
      const validated = insertAcademicEventSchema.parse({
        ...req.body,
        userId,
        scope,
        groupId,
      });
      const event = await storage.createAcademicEvent(validated);
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/academic-events/:id", async (req, res) => {
    try {
      const event = await storage.updateAcademicEvent(req.params.id, req.body);
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Failed to update academic event" });
    }
  });

  app.delete("/api/academic-events/:id", async (req, res) => {
    try {
      await storage.deleteAcademicEvent(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete academic event" });
    }
  });

  // HWP File Upload for Academic Calendar
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      if (file.originalname.endsWith(".hwp")) {
        cb(null, true);
      } else {
        cb(new Error("HWP 파일만 업로드 가능합니다."));
      }
    },
  });

  // Helper function to extract text from HWP document
  function extractTextFromHWP(hwpDoc: any): string {
    let text = "";
    try {
      if (hwpDoc.sections) {
        for (const section of hwpDoc.sections) {
          if (section.content) {
            for (const paragraph of section.content) {
              if (paragraph.content) {
                for (const item of paragraph.content) {
                  if (typeof item === "string") {
                    text += item + "\n";
                  } else if (item.content) {
                    text += item.content + "\n";
                  }
                }
              }
            }
          }
        }
      }
    } catch (e) {
      console.error("Error extracting text:", e);
    }
    return text;
  }

  // Helper function to parse academic events from text
  function parseAcademicEvents(text: string): Array<{
    title: string;
    eventType: string;
    startDate: string;
    endDate?: string;
    description?: string;
  }> {
    const events: Array<{
      title: string;
      eventType: string;
      startDate: string;
      endDate?: string;
      description?: string;
    }> = [];

    // Common Korean academic event patterns
    const datePatterns = [
      // Format: 2025.03.02 or 2025-03-02 or 2025/03/02
      /(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/g,
      // Format: 3월 2일 or 3. 2.
      /(\d{1,2})월\s*(\d{1,2})일/g,
    ];

    // Split text into lines and process
    const lines = text.split("\n").filter((line) => line.trim());

    for (const line of lines) {
      const trimmedLine = line.trim();

      // Try to find date patterns
      const dateMatch = trimmedLine.match(
        /(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/,
      );
      const monthDayMatch = trimmedLine.match(/(\d{1,2})월\s*(\d{1,2})일/);

      if (dateMatch || monthDayMatch) {
        let startDate: string;
        let title = trimmedLine;

        if (dateMatch) {
          const [, year, month, day] = dateMatch;
          startDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
          title = trimmedLine.replace(dateMatch[0], "").trim();
        } else if (monthDayMatch) {
          const [, month, day] = monthDayMatch;
          const currentYear = new Date().getFullYear();
          startDate = `${currentYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
          title = trimmedLine.replace(monthDayMatch[0], "").trim();
        } else {
          continue;
        }

        // Remove common date separators and clean title
        title = title
          .replace(/^[\s\-~:,]+/, "")
          .replace(/[\s\-~:,]+$/, "")
          .trim();

        if (title.length < 2) continue;

        // Determine event type based on keywords
        let eventType = "event";
        const lowerTitle = title.toLowerCase();

        if (
          lowerTitle.includes("개학") ||
          lowerTitle.includes("학기 시작") ||
          lowerTitle.includes("학기시작")
        ) {
          eventType = "semester_start";
        } else if (
          lowerTitle.includes("종업") ||
          lowerTitle.includes("학기 종료") ||
          lowerTitle.includes("학기종료") ||
          lowerTitle.includes("종료식")
        ) {
          eventType = "semester_end";
        } else if (
          lowerTitle.includes("중간고사") ||
          lowerTitle.includes("중간 고사") ||
          lowerTitle.includes("1차 지필")
        ) {
          eventType = "midterm";
        } else if (
          lowerTitle.includes("기말고사") ||
          lowerTitle.includes("기말 고사") ||
          lowerTitle.includes("2차 지필")
        ) {
          eventType = "final";
        } else if (
          lowerTitle.includes("방학 시작") ||
          lowerTitle.includes("방학시작")
        ) {
          eventType = "vacation_start";
        } else if (
          lowerTitle.includes("방학 종료") ||
          lowerTitle.includes("방학종료") ||
          lowerTitle.includes("방학 끝")
        ) {
          eventType = "vacation_end";
        } else if (
          lowerTitle.includes("공휴일") ||
          lowerTitle.includes("대체휴일") ||
          lowerTitle.includes("휴업일") ||
          lowerTitle.includes("휴일")
        ) {
          eventType = "holiday";
        }

        events.push({
          title,
          eventType,
          startDate,
        });
      }
    }

    return events;
  }

  app.post(
    "/api/academic-events/upload-hwp",
    upload.single("file"),
    async (req, res) => {
      try {
        const userId = req.session.userId || "guest-user";

        if (!req.file) {
          return res
            .status(400)
            .json({ error: "파일이 업로드되지 않았습니다." });
        }

        // Parse HWP file
        let extractedText = "";
        try {
          const uint8Array = new Uint8Array(req.file.buffer);
          const hwpDoc = parseHWP(uint8Array);
          extractedText = extractTextFromHWP(hwpDoc);
        } catch (hwpError) {
          console.error("HWP parsing error:", hwpError);
          // Try to extract text from raw buffer as fallback
          extractedText = req.file.buffer.toString("utf-8");
        }

        // Parse academic events from the extracted text
        const parsedEvents = parseAcademicEvents(extractedText);

        // If no events found with pattern matching, try using AI
        if (parsedEvents.length === 0 && extractedText.length > 10) {
          try {
            const aiResponse = await openai.chat.completions.create({
              model: "gpt-4o",
              messages: [
                {
                  role: "system",
                  content: `당신은 한국 학교의 학사력(학사일정)을 분석하는 전문가입니다. 
주어진 텍스트에서 학사일정을 추출해서 JSON 배열로 반환해주세요.
각 이벤트는 다음 형식을 따릅니다:
{
  "title": "일정 제목",
  "eventType": "semester_start|semester_end|midterm|final|vacation_start|vacation_end|event|holiday",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD" (선택사항, 기간이 있는 경우),
  "description": "추가 설명" (선택사항)
}

eventType 분류 기준:
- semester_start: 개학, 학기 시작
- semester_end: 종업, 학기 종료
- midterm: 중간고사, 1차 지필평가
- final: 기말고사, 2차 지필평가
- vacation_start: 방학 시작
- vacation_end: 방학 종료
- event: 일반 학교 행사
- holiday: 공휴일, 휴업일

JSON 배열만 반환하고 다른 텍스트는 포함하지 마세요.`,
                },
                {
                  role: "user",
                  content: `다음 텍스트에서 학사일정을 추출해주세요:\n\n${extractedText.substring(0, 4000)}`,
                },
              ],
              temperature: 0.3,
              max_tokens: 2000,
            });

            const aiContent = aiResponse.choices[0]?.message?.content || "[]";
            try {
              const jsonMatch = aiContent.match(/\[[\s\S]*\]/);
              if (jsonMatch) {
                const aiEvents = JSON.parse(jsonMatch[0]);
                parsedEvents.push(...aiEvents);
              }
            } catch (jsonError) {
              console.error("AI response JSON parsing error:", jsonError);
            }
          } catch (aiError) {
            console.error("AI parsing error:", aiError);
          }
        }

        // Save parsed events to database
        const createdEvents = [];
        for (const event of parsedEvents) {
          try {
            const validated = insertAcademicEventSchema.parse({
              ...event,
              userId,
            });
            const created = await storage.createAcademicEvent(validated);
            createdEvents.push(created);
          } catch (e) {
            console.error("Error creating event:", e, event);
          }
        }

        res.json({
          success: true,
          message: `${createdEvents.length}개의 학사일정이 추가되었습니다.`,
          events: createdEvents,
          rawText: extractedText.substring(0, 500), // Preview for debugging
        });
      } catch (error) {
        console.error("HWP upload error:", error);
        res.status(500).json({ error: "파일 처리 중 오류가 발생했습니다." });
      }
    },
  );

  // Sample Data Generation API Route
  app.post("/api/generate-sample-data", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const now = new Date();
      const { schoolLevel = "high", grade = 1 } = req.body;

      // Subject data by school level
      const subjectsBySchoolLevel: Record<
        string,
        { name: string; color: string; icon: string }[]
      > = {
        elementary: [
          { name: "국어", color: "#ef4444", icon: "📚" },
          { name: "수학", color: "#10b981", icon: "📐" },
          { name: "사회", color: "#f59e0b", icon: "🌏" },
          { name: "과학", color: "#8b5cf6", icon: "🔬" },
          { name: "영어", color: "#3b82f6", icon: "🌍" },
          { name: "체육", color: "#ec4899", icon: "⚽" },
          { name: "음악", color: "#14b8a6", icon: "🎵" },
          { name: "미술", color: "#f97316", icon: "🎨" },
        ],
        middle: [
          { name: "국어", color: "#ef4444", icon: "📚" },
          { name: "영어", color: "#3b82f6", icon: "🌍" },
          { name: "수학", color: "#10b981", icon: "📐" },
          { name: "과학", color: "#8b5cf6", icon: "🔬" },
          { name: "사회", color: "#f59e0b", icon: "🌏" },
          { name: "역사", color: "#a855f7", icon: "🏛️" },
          { name: "체육", color: "#ec4899", icon: "⚽" },
          { name: "음악", color: "#14b8a6", icon: "🎵" },
          { name: "미술", color: "#f97316", icon: "🎨" },
          { name: "기술·가정", color: "#64748b", icon: "🔧" },
        ],
        high: [
          { name: "국어", color: "#ef4444", icon: "📚" },
          { name: "영어", color: "#3b82f6", icon: "🌍" },
          { name: "수학", color: "#10b981", icon: "📐" },
          { name: "과학", color: "#8b5cf6", icon: "🔬" },
          { name: "사회", color: "#f59e0b", icon: "🌏" },
          { name: "체육", color: "#ec4899", icon: "⚽" },
          { name: "음악", color: "#14b8a6", icon: "🎵" },
          { name: "미술", color: "#f97316", icon: "🎨" },
        ],
      };

      const schoolLevelNames: Record<string, string> = {
        elementary: "초등학교",
        middle: "중학교",
        high: "고등학교",
      };

      const subjectData =
        subjectsBySchoolLevel[schoolLevel] || subjectsBySchoolLevel.high;

      // Create subjects
      const subjects = [];
      for (const data of subjectData) {
        const subject = await storage.createSubject({
          userId,
          name: data.name,
          color: data.color,
          icon: data.icon,
        });
        subjects.push(subject);
      }

      // Create weekly timetable (Mon-Fri, 9:00-15:00, 8 periods per day)
      const timetableData = [
        // Monday
        { day: 1, subject: subjects[0].id, start: "09:00", end: "09:50" },
        { day: 1, subject: subjects[1].id, start: "10:00", end: "10:50" },
        { day: 1, subject: subjects[2].id, start: "11:00", end: "11:50" },
        { day: 1, subject: subjects[3].id, start: "13:00", end: "13:50" },
        { day: 1, subject: subjects[4].id, start: "14:00", end: "14:50" },
        // Tuesday
        { day: 2, subject: subjects[1].id, start: "09:00", end: "09:50" },
        { day: 2, subject: subjects[2].id, start: "10:00", end: "10:50" },
        { day: 2, subject: subjects[0].id, start: "11:00", end: "11:50" },
        { day: 2, subject: subjects[5].id, start: "13:00", end: "13:50" },
        { day: 2, subject: subjects[3].id, start: "14:00", end: "14:50" },
        // Wednesday
        { day: 3, subject: subjects[2].id, start: "09:00", end: "09:50" },
        { day: 3, subject: subjects[0].id, start: "10:00", end: "10:50" },
        { day: 3, subject: subjects[4].id, start: "11:00", end: "11:50" },
        { day: 3, subject: subjects[1].id, start: "13:00", end: "13:50" },
        { day: 3, subject: subjects[6].id, start: "14:00", end: "14:50" },
        // Thursday
        { day: 4, subject: subjects[3].id, start: "09:00", end: "09:50" },
        { day: 4, subject: subjects[1].id, start: "10:00", end: "10:50" },
        { day: 4, subject: subjects[2].id, start: "11:00", end: "11:50" },
        { day: 4, subject: subjects[7].id, start: "13:00", end: "13:50" },
        { day: 4, subject: subjects[0].id, start: "14:00", end: "14:50" },
        // Friday
        { day: 5, subject: subjects[4].id, start: "09:00", end: "09:50" },
        { day: 5, subject: subjects[2].id, start: "10:00", end: "10:50" },
        { day: 5, subject: subjects[1].id, start: "11:00", end: "11:50" },
        { day: 5, subject: subjects[3].id, start: "13:00", end: "13:50" },
        { day: 5, subject: subjects[5].id, start: "14:00", end: "14:50" },
      ];

      for (const entry of timetableData) {
        await storage.createTimetableEntry({
          userId,
          subjectId: entry.subject,
          dayOfWeek: entry.day,
          startTime: entry.start,
          endTime: entry.end,
          room: `${Math.floor(Math.random() * 3) + 1}층 ${Math.floor(Math.random() * 10) + 1}반`,
        });
      }

      // Create 10 study todos
      const todoData = [
        {
          subject: subjects[0].id,
          title: "국어 문학 작품 분석 과제",
          desc: "현대시 3편 분석하기",
          priority: "high",
          daysFromNow: 3,
        },
        {
          subject: subjects[1].id,
          title: "영어 단어 암기",
          desc: "Unit 5 단어 50개",
          priority: "medium",
          daysFromNow: 5,
        },
        {
          subject: subjects[2].id,
          title: "수학 문제집 풀이",
          desc: "2단원 연습문제 완료",
          priority: "high",
          daysFromNow: 2,
        },
        {
          subject: subjects[3].id,
          title: "과학 실험 보고서",
          desc: "화학반응 실험 결과 정리",
          priority: "high",
          daysFromNow: 4,
        },
        {
          subject: subjects[4].id,
          title: "사회 프로젝트",
          desc: "지역사회 조사 발표 준비",
          priority: "medium",
          daysFromNow: 7,
        },
        {
          subject: subjects[2].id,
          title: "수학 중간고사 대비",
          desc: "1-2단원 복습",
          priority: "high",
          daysFromNow: 10,
        },
        {
          subject: subjects[1].id,
          title: "영어 에세이 작성",
          desc: "주제: My Future Dream",
          priority: "medium",
          daysFromNow: 6,
        },
        {
          subject: subjects[0].id,
          title: "국어 독서 감상문",
          desc: "필독서 읽고 감상문 쓰기",
          priority: "low",
          daysFromNow: 14,
        },
        {
          subject: subjects[3].id,
          title: "과학 수행평가",
          desc: "생명과학 PPT 준비",
          priority: "high",
          daysFromNow: 8,
        },
        {
          subject: subjects[4].id,
          title: "사회 퀴즈 준비",
          desc: "3단원 내용 정리",
          priority: "medium",
          daysFromNow: 4,
        },
      ];

      for (const todo of todoData) {
        const dueDate = new Date(now);
        dueDate.setDate(dueDate.getDate() + todo.daysFromNow);
        await storage.createTodo({
          userId,
          subjectId: todo.subject,
          title: todo.title,
          description: todo.desc,
          dueDate: dueDate.toISOString().split("T")[0],
          priority: todo.priority,
        });
      }

      // Create 5 study records (recent study sessions)
      const recordData = [
        {
          subject: subjects[2].id,
          date: -1,
          start: "14:00",
          duration: 90,
          notes: "이차방정식 풀이 연습",
          rating: 4,
        },
        {
          subject: subjects[1].id,
          date: -1,
          start: "16:00",
          duration: 60,
          notes: "영어 단어 암기 및 복습",
          rating: 5,
        },
        {
          subject: subjects[0].id,
          date: -2,
          start: "15:00",
          duration: 120,
          notes: "문학 작품 분석 및 감상문 작성",
          rating: 3,
        },
        {
          subject: subjects[3].id,
          date: -3,
          start: "13:30",
          duration: 75,
          notes: "화학 실험 노트 정리",
          rating: 4,
        },
        {
          subject: subjects[2].id,
          date: -4,
          start: "14:30",
          duration: 100,
          notes: "수학 문제집 2단원 풀이",
          rating: 5,
        },
      ];

      for (const record of recordData) {
        const studyDate = new Date(now);
        studyDate.setDate(studyDate.getDate() + record.date);
        await storage.createRecord({
          userId,
          subjectId: record.subject,
          studyDate: studyDate.toISOString().split("T")[0],
          startTime: record.start,
          endTime: `${parseInt(record.start.split(":")[0]) + Math.floor((parseInt(record.start.split(":")[1]) + record.duration) / 60)}:${(parseInt(record.start.split(":")[1]) + record.duration) % 60 === 0 ? "00" : (parseInt(record.start.split(":")[1]) + record.duration) % 60}`,
          duration: record.duration,
          notes: record.notes,
          rating: record.rating,
        });
      }

      // Get existing calendar tasks to avoid duplicates
      const existingCalendarTasks = await storage.getCalendarTasksByUser(userId);

      // Helper to check if a calendar task already exists
      const calendarTaskExists = (subjectName: string, suffix: string) => {
        return existingCalendarTasks.some(
          (t) => t.title?.includes(subjectName) && t.title?.includes(suffix),
        );
      };

      const calendarTemplates = [
        { suffix: "수행평가", category: "수행평가", daysFromNow: 5 },
        { suffix: "단원평가", category: "시험", daysFromNow: 10 },
        { suffix: "과제 제출", category: "과제", daysFromNow: 7 },
      ];

      let calendarCount = 0;
      for (let i = 0; i < Math.min(selectedSubjects.length, 5); i++) {
        const subject = selectedSubjects[i];
        const template = calendarTemplates[i % calendarTemplates.length];

        // Skip if a similar calendar task already exists
        if (calendarTaskExists(subject.name, template.suffix)) {
          continue;
        }

        const dueDate = new Date(now);
        dueDate.setDate(
          dueDate.getDate() +
            template.daysFromNow +
            Math.floor(Math.random() * 5),
        );

        await storage.createCalendarTask({
          userId,
          title: `${subject.name} ${template.suffix}`,
          description: `${schoolLevelNames[schoolLevel] || "고등학교"} ${grade}학년 ${template.category}`,
          dueDate: dueDate.toISOString().split("T")[0],
          category: template.category,
          color: subject.color,
          isAllDay: 1,
          isRecurring: 0,
        });
        calendarCount++;
      }

      res.json({
        message: "플래너 데이터가 성공적으로 생성되었습니다.",
        schoolLevel: schoolLevelNames[schoolLevel] || "고등학교",
        grade,
        testResult: { learningStyle, mbtiType },
        counts: {
          subjects: selectedSubjects.length,
          todos: todoCount,
          records: recordCount,
          calendarTasks: calendarCount,
        },
      });
    } catch (error) {
      console.error("Error generating planner data:", error);
      res.status(500).json({ error: "플래너 데이터 생성에 실패했습니다." });
    }
  });

  // Planner API Routes - Subjects
  app.get("/api/subjects", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const subjects = await storage.getSubjectsByUser(userId);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subjects" });
    }
  });

  app.get("/api/subjects/:id", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const subjects = await storage.getSubjectsByUser(userId);
      const subject = subjects.find((s) => s.id === req.params.id);
      if (!subject) {
        return res.status(404).json({ error: "Subject not found" });
      }
      res.json(subject);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subject" });
    }
  });

  app.post("/api/subjects", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertSubjectSchema.parse({
        ...req.body,
        userId: userId,
      });
      const subject = await storage.createSubject(validated);
      res.status(201).json(subject);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/subjects/bulk", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { subjects, schoolLevel, grade, autoFillWeeklyContent, semesterOption } = req.body;

      if (!Array.isArray(subjects) || subjects.length === 0) {
        return res.status(400).json({ error: "subjects array is required" });
      }

      const createdSubjects: Array<{ id: string; name: string; color: string }> = [];
      const weeklyContentsCreated: { subjectId: string; count: number }[] = [];
      const errors: { subjectName: string; error: string }[] = [];

      for (const subjectData of subjects) {
        try {
          const validated = insertSubjectSchema.parse({
            ...subjectData,
            userId: userId,
          });
          const subject = await storage.createSubject(validated);
          createdSubjects.push({
            id: subject.id,
            name: subject.name,
            color: subject.color || "#3b82f6",
          });

          if (autoFillWeeklyContent && schoolLevel && grade) {
            const curriculumContent = getSubjectCurriculumContent(
              schoolLevel as SchoolLevel,
              grade,
              subject.name
            );

            if (curriculumContent) {
              let contentCount = 0;
              const semestersToAdd = semesterOption === "semester1-only" 
                ? curriculumContent.semesters.filter(s => s.semester.endsWith("-1"))
                : semesterOption === "semester2-only"
                ? curriculumContent.semesters.filter(s => s.semester.endsWith("-2"))
                : curriculumContent.semesters;
              
              for (const semester of semestersToAdd) {
                for (const week of semester.weeks) {
                  try {
                    const weeklyContentData = insertWeeklyContentSchema.parse({
                      subjectId: subject.id,
                      semester: semester.semester,
                      week: week.week,
                      title: week.title,
                      content: week.content,
                      objectives: week.objectives,
                      resources: week.resources,
                    });
                    await storage.createWeeklyContent(weeklyContentData);
                    contentCount++;
                  } catch (weekError) {
                    console.error(`Error creating weekly content for ${subject.name} week ${week.week}:`, weekError);
                  }
                }
              }
              if (contentCount > 0) {
                weeklyContentsCreated.push({ subjectId: subject.id, count: contentCount });
              }
            }
          }
        } catch (subjectError) {
          console.error(`Error creating subject ${subjectData.name}:`, subjectError);
          errors.push({ 
            subjectName: subjectData.name || "unknown", 
            error: subjectError instanceof Error ? subjectError.message : "Unknown error" 
          });
        }
      }

      res.status(201).json({
        subjects: createdSubjects,
        weeklyContentsCreated,
        errors,
        message: `${createdSubjects.length}개 과목 생성 완료${errors.length > 0 ? `, ${errors.length}개 실패` : ""}`,
      });
    } catch (error) {
      console.error("Error in bulk create subjects:", error);
      res.status(400).json({ error: "Failed to create subjects" });
    }
  });

  app.patch("/api/subjects/:id", async (req, res) => {
    try {
      const subject = await storage.updateSubject(req.params.id, req.body);
      res.json(subject);
    } catch (error) {
      res.status(400).json({ error: "Failed to update subject" });
    }
  });

  app.patch("/api/subjects/:id", async (req, res) => {
    try {
      const subject = await storage.updateSubject(req.params.id, req.body);
      res.json(subject);
    } catch (error) {
      res.status(400).json({ error: "Failed to update subject" });
    }
  });

  app.delete("/api/subjects/:id", async (req, res) => {
    try {
      await storage.deleteSubject(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete subject" });
    }
  });

  app.delete("/api/subjects/reset/all", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const count = await storage.deleteAllSubjects(userId);
      res.json({ success: true, deletedCount: count });
    } catch (error) {
      res.status(400).json({ error: "Failed to reset subjects" });
    }
  });

  app.post("/api/subjects/batch-delete", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "ids array is required" });
      }
      const userSubjects = await storage.getSubjectsByUser(userId);
      const userSubjectIds = new Set(userSubjects.map((s) => s.id));
      const validIds = ids.filter((id) => userSubjectIds.has(id));
      if (validIds.length === 0) {
        return res.status(400).json({ error: "No valid subjects to delete" });
      }
      const count = await storage.deleteSubjectsBatch(validIds);
      res.json({ success: true, deletedCount: count });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete subjects" });
    }
  });

  // Add subject to timetable based on school level template
  app.post("/api/timetable/add-subject", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { subjectId, replaceSubjectId, periodsPerWeek } = req.body;

      if (!subjectId) {
        return res.status(400).json({ error: "subjectId is required" });
      }

      // Get user settings for school level
      const userSettings = await storage.getUserSettings(userId);
      const schoolLevel = userSettings?.schoolLevel || "high";

      // Get the subject to add
      const subjects = await storage.getSubjectsByUser(userId);
      const subject = subjects.find((s) => s.id === subjectId);
      if (!subject) {
        return res.status(404).json({ error: "Subject not found" });
      }

      // Get template for school level
      const template = getTimetableTemplate(schoolLevel);
      const classSlots = template.slots.filter((slot) => !slot.isLunch);

      // Validate template has proper weekday coverage
      if (template.days.length === 0) {
        return res.status(500).json({ error: "Template has no valid days" });
      }

      // Get existing timetable entries
      let existingEntries = await storage.getTimetableByUser(userId);

      // Track freed slots from replacement for priority allocation
      const freedSlots: { day: number; startTime: string; endTime: string }[] =
        [];
      let replacedCount = 0;

      // If replacing another subject, delete its entries first and capture their slots
      if (replaceSubjectId) {
        const entriesToDelete = existingEntries.filter(
          (e: { subjectId: string }) => e.subjectId === replaceSubjectId,
        );
        replacedCount = entriesToDelete.length;
        for (const entry of entriesToDelete) {
          // Capture the slot before deleting
          freedSlots.push({
            day: entry.dayOfWeek,
            startTime: entry.startTime,
            endTime: entry.endTime,
          });
          await storage.deleteTimetableEntry(entry.id);
        }
        // Refresh existing entries after deletion
        existingEntries = await storage.getTimetableByUser(userId);
      }

      // Build set of occupied slots after any deletions
      const occupiedSlots = new Set(
        existingEntries.map(
          (e: { dayOfWeek: number; startTime: string }) =>
            `${e.dayOfWeek}-${e.startTime}`,
        ),
      );

      // Build available slots list - prioritize freed slots when replacing
      const availableSlots: {
        day: number;
        startTime: string;
        endTime: string;
      }[] = [];

      // Add freed slots first (from replacement) - these get priority
      for (const slot of freedSlots) {
        const slotKey = `${slot.day}-${slot.startTime}`;
        if (!occupiedSlots.has(slotKey)) {
          availableSlots.push(slot);
        }
      }

      // Then add other available slots
      for (const day of template.days) {
        for (const slot of classSlots) {
          const slotKey = `${day}-${slot.startTime}`;
          if (
            !occupiedSlots.has(slotKey) &&
            !freedSlots.some(
              (f) => f.day === day && f.startTime === slot.startTime,
            )
          ) {
            availableSlots.push({
              day,
              startTime: slot.startTime,
              endTime: slot.endTime,
            });
          }
        }
      }

      // Determine how many periods to allocate
      // Priority: explicit periodsPerWeek > replacedCount (if positive) > default 5
      let requestedPeriods = 5;
      if (periodsPerWeek !== undefined && periodsPerWeek > 0) {
        requestedPeriods = periodsPerWeek;
      } else if (replaceSubjectId && replacedCount > 0) {
        requestedPeriods = replacedCount;
      }

      // Check capacity
      if (availableSlots.length < requestedPeriods) {
        return res.status(409).json({
          error: "시간표에 빈 시간이 부족합니다.",
          availableSlots: availableSlots.length,
          requestedPeriods,
        });
      }

      // Track which slots have been used
      const usedSlotKeys = new Set<string>();
      let addedCount = 0;
      const dayAddedCount: Record<number, number> = {};
      template.days.forEach((day) => {
        dayAddedCount[day] = 0;
      });

      // First: Use all freed slots (exact replacement)
      for (const slot of freedSlots) {
        if (addedCount >= requestedPeriods) break;
        const slotKey = `${slot.day}-${slot.startTime}`;
        if (!occupiedSlots.has(slotKey) && !usedSlotKeys.has(slotKey)) {
          await storage.createTimetableEntry({
            userId,
            subjectId: subject.id,
            dayOfWeek: slot.day,
            startTime: slot.startTime,
            endTime: slot.endTime,
            room: `${Math.floor(Math.random() * 3) + 1}층 ${Math.floor(Math.random() * 10) + 1}반`,
          });
          addedCount++;
          dayAddedCount[slot.day]++;
          usedSlotKeys.add(slotKey);
        }
      }

      // Second: Distribute remaining evenly across days (round-robin style)
      if (addedCount < requestedPeriods) {
        const remainingSlots = availableSlots.filter((slot) => {
          const slotKey = `${slot.day}-${slot.startTime}`;
          return !usedSlotKeys.has(slotKey);
        });

        // Sort by day for even distribution
        const slotsByDay: Record<
          number,
          { day: number; startTime: string; endTime: string }[]
        > = {};
        template.days.forEach((day) => {
          slotsByDay[day] = [];
        });
        for (const slot of remainingSlots) {
          slotsByDay[slot.day].push(slot);
        }

        // Round-robin allocation across days
        let dayIndex = 0;
        while (addedCount < requestedPeriods) {
          const day = template.days[dayIndex];
          const daySlots = slotsByDay[day];

          if (daySlots.length > 0) {
            const slot = daySlots.shift()!;
            const slotKey = `${slot.day}-${slot.startTime}`;

            await storage.createTimetableEntry({
              userId,
              subjectId: subject.id,
              dayOfWeek: slot.day,
              startTime: slot.startTime,
              endTime: slot.endTime,
              room: `${Math.floor(Math.random() * 3) + 1}층 ${Math.floor(Math.random() * 10) + 1}반`,
            });
            addedCount++;
            dayAddedCount[slot.day]++;
            usedSlotKeys.add(slotKey);
          }

          dayIndex = (dayIndex + 1) % template.days.length;

          // Break if no more slots available
          if (Object.values(slotsByDay).every((s) => s.length === 0)) break;
        }
      }

      const message = replaceSubjectId
        ? `기존 과목이 교체되고 ${addedCount}개의 시간표 항목이 추가되었습니다.`
        : `${addedCount}개의 시간표 항목이 추가되었습니다.`;

      res.json({
        success: true,
        message,
        addedCount,
      });
    } catch (error) {
      console.error("Error adding subject to timetable:", error);
      res.status(500).json({ error: "Failed to add subject to timetable" });
    }
  });

  // Weekly Contents
  app.get("/api/subjects/:subjectId/weekly-contents", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const subjects = await storage.getSubjectsByUser(userId);
      const subject = subjects.find((s) => s.id === req.params.subjectId);

      if (!subject) {
        return res.status(403).json({ error: "Access denied" });
      }

      const contents = await storage.getWeeklyContentsBySubject(
        req.params.subjectId,
      );
      res.json(contents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weekly contents" });
    }
  });

  app.post("/api/subjects/:subjectId/weekly-contents", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const subjects = await storage.getSubjectsByUser(userId);
      const subject = subjects.find((s) => s.id === req.params.subjectId);

      if (!subject) {
        return res.status(403).json({ error: "Access denied" });
      }

      const validated = insertWeeklyContentSchema.parse({
        ...req.body,
        subjectId: req.params.subjectId,
      });
      const content = await storage.createWeeklyContent(validated);
      res.status(201).json(content);
    } catch (error) {
      console.error("Error creating weekly content:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/weekly-contents/:id", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      const existingContent = await storage.getWeeklyContentById(req.params.id);
      if (!existingContent) {
        return res.status(404).json({ error: "Content not found" });
      }

      const subjects = await storage.getSubjectsByUser(userId);
      const subject = subjects.find((s) => s.id === existingContent.subjectId);
      if (!subject) {
        return res.status(403).json({ error: "Access denied" });
      }

      const validated = updateWeeklyContentSchema.parse(req.body);
      const content = await storage.updateWeeklyContent(
        req.params.id,
        validated,
      );
      res.json(content);
    } catch (error) {
      console.error("Error updating weekly content:", error);
      res.status(400).json({ error: "Failed to update weekly content" });
    }
  });

  app.delete("/api/weekly-contents/:id", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      const existingContent = await storage.getWeeklyContentById(req.params.id);
      if (!existingContent) {
        return res.status(404).json({ error: "Content not found" });
      }

      const subjects = await storage.getSubjectsByUser(userId);
      const subject = subjects.find((s) => s.id === existingContent.subjectId);
      if (!subject) {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteWeeklyContent(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete weekly content" });
    }
  });

  // Batch generate weekly contents for all subjects
  app.post("/api/weekly-contents/generate-all", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { semester, weekCount = 16 } = req.body;

      if (!semester) {
        return res.status(400).json({ error: "Semester is required" });
      }

      const subjects = await storage.getSubjectsByUser(userId);
      if (subjects.length === 0) {
        return res.status(400).json({ error: "No subjects found" });
      }

      let createdCount = 0;
      let skippedCount = 0;

      for (const subject of subjects) {
        const existingContents = await storage.getWeeklyContentsBySubject(
          subject.id,
        );
        const existingWeeks = new Set(
          existingContents
            .filter((c) => c.semester === semester)
            .map((c) => c.week),
        );

        for (let week = 1; week <= weekCount; week++) {
          if (existingWeeks.has(week)) {
            skippedCount++;
            continue;
          }

          await storage.createWeeklyContent({
            subjectId: subject.id,
            semester,
            week,
            weekLabel: `${week}주차`,
            title: `${subject.name} ${week}주차`,
            content: "",
            objectives: "",
            resources: "",
          });
          createdCount++;
        }
      }

      res.json({
        success: true,
        message: `${createdCount}개 주차 계획이 생성되었습니다 (${skippedCount}개 이미 존재)`,
        createdCount,
        skippedCount,
      });
    } catch (error) {
      console.error("Error generating weekly contents:", error);
      res.status(500).json({ error: "Failed to generate weekly contents" });
    }
  });

  // Timetable
  app.get("/api/timetable", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const timetable = await storage.getTimetableByUser(userId);
      res.json(timetable);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch timetable" });
    }
  });

  app.post("/api/timetable", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertTimetableSchema.parse({
        ...req.body,
        userId: userId,
      });
      const entry = await storage.createTimetableEntry(validated);
      res.status(201).json(entry);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/timetable/:id", async (req, res) => {
    try {
      const entry = await storage.updateTimetableEntry(req.params.id, req.body);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Failed to update timetable" });
    }
  });

  app.delete("/api/timetable/:id", async (req, res) => {
    try {
      await storage.deleteTimetableEntry(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete timetable" });
    }
  });

  // Study Todos
  app.get("/api/study-todos", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const todos = await storage.getTodosByUser(userId);
      res.json(todos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch todos" });
    }
  });

  app.post("/api/study-todos", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertStudyTodoSchema.parse({
        ...req.body,
        userId: userId,
      });
      const todo = await storage.createTodo(validated);
      res.status(201).json(todo);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/study-todos/:id", async (req, res) => {
    try {
      const todo = await storage.updateTodo(req.params.id, req.body);
      res.json(todo);
    } catch (error) {
      res.status(400).json({ error: "Failed to update todo" });
    }
  });

  app.delete("/api/study-todos/:id", async (req, res) => {
    try {
      await storage.deleteTodo(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete todo" });
    }
  });

  app.post("/api/study-todos/batch-delete", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "ids array is required" });
      }
      const userTodos = await storage.getTodosByUser(userId);
      const userTodoIds = new Set(userTodos.map((t) => t.id));
      const validIds = ids.filter((id) => userTodoIds.has(id));
      if (validIds.length === 0) {
        return res.status(400).json({ error: "No valid todos to delete" });
      }
      const count = await storage.deleteTodosBatch(validIds);
      res.json({ success: true, deletedCount: count });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete todos" });
    }
  });

  // Study Records
  app.get("/api/study-records", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { date } = req.query;
      const records = date
        ? await storage.getRecordsByUserAndDate(userId, date as string)
        : await storage.getRecordsByUser(userId);
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch records" });
    }
  });

  app.post("/api/study-records", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertStudyRecordSchema.parse({
        ...req.body,
        userId: userId,
      });
      const record = await storage.createRecord(validated);
      res.status(201).json(record);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.delete("/api/study-records/:id", async (req, res) => {
    try {
      await storage.deleteRecord(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete record" });
    }
  });

  app.post("/api/study-records/batch-delete", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "ids array is required" });
      }
      const userRecords = await storage.getRecordsByUser(userId);
      const userRecordIds = new Set(userRecords.map((r) => r.id));
      const validIds = ids.filter((id) => userRecordIds.has(id));
      if (validIds.length === 0) {
        return res.status(400).json({ error: "No valid records to delete" });
      }
      const count = await storage.deleteRecordsBatch(validIds);
      res.json({ success: true, deletedCount: count });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete records" });
    }
  });

  // Sample Test Result - 샘플 테스트 결과 생성
  app.post("/api/sample-test-result", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      // 샘플 테스트 결과 데이터
      const sampleResult = {
        userId: userId,
        completedAt: new Date().toISOString(),
        animalType1: "dolphin",
        animalType2: "dog",
        learningStyle: "visual",
        mbtiType: "ENFP",
        visualScore: 5,
        auditoryScore: 2,
        kinestheticScore: 1,
        readingScore: 4,
      };

      // 새 샘플 결과 저장 (upsert: 있으면 업데이트, 없으면 생성)
      const result = await storage.upsertUserTestResult(sampleResult);
      res.status(201).json(result);
    } catch (error) {
      console.error("Failed to create sample test result:", error);
      res.status(500).json({ error: "Failed to create sample test result" });
    }
  });

  // Daily Plans API
  app.get("/api/daily-plans", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const plans = await storage.getDailyPlansByUser(userId);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch daily plans" });
    }
  });

  app.get("/api/daily-plans/:date", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const plan = await storage.getDailyPlanByUserAndDate(
        userId,
        req.params.date,
      );
      res.json(plan || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch daily plan" });
    }
  });

  app.post("/api/daily-plans", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertDailyPlanSchema.parse({
        ...req.body,
        userId: userId,
      });
      const plan = await storage.createDailyPlan(validated);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/daily-plans/:id", async (req, res) => {
    try {
      const plan = await storage.updateDailyPlan(req.params.id, req.body);
      res.json(plan);
    } catch (error) {
      res.status(400).json({ error: "Failed to update daily plan" });
    }
  });

  // Monthly Plans API
  app.get("/api/monthly-plans", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const plans = await storage.getMonthlyPlansByUser(userId);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch monthly plans" });
    }
  });

  app.get("/api/monthly-plans/:yearMonth", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const plan = await storage.getMonthlyPlanByUserAndMonth(
        userId,
        req.params.yearMonth,
      );
      res.json(plan || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch monthly plan" });
    }
  });

  app.post("/api/monthly-plans", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertMonthlyPlanSchema.parse({
        ...req.body,
        userId: userId,
      });
      const plan = await storage.createMonthlyPlan(validated);
      res.json(plan);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/monthly-plans/:id", async (req, res) => {
    try {
      const updateSchema = insertMonthlyPlanSchema.partial();
      const validated = updateSchema.parse(req.body);
      const plan = await storage.updateMonthlyPlan(req.params.id, validated);
      res.json(plan);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data" });
    }
  });

  app.delete("/api/monthly-plans/:id", async (req, res) => {
    try {
      await storage.deleteMonthlyPlan(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete monthly plan" });
    }
  });

  // Time Blocks API
  app.get("/api/time-blocks/:date", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const blocks = await storage.getTimeBlocksByUserAndDate(
        userId,
        req.params.date,
      );
      res.json(blocks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch time blocks" });
    }
  });

  const hasTimeOverlap = (
    newStart: string,
    newEnd: string,
    existingStart: string,
    existingEnd: string,
  ): boolean => {
    const toMinutes = (time: string) => {
      const [h, m] = time.split(":").map(Number);
      return h * 60 + m;
    };
    const newStartMin = toMinutes(newStart);
    const newEndMin = toMinutes(newEnd);
    const existingStartMin = toMinutes(existingStart);
    const existingEndMin = toMinutes(existingEnd);
    return newStartMin < existingEndMin && newEndMin > existingStartMin;
  };

  // Helper function to generate review/preview schedules
  const generateStudySchedules = async (
    userId: string,
    block: {
      blockDate: string;
      title: string;
      subjectId?: string | null;
      mission?: string | null;
    },
  ) => {
    const blockDate = new Date(block.blockDate);
    const now = new Date().toISOString();

    // Generate review schedules (1일, 3일, 7일, 14일 후 복습)
    const reviewIntervals = [
      { days: 1, type: "1일 복습" },
      { days: 3, type: "3일 복습" },
      { days: 7, type: "7일 복습" },
      { days: 14, type: "14일 복습" },
    ];

    for (const interval of reviewIntervals) {
      const reviewDate = new Date(blockDate);
      reviewDate.setDate(reviewDate.getDate() + interval.days);

      await storage.createReviewSchedule({
        userId,
        subjectId: block.subjectId || null,
        originalDate: block.blockDate,
        originalContent: block.title,
        reviewType: interval.type,
        scheduledDate: reviewDate.toISOString().split("T")[0],
        reviewContent: block.mission || `${block.title} 복습`,
      });
    }

    // Generate preview schedule for next day (예습)
    const previewDate = new Date(blockDate);
    previewDate.setDate(previewDate.getDate() + 1);

    await storage.createReviewSchedule({
      userId,
      subjectId: block.subjectId || null,
      originalDate: block.blockDate,
      originalContent: block.title,
      reviewType: "예습",
      scheduledDate: previewDate.toISOString().split("T")[0],
      reviewContent: `${block.title} 다음 단계 예습`,
    });
  };

  app.post("/api/time-blocks", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertTimeBlockSchema.parse({
        ...req.body,
        userId: userId,
      });

      const existingBlocks = await storage.getTimeBlocksByUserAndDate(
        userId,
        validated.blockDate,
      );
      const hasConflict = existingBlocks.some((existing) =>
        hasTimeOverlap(
          validated.startTime,
          validated.endTime,
          existing.startTime,
          existing.endTime,
        ),
      );

      if (hasConflict) {
        return res
          .status(409)
          .json({ error: "해당 시간대에 이미 다른 블록이 존재합니다" });
      }

      const block = await storage.createTimeBlock(validated);

      // Auto-generate review and preview schedules if not a buffer block
      if (!validated.isBuffer && validated.title) {
        try {
          await generateStudySchedules(userId, {
            blockDate: validated.blockDate,
            title: validated.title,
            subjectId: validated.subjectId,
            mission: validated.mission,
          });
        } catch (scheduleError) {
          console.error("Failed to generate study schedules:", scheduleError);
          // Don't fail the request if schedule generation fails
        }
      }

      res.status(201).json(block);
    } catch (error) {
      console.error("Time block creation error:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/time-blocks/bulk", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { blocks } = req.body;

      if (!Array.isArray(blocks) || blocks.length === 0) {
        return res
          .status(400)
          .json({ error: "Invalid request: blocks must be a non-empty array" });
      }

      const uniqueDates = Array.from(
        new Set(blocks.map((b: { blockDate: string }) => b.blockDate)),
      );
      const existingBlocksByDate: Record<string, typeof blocks> = {};

      for (const date of uniqueDates) {
        const existing = await storage.getTimeBlocksByUserAndDate(userId, date);
        existingBlocksByDate[date] = [...existing];
      }

      const createdBlocks = [];
      let skippedCount = 0;

      for (const block of blocks) {
        const validated = insertTimeBlockSchema.parse({
          ...block,
          userId: userId,
        });

        const dateBlocks = existingBlocksByDate[validated.blockDate] || [];
        const hasConflict = dateBlocks.some((existing) =>
          hasTimeOverlap(
            validated.startTime,
            validated.endTime,
            existing.startTime,
            existing.endTime,
          ),
        );

        if (hasConflict) {
          skippedCount++;
          continue;
        }

        const created = await storage.createTimeBlock(validated);
        createdBlocks.push(created);
        existingBlocksByDate[validated.blockDate].push(created);
      }

      res.status(201).json({
        created: createdBlocks.length,
        skipped: skippedCount,
        blocks: createdBlocks,
      });
    } catch (error) {
      console.error("Bulk time block creation error:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/time-blocks/:id", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";

      // Get the original block to check if it's being completed
      const existingBlocks = await storage.getTimeBlocksByUserAndDate(
        userId,
        new Date().toISOString().split("T")[0],
      );
      const originalBlock = existingBlocks.find((b) => b.id === req.params.id);

      const block = await storage.updateTimeBlock(req.params.id, req.body);

      // If block is being completed and has strategy/learning style, update progress
      if (
        req.body.isCompleted === 1 &&
        block &&
        (block.strategyType || block.learningStyleType)
      ) {
        const focusLevel = req.body.focusLevel || 3; // Default focus level
        const basePoints = 10; // Base points per completion
        const focusMultiplier = focusLevel / 3; // Focus level affects points (1-5 -> 0.33-1.67)
        const earnedPoints = Math.round(basePoints * focusMultiplier);

        let progress = await storage.getStrategyProgressByUser(userId);

        if (!progress) {
          // Create new progress record
          progress = await storage.createStrategyProgress({
            userId,
            learningStyle: block.learningStyleType || null,
            distributedLevel: 1,
            retrievalLevel: 1,
            elaborationLevel: 1,
            interleavedLevel: 1,
            concreteLevel: 1,
            distributedPoints: 0,
            retrievalPoints: 0,
            elaborationPoints: 0,
            interleavedPoints: 0,
            concretePoints: 0,
          });
        }

        // Update points based on strategy type
        const updateData: Record<string, number> = {};
        if (block.strategyType) {
          const strategyType = block.strategyType;
          const pointsField = `${strategyType}Points` as keyof typeof progress;
          const levelField = `${strategyType}Level` as keyof typeof progress;

          const currentPoints = (progress[pointsField] as number) || 0;
          const newPoints = currentPoints + earnedPoints;
          updateData[`${strategyType}Points`] = newPoints;

          // Check for level up (every 100 points = 1 level, max 5)
          const currentLevel = (progress[levelField] as number) || 1;
          const newLevel = Math.min(5, Math.floor(newPoints / 100) + 1);
          if (newLevel > currentLevel) {
            updateData[`${strategyType}Level`] = newLevel;
          }
        }

        if (Object.keys(updateData).length > 0) {
          await storage.updateStrategyProgress(userId, updateData);
        }
      }

      res.json(block);
    } catch (error) {
      console.error("Time block update error:", error);
      res.status(400).json({ error: "Failed to update time block" });
    }
  });

  app.delete("/api/time-blocks/:id", async (req, res) => {
    try {
      await storage.deleteTimeBlock(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete time block" });
    }
  });

  // Reflections API
  app.get("/api/reflections", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const reflections = await storage.getReflectionsByUser(userId);
      res.json(reflections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reflections" });
    }
  });

  app.get("/api/reflections/:date/:type", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const reflection = await storage.getReflectionByUserAndDate(
        userId,
        req.params.date,
        req.params.type,
      );
      res.json(reflection || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reflection" });
    }
  });

  app.post("/api/reflections", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertReflectionSchema.parse({
        ...req.body,
        userId: userId,
      });
      const reflection = await storage.createReflection(validated);
      res.status(201).json(reflection);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/reflections/:id", async (req, res) => {
    try {
      const reflection = await storage.updateReflection(
        req.params.id,
        req.body,
      );
      res.json(reflection);
    } catch (error) {
      res.status(400).json({ error: "Failed to update reflection" });
    }
  });

  // Review Schedules API
  app.get("/api/review-schedules", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { date } = req.query;
      const schedules = date
        ? await storage.getReviewSchedulesByDate(userId, date as string)
        : await storage.getReviewSchedulesByUser(userId);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch review schedules" });
    }
  });

  app.post("/api/review-schedules", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const validated = insertReviewScheduleSchema.parse({
        ...req.body,
        userId: userId,
      });
      const schedule = await storage.createReviewSchedule(validated);
      res.status(201).json(schedule);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/review-schedules/bulk", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { originalDate, originalContent, subjectId } = req.body;

      // D+1, D+3, D+7, D+30 분산 복습 예약 생성
      const reviewTypes = [
        { type: "D+1", days: 1 },
        { type: "D+3", days: 3 },
        { type: "D+7", days: 7 },
        { type: "D+30", days: 30 },
      ];

      const baseDate = new Date(originalDate);
      const schedules = reviewTypes.map(({ type, days }) => {
        const scheduledDate = new Date(baseDate);
        scheduledDate.setDate(scheduledDate.getDate() + days);
        return {
          userId,
          subjectId: subjectId || null,
          originalDate,
          originalContent,
          reviewType: type,
          scheduledDate: scheduledDate.toISOString().split("T")[0],
        };
      });

      const validatedSchedules = schedules.map((s) =>
        insertReviewScheduleSchema.parse(s),
      );
      const results =
        await storage.createBulkReviewSchedules(validatedSchedules);
      res.status(201).json(results);
    } catch (error) {
      console.error("Bulk review schedule creation error:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/review-schedules/:id", async (req, res) => {
    try {
      const schedule = await storage.updateReviewSchedule(
        req.params.id,
        req.body,
      );
      res.json(schedule);
    } catch (error) {
      res.status(400).json({ error: "Failed to update review schedule" });
    }
  });

  app.delete("/api/review-schedules/:id", async (req, res) => {
    try {
      await storage.deleteReviewSchedule(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to delete review schedule" });
    }
  });

  // Strategy Progress API
  app.get("/api/strategy-progress", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const progress = await storage.getStrategyProgressByUser(userId);
      res.json(progress || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch strategy progress" });
    }
  });

  app.post("/api/strategy-progress", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const existing = await storage.getStrategyProgressByUser(userId);
      if (existing) {
        return res
          .status(400)
          .json({ error: "Strategy progress already exists for this user" });
      }
      const progress = await storage.createStrategyProgress({
        userId,
        ...req.body,
      });
      res.status(201).json(progress);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.patch("/api/strategy-progress", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      let progress = await storage.getStrategyProgressByUser(userId);

      if (!progress) {
        progress = await storage.createStrategyProgress({
          userId,
          ...req.body,
        });
      } else {
        progress = await storage.updateStrategyProgress(userId, req.body);
      }

      res.json(progress);
    } catch (error) {
      res.status(400).json({ error: "Failed to update strategy progress" });
    }
  });

  // Strategy Progress Level Up API
  app.post("/api/strategy-progress/record-completion", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { strategyType, focusLevel } = req.body;

      if (!strategyType || focusLevel === undefined) {
        return res
          .status(400)
          .json({ error: "strategyType and focusLevel are required" });
      }

      let progress = await storage.getStrategyProgressByUser(userId);

      if (!progress) {
        progress = await storage.createStrategyProgress({ userId });
      }

      const pointsEarned =
        focusLevel >= 4 ? 20 : focusLevel >= 3 ? 10 : focusLevel >= 2 ? 5 : 2;
      const isHighFocus = focusLevel >= 4;

      const strategyLevelKey = `${strategyType}Level` as keyof typeof progress;
      const strategyPointsKey =
        `${strategyType}Points` as keyof typeof progress;

      const currentLevel = (progress[strategyLevelKey] as number) || 1;
      const currentPoints = (progress[strategyPointsKey] as number) || 0;
      const newPoints = currentPoints + pointsEarned;

      const levelThresholds = [0, 100, 300, 600, 1000];
      let newLevel = currentLevel;

      if (currentLevel < 5) {
        for (let i = currentLevel; i < 5; i++) {
          if (newPoints >= levelThresholds[i]) {
            newLevel = i + 1;
          }
        }
      }

      const leveledUp = newLevel > currentLevel;

      const updateData: Record<string, unknown> = {
        [strategyPointsKey]: newPoints,
        [strategyLevelKey]: newLevel,
        totalCompletedBlocks: (progress.totalCompletedBlocks || 0) + 1,
        highFocusCompletedBlocks:
          (progress.highFocusCompletedBlocks || 0) + (isHighFocus ? 1 : 0),
        consecutiveHighFocus: isHighFocus
          ? (progress.consecutiveHighFocus || 0) + 1
          : 0,
      };

      if (leveledUp) {
        updateData.lastLevelUpDate = new Date().toISOString().split("T")[0];
      }

      const updated = await storage.updateStrategyProgress(userId, updateData);

      res.json({
        progress: updated,
        pointsEarned,
        leveledUp,
        newLevel: leveledUp ? newLevel : null,
        strategyType,
      });
    } catch (error) {
      console.error("Record completion error:", error);
      res.status(400).json({ error: "Failed to record completion" });
    }
  });

  // Metacognition Checks API
  app.get("/api/metacognition-checks", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const checks = await storage.getMetacognitionChecksByUser(userId);
      res.json(checks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metacognition checks" });
    }
  });

  app.get("/api/metacognition-checks/subject/:subjectId", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { subjectId } = req.params;
      const checks = await storage.getMetacognitionChecksBySubject(
        userId,
        subjectId,
      );
      res.json(checks);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Failed to fetch metacognition checks by subject" });
    }
  });

  app.get("/api/metacognition-checks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const check = await storage.getMetacognitionCheckById(id);
      if (!check) {
        return res.status(404).json({ error: "Metacognition check not found" });
      }
      res.json(check);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metacognition check" });
    }
  });

  app.post("/api/metacognition-checks", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const check = await storage.createMetacognitionCheck({
        userId,
        ...req.body,
      });
      res.status(201).json(check);
    } catch (error) {
      res.status(400).json({ error: "Failed to create metacognition check" });
    }
  });

  app.patch("/api/metacognition-checks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const check = await storage.updateMetacognitionCheck(id, req.body);
      if (!check) {
        return res.status(404).json({ error: "Metacognition check not found" });
      }
      res.json(check);
    } catch (error) {
      res.status(400).json({ error: "Failed to update metacognition check" });
    }
  });

  app.delete("/api/metacognition-checks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteMetacognitionCheck(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete metacognition check" });
    }
  });

  // AI 학습 점검 문제 생성 API
  app.post("/api/generate-study-questions", async (req, res) => {
    try {
      const {
        subject,
        chapter,
        content,
        questionCount = 3,
        difficulty = "mixed",
      } = req.body;

      if (!subject || !content) {
        return res
          .status(400)
          .json({ error: "subject and content are required" });
      }

      const difficultyInstruction =
        difficulty === "mixed"
          ? "상(어려운), 중(보통), 하(쉬운) 난이도를 각각 1개씩 포함"
          : `모든 문제를 ${difficulty} 난이도로`;

      const prompt = `당신은 한국 고등학교 교사입니다. 다음 학습 내용에 ge�해 학생의 이해도를 확인할 수 있는 문제를 생성해주세요.

과목: ${subject}
${chapter ? `단원: ${chapter}` : ""}
학습 내용: ${content}

요청:
- ${questionCount}개의 문제를 생성
- ${difficultyInstruction}
- 각 문제는 객관식(4지선다) 또는 단답형으로 출제
- 한국어로 작성

반드시 다음 JSON 형식으로만 응답하세요:
{
  "questions": [
    {
      "difficulty": "상" | "중" | "하",
      "prompt": "문제 내용",
      "format": "multiple-choice" | "short-answer",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"] (객관식인 경우만),
      "answerKey": "정답",
      "explanation": "해설"
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_completion_tokens: 4096,
      });

      const responseText = response.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(responseText);

      res.json(parsed);
    } catch (error) {
      console.error("AI question generation error:", error);
      res.status(500).json({ error: "Failed to generate questions" });
    }
  });

  // 플래너별 학습 점검 문제 생성 API (일일/주간/월간/중간/기말)
  app.post("/api/generate-planner-quiz", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { plannerType, dateRange, subjectIds } = req.body;

      if (!plannerType || !dateRange) {
        return res
          .status(400)
          .json({ error: "plannerType and dateRange are required" });
      }

      // 해당 기간의 학습 기록 조회
      const allRecords = await storage.getRecordsByUser(userId);
      const allTimeBlocks = await storage.getTimeBlocksByUserAndDateRange(
        userId,
        dateRange.start,
        dateRange.end,
      );
      const subjects = await storage.getSubjectsByUser(userId);

      // 날짜 범위 필터링
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);

      const filteredRecords = allRecords.filter(
        (r: { studyDate: string; subjectId: string }) => {
          const recordDate = new Date(r.studyDate);
          return (
            recordDate >= startDate &&
            recordDate <= endDate &&
            (!subjectIds ||
              subjectIds.length === 0 ||
              subjectIds.includes(r.subjectId))
          );
        },
      );

      const filteredBlocks = allTimeBlocks.filter(
        (b: { isCompleted: number | null }) => b.isCompleted === 1,
      );

      if (filteredRecords.length === 0 && filteredBlocks.length === 0) {
        return res
          .status(400)
          .json({ error: "해당 기간에 학습 기록이 없습니다" });
      }

      // 과목별로 학습 내용 정리
      const studyContentBySubject: Record<
        string,
        { name: string; contents: string[] }
      > = {};

      for (const record of filteredRecords) {
        const subject = subjects.find((s) => s.id === record.subjectId);
        if (subject) {
          if (!studyContentBySubject[subject.id]) {
            studyContentBySubject[subject.id] = {
              name: subject.name,
              contents: [],
            };
          }
          if (record.notes) {
            studyContentBySubject[subject.id].contents.push(record.notes);
          }
        }
      }

      for (const block of filteredBlocks) {
        if (block.subjectId) {
          const subject = subjects.find((s) => s.id === block.subjectId);
          if (subject) {
            if (!studyContentBySubject[subject.id]) {
              studyContentBySubject[subject.id] = {
                name: subject.name,
                contents: [],
              };
            }
            if (block.title) {
              studyContentBySubject[subject.id].contents.push(block.title);
            }
            if (block.mission) {
              studyContentBySubject[subject.id].contents.push(block.mission);
            }
          }
        }
      }

      const plannerTypeNames: Record<string, string> = {
        daily: "일일",
        weekly: "주간",
        monthly: "월간",
        midterm: "중간고사",
        final: "기말고사",
      };

      const questionCountByType: Record<string, number> = {
        daily: 3,
        weekly: 5,
        monthly: 8,
        midterm: 10,
        final: 10,
      };

      const studySummary = Object.values(studyContentBySubject)
        .map((s) => `[${s.name}]\n${s.contents.join(", ")}`)
        .join("\n\n");

      const questionCount = questionCountByType[plannerType] || 5;

      const prompt = `당신은 한국 고등학교 교사입니다. 학생의 ${plannerTypeNames[plannerType]} 학습 내용을 바탕으로 이해도를 확인하는 퀴즈를 출제해주세요.

학습 기간: ${dateRange.start} ~ ${dateRange.end}
학습 내용:
${studySummary}

요청:
- 총 ${questionCount}개의 문제 생성
- 상(어려운 1/3), 중(보통 1/3), 하(쉬운 1/3) 난이도 균형있게 분배
- 각 과목별로 최소 1문제씩 출제 (가능한 경우)
- 객관식(4지선다) 또는 단답형으로 출제
- 한국어로 작성

반드시 다음 JSON 형식으로만 응답하세요:
{
  "quizTitle": "${plannerTypeNames[plannerType]} 학습 점검",
  "questions": [
    {
      "subject": "과목명",
      "difficulty": "상" | "중" | "하",
      "prompt": "문제 내용",
      "format": "multiple-choice" | "short-answer",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"] (객관식인 경우만),
      "answerKey": "정답",
      "explanation": "해설"
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_completion_tokens: 8192,
      });

      const responseText = response.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(responseText);

      res.json({
        ...parsed,
        dateRange,
        plannerType,
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Planner quiz generation error:", error);
      res.status(500).json({ error: "Failed to generate planner quiz" });
    }
  });

  // Seed metacognition checks with curriculum data
  app.post("/api/metacognition-checks/seed", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { seedData } = req.body;

      if (!Array.isArray(seedData)) {
        return res.status(400).json({ error: "seedData must be an array" });
      }

      const subjects = await storage.getSubjectsByUser(userId);
      const subjectMap = new Map(subjects.map((s) => [s.name, s.id]));

      const createdChecks = [];
      for (const item of seedData) {
        const subjectId = subjectMap.get(item.subjectName);
        const check = await storage.createMetacognitionCheck({
          userId,
          subjectId: subjectId || null,
          conceptName: item.conceptName,
          chapter: item.chapter,
          predictedScore: item.predictedScore,
          checkType: item.checkType,
          studyMethod: item.studyMethod,
          questions: item.questions,
        });
        createdChecks.push(check);
      }

      res.status(201).json({
        message: `${createdChecks.length}개의 메타인지 체크가 생성되었습니다`,
        count: createdChecks.length,
      });
    } catch (error) {
      console.error("Seed error:", error);
      res.status(500).json({ error: "Failed to seed metacognition checks" });
    }
  });

  // AI 기반 메타인지 자동 생성 API
  app.post("/api/metacognition-checks/generate", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const { subjectIds, conceptCount = 3 } = req.body;

      // 사용자 과목 조회
      const subjects = await storage.getSubjectsByUser(userId);
      const targetSubjects =
        subjectIds && subjectIds.length > 0
          ? subjects.filter((s) => subjectIds.includes(s.id))
          : subjects.slice(0, 5); // 최대 5개 과목

      if (targetSubjects.length === 0) {
        return res.status(400).json({ error: "과목을 먼저 추가해주세요" });
      }

      const prompt = `당신은 한국 고등학교 교사입니다. 다음 과목들에 대해 메타인지 학습 점검용 개념과 문제를 생성해주세요.

대상 과목: ${targetSubjects.map((s) => s.name).join(", ")}

각 과목당 ${conceptCount}개의 개념을 생성하고, 각 개념에 대해 3개의 확인 문제를 만들어주세요.

요청사항:
- 실제 고등학교 교육과정에 맞는 개념 사용
- 다양한 난이도의 문제 포함 (상/중/하)
- 구체적인 학습 방법 제안
- 한국어로 작성

반드시 다음 JSON 형식으로만 응답하세요:
{
  "concepts": [
    {
      "subjectName": "과목명",
      "chapter": "단원명",
      "conceptName": "개념명",
      "checkType": "self-check" | "quiz" | "practice" | "exam",
      "studyMethod": "추천 학습 방법",
      "predictedScore": 1-5 사이 숫자,
      "questions": [
        {
          "difficulty": "상" | "중" | "하",
          "prompt": "문제 내용",
          "format": "multiple-choice" | "short-answer",
          "options": ["선택지1", "선택지2", "선택지3", "선택지4"] (객관식인 경우만),
          "answerKey": "정답",
          "explanation": "해설"
        }
      ]
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_completion_tokens: 8192,
      });

      const responseText = response.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(responseText);

      if (!parsed.concepts || !Array.isArray(parsed.concepts)) {
        return res.status(500).json({ error: "AI 응답 파싱 실패" });
      }

      // 생성된 개념들을 데이터베이스에 저장
      const subjectMap = new Map(subjects.map((s) => [s.name, s.id]));
      const createdChecks = [];

      for (const concept of parsed.concepts) {
        const subjectId = subjectMap.get(concept.subjectName);
        const check = await storage.createMetacognitionCheck({
          userId,
          subjectId: subjectId || null,
          conceptName: concept.conceptName,
          chapter: concept.chapter || "",
          predictedScore: concept.predictedScore || 3,
          checkType: concept.checkType || "self-check",
          studyMethod: concept.studyMethod || "",
          questions: concept.questions || [],
        });
        createdChecks.push(check);
      }

      res.status(201).json({
        message: `${createdChecks.length}개의 메타인지 체크가 자동 생성되었습니다`,
        count: createdChecks.length,
      });
    } catch (error) {
      console.error("Metacognition generation error:", error);
      res.status(500).json({ error: "메타인지 자동 생성에 실패했습니다" });
    }
  });

  // Export Planner Data - PDF
  app.get("/api/export/pdf", async (req, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const { includeTypes = "all" } = req.query;
      const typesToInclude =
        includeTypes === "all"
          ? ["timetable", "todos", "records", "calendar"]
          : (includeTypes as string).split(",");

      // Fetch all planner data
      const subjects = await storage.getSubjectsByUser(userId);
      const subjectMap = new Map(subjects.map((s) => [s.id, s]));

      const timetable = await storage.getTimetableByUser(userId);
      const todos = await storage.getTodosByUser(userId);
      const records = await storage.getRecordsByUser(userId);

      // Get calendar tasks for current and next month
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const nextMonth =
        now.getMonth() === 11
          ? `${now.getFullYear() + 1}-01`
          : `${now.getFullYear()}-${String(now.getMonth() + 2).padStart(2, "0")}`;
      const calendarTasks = [
        ...(await storage.getCalendarTasksByUserAndMonth(userId, currentMonth)),
        ...(await storage.getCalendarTasksByUserAndMonth(userId, nextMonth)),
      ];

      // Get user settings
      const settings = await storage.getUserSettings(userId);
      const schoolLevelNames: Record<string, string> = {
        elementary: "초등학교",
        middle: "중학교",
        high: "고등학교",
      };

      // Create PDF document
      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
        bufferPages: true,
      });

      // Set response headers
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="planner_${now.toISOString().split("T")[0]}.pdf"`,
      );

      // Pipe to response
      doc.pipe(res);

      // Title
      doc
        .fontSize(24)
        .font("Helvetica-Bold")
        .text("Study Planner", { align: "center" });
      doc
        .fontSize(12)
        .font("Helvetica")
        .text(
          `${schoolLevelNames[settings?.schoolLevel || "high"]} ${settings?.grade || 1}학년`,
          { align: "center" },
        );
      doc.text(`Generated: ${now.toLocaleDateString("ko-KR")}`, {
        align: "center",
      });
      doc.moveDown(2);

      // Timetable Section
      if (typesToInclude.includes("timetable") && timetable.length > 0) {
        doc
          .fontSize(18)
          .font("Helvetica-Bold")
          .text("Timetable (시간표)", { underline: true });
        doc.moveDown();

        // Group by day
        const timetableByDay: Record<number, typeof timetable> = {};
        for (let day = 1; day <= 5; day++) {
          timetableByDay[day] = timetable
            .filter((t) => t.dayOfWeek === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
        }

        const dayNamesKRPDF = [
          "",
          "Monday (월)",
          "Tuesday (화)",
          "Wednesday (수)",
          "Thursday (목)",
          "Friday (금)",
        ];

        for (let day = 1; day <= 5; day++) {
          const dayEntries = timetableByDay[day];
          if (dayEntries.length > 0) {
            doc.fontSize(14).font("Helvetica-Bold").text(dayNamesKRPDF[day]);
            doc.fontSize(10).font("Helvetica");
            for (const entry of dayEntries) {
              const subjectName =
                subjectMap.get(entry.subjectId)?.name || "Unknown";
              doc.text(
                `  ${entry.startTime} - ${entry.endTime}: ${subjectName} (${entry.room || "N/A"})`,
              );
            }
            doc.moveDown(0.5);
          }
        }
        doc.moveDown();
      }

      // Todos Section
      if (typesToInclude.includes("todos") && todos.length > 0) {
        doc
          .fontSize(18)
          .font("Helvetica-Bold")
          .text("Study Todos (할 일)", { underline: true });
        doc.moveDown();
        doc.fontSize(10).font("Helvetica");

        const sortedTodos = [...todos].sort((a, b) => {
          if (a.isCompleted !== b.isCompleted)
            return (a.isCompleted || 0) - (b.isCompleted || 0);
          return (a.dueDate || "").localeCompare(b.dueDate || "");
        });

        for (const todo of sortedTodos) {
          const subjectName = todo.subjectId
            ? subjectMap.get(todo.subjectId)?.name
            : "";
          const status = todo.isCompleted ? "[Done]" : "[ ]";
          const priority = todo.priority ? `(${todo.priority})` : "";
          const dueDate = todo.dueDate ? ` - Due: ${todo.dueDate}` : "";
          doc.text(
            `${status} ${todo.title} ${priority}${dueDate}${subjectName ? ` [${subjectName}]` : ""}`,
          );
          if (todo.description) {
            doc.text(`     ${todo.description}`, { indent: 20 });
          }
        }
        doc.moveDown();
      }

      // Study Records Section
      if (typesToInclude.includes("records") && records.length > 0) {
        doc
          .fontSize(18)
          .font("Helvetica-Bold")
          .text("Study Records (학습 기록)", { underline: true });
        doc.moveDown();
        doc.fontSize(10).font("Helvetica");

        const sortedRecords = [...records].sort((a, b) =>
          b.studyDate.localeCompare(a.studyDate),
        );

        for (const record of sortedRecords.slice(0, 20)) {
          // Limit to 20 records
          const subjectName =
            subjectMap.get(record.subjectId)?.name || "Unknown";
          const rating = record.rating ? ` (Rating: ${record.rating}/5)` : "";
          doc.text(
            `${record.studyDate}: ${subjectName} - ${record.duration} min${rating}`,
          );
          if (record.notes) {
            doc.text(`  Notes: ${record.notes}`, { indent: 20 });
          }
        }
        doc.moveDown();
      }

      // Calendar Section
      if (typesToInclude.includes("calendar") && calendarTasks.length > 0) {
        doc
          .fontSize(18)
          .font("Helvetica-Bold")
          .text("Calendar Tasks (일정)", { underline: true });
        doc.moveDown();
        doc.fontSize(10).font("Helvetica");

        const sortedTasks = [...calendarTasks].sort((a, b) =>
          a.dueDate.localeCompare(b.dueDate),
        );

        for (const task of sortedTasks) {
          const category = task.category ? `[${task.category}]` : "";
          const time = task.startTime ? ` ${task.startTime}` : "";
          doc.text(`${task.dueDate}${time}: ${task.title} ${category}`);
          if (task.description) {
            doc.text(`  ${task.description}`, { indent: 20 });
          }
        }
      }

      // Finalize PDF
      doc.end();
    } catch (error) {
      console.error("PDF export error:", error);
      res.status(500).json({ error: "PDF 내보내기에 실패했습니다." });
    }
  });

  // Export Planner Data - CSV
  app.get("/api/export/csv", async (req, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const { dataType = "all" } = req.query;

      // Fetch all planner data
      const subjects = await storage.getSubjectsByUser(userId);
      const subjectMap = new Map(subjects.map((s) => [s.id, s]));

      const timetable = await storage.getTimetableByUser(userId);
      const todos = await storage.getTodosByUser(userId);
      const records = await storage.getRecordsByUser(userId);

      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const nextMonth =
        now.getMonth() === 11
          ? `${now.getFullYear() + 1}-01`
          : `${now.getFullYear()}-${String(now.getMonth() + 2).padStart(2, "0")}`;
      const calendarTasks = [
        ...(await storage.getCalendarTasksByUserAndMonth(userId, currentMonth)),
        ...(await storage.getCalendarTasksByUserAndMonth(userId, nextMonth)),
      ];

      // Helper to escape CSV fields
      const escapeCSV = (str: string | null | undefined) => {
        if (!str) return "";
        const escaped = str.replace(/"/g, '""');
        return escaped.includes(",") ||
          escaped.includes("\n") ||
          escaped.includes('"')
          ? `"${escaped}"`
          : escaped;
      };

      let csvContent = "";
      const dayNamesKR = [
        "",
        "월요일",
        "화요일",
        "수요일",
        "목요일",
        "금요일",
        "토요일",
        "일요일",
      ];

      // Timetable CSV
      if (dataType === "all" || dataType === "timetable") {
        csvContent += "=== 시간표 (Timetable) ===\n";
        csvContent += "요일,시작시간,종료시간,과목,교실\n";
        for (const entry of timetable.sort(
          (a, b) =>
            a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime),
        )) {
          const subjectName =
            subjectMap.get(entry.subjectId)?.name || "Unknown";
          csvContent += `${dayNamesKR[entry.dayOfWeek]},${entry.startTime},${entry.endTime},${escapeCSV(subjectName)},${escapeCSV(entry.room)}\n`;
        }
        csvContent += "\n";
      }

      // Todos CSV
      if (dataType === "all" || dataType === "todos") {
        csvContent += "=== 할 일 (Todos) ===\n";
        csvContent += "제목,설명,과목,마감일,우선순위,완료여부\n";
        for (const todo of todos) {
          const subjectName = todo.subjectId
            ? subjectMap.get(todo.subjectId)?.name
            : "";
          csvContent += `${escapeCSV(todo.title)},${escapeCSV(todo.description)},${escapeCSV(subjectName)},${todo.dueDate || ""},${todo.priority || ""},${todo.isCompleted ? "완료" : "미완료"}\n`;
        }
        csvContent += "\n";
      }

      // Records CSV
      if (dataType === "all" || dataType === "records") {
        csvContent += "=== 학습 기록 (Study Records) ===\n";
        csvContent += "날짜,과목,시작시간,종료시간,공부시간(분),메모,평점\n";
        for (const record of records) {
          const subjectName =
            subjectMap.get(record.subjectId)?.name || "Unknown";
          csvContent += `${record.studyDate},${escapeCSV(subjectName)},${record.startTime},${record.endTime},${record.duration},${escapeCSV(record.notes)},${record.rating || ""}\n`;
        }
        csvContent += "\n";
      }

      // Calendar CSV
      if (dataType === "all" || dataType === "calendar") {
        csvContent += "=== 일정 (Calendar) ===\n";
        csvContent += "날짜,시작시간,종료시간,제목,설명,카테고리\n";
        for (const task of calendarTasks) {
          csvContent += `${task.dueDate},${task.startTime || ""},${task.endTime || ""},${escapeCSV(task.title)},${escapeCSV(task.description)},${escapeCSV(task.category)}\n`;
        }
      }

      // Set response headers
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="planner_${now.toISOString().split("T")[0]}.csv"`,
      );

      // Add BOM for proper Excel UTF-8 handling
      res.send("\ufeff" + csvContent);
    } catch (error) {
      console.error("CSV export error:", error);
      res.status(500).json({ error: "CSV 내보내기에 실패했습니다." });
    }
  });

  // Export Planner Data - ICS (iCalendar format for Google Calendar)
  app.get("/api/export/ics", async (req, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const { dataType = "all" } = req.query;

      // Fetch planner data
      const subjects = await storage.getSubjectsByUser(userId);
      const subjectMap = new Map(subjects.map((s) => [s.id, s]));

      const todos = await storage.getTodosByUser(userId);
      const timetable = await storage.getTimetableByUser(userId);

      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const nextMonth =
        now.getMonth() === 11
          ? `${now.getFullYear() + 1}-01`
          : `${now.getFullYear()}-${String(now.getMonth() + 2).padStart(2, "0")}`;
      const calendarTasks = [
        ...(await storage.getCalendarTasksByUserAndMonth(userId, currentMonth)),
        ...(await storage.getCalendarTasksByUserAndMonth(userId, nextMonth)),
      ];

      // Helper to format date for ICS
      const formatICSDate = (dateStr: string) => {
        return dateStr.replace(/-/g, "");
      };

      const formatICSDateTime = (dateStr: string, timeStr: string) => {
        return `${dateStr.replace(/-/g, "")}T${timeStr.replace(/:/g, "")}00`;
      };

      const escapeICS = (str: string | null | undefined) => {
        if (!str) return "";
        return str
          .replace(/\\/g, "\\\\")
          .replace(/;/g, "\\;")
          .replace(/,/g, "\\,")
          .replace(/\n/g, "\\n");
      };

      const generateUID = () =>
        `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@studyplanner`;

      // Build ICS content
      let icsContent = "BEGIN:VCALENDAR\r\n";
      icsContent += "VERSION:2.0\r\n";
      icsContent += "PRODID:-//Study Planner//EN\r\n";
      icsContent += "CALSCALE:GREGORIAN\r\n";
      icsContent += "METHOD:PUBLISH\r\n";
      icsContent += "X-WR-CALNAME:Study Planner\r\n";
      icsContent += "X-WR-TIMEZONE:Asia/Seoul\r\n";

      // Add timezone definition
      icsContent += "BEGIN:VTIMEZONE\r\n";
      icsContent += "TZID:Asia/Seoul\r\n";
      icsContent += "X-LIC-LOCATION:Asia/Seoul\r\n";
      icsContent += "BEGIN:STANDARD\r\n";
      icsContent += "TZOFFSETFROM:+0900\r\n";
      icsContent += "TZOFFSETTO:+0900\r\n";
      icsContent += "TZNAME:KST\r\n";
      icsContent += "DTSTART:19700101T000000\r\n";
      icsContent += "END:STANDARD\r\n";
      icsContent += "END:VTIMEZONE\r\n";

      // Add calendar tasks as events
      if (dataType === "all" || dataType === "calendar") {
        for (const task of calendarTasks) {
          icsContent += "BEGIN:VEVENT\r\n";
          icsContent += `UID:${generateUID()}\r\n`;
          icsContent += `DTSTAMP:${now.toISOString().replace(/[-:]/g, "").split(".")[0]}Z\r\n`;

          if (task.isAllDay || !task.startTime) {
            icsContent += `DTSTART;VALUE=DATE:${formatICSDate(task.dueDate)}\r\n`;
            icsContent += `DTEND;VALUE=DATE:${formatICSDate(task.dueDate)}\r\n`;
          } else {
            icsContent += `DTSTART;TZID=Asia/Seoul:${formatICSDateTime(task.dueDate, task.startTime)}\r\n`;
            if (task.endTime) {
              icsContent += `DTEND;TZID=Asia/Seoul:${formatICSDateTime(task.dueDate, task.endTime)}\r\n`;
            }
          }

          icsContent += `SUMMARY:${escapeICS(task.title)}\r\n`;
          if (task.description) {
            icsContent += `DESCRIPTION:${escapeICS(task.description)}\r\n`;
          }
          if (task.category) {
            icsContent += `CATEGORIES:${escapeICS(task.category)}\r\n`;
          }
          icsContent += "END:VEVENT\r\n";
        }
      }

      // Add todos with due dates as events
      if (dataType === "all" || dataType === "todos") {
        for (const todo of todos.filter((t) => t.dueDate && !t.isCompleted)) {
          const subjectName = todo.subjectId
            ? subjectMap.get(todo.subjectId)?.name
            : "";

          icsContent += "BEGIN:VEVENT\r\n";
          icsContent += `UID:${generateUID()}\r\n`;
          icsContent += `DTSTAMP:${now.toISOString().replace(/[-:]/g, "").split(".")[0]}Z\r\n`;
          icsContent += `DTSTART;VALUE=DATE:${formatICSDate(todo.dueDate!)}\r\n`;
          icsContent += `DTEND;VALUE=DATE:${formatICSDate(todo.dueDate!)}\r\n`;
          icsContent += `SUMMARY:${escapeICS(todo.title)}${subjectName ? ` [${subjectName}]` : ""}\r\n`;
          if (todo.description) {
            icsContent += `DESCRIPTION:${escapeICS(todo.description)}\r\n`;
          }
          if (todo.priority) {
            const priorityNum =
              todo.priority === "high" ? 1 : todo.priority === "medium" ? 5 : 9;
            icsContent += `PRIORITY:${priorityNum}\r\n`;
          }
          icsContent += "CATEGORIES:Study Todo\r\n";
          icsContent += "END:VEVENT\r\n";
        }
      }

      // Add weekly timetable as recurring events (for next 4 weeks)
      if (dataType === "all" || dataType === "timetable") {
        const startOfWeek = new Date(now);
        const day = startOfWeek.getDay();
        startOfWeek.setDate(startOfWeek.getDate() - day + (day === 0 ? -6 : 1)); // Monday

        for (const entry of timetable) {
          const subjectName =
            subjectMap.get(entry.subjectId)?.name || "Unknown";

          // Calculate the first occurrence date
          const eventDate = new Date(startOfWeek);
          eventDate.setDate(eventDate.getDate() + (entry.dayOfWeek - 1)); // dayOfWeek is 1-indexed (1=Monday)
          const dateStr = eventDate.toISOString().split("T")[0];

          icsContent += "BEGIN:VEVENT\r\n";
          icsContent += `UID:${generateUID()}\r\n`;
          icsContent += `DTSTAMP:${now.toISOString().replace(/[-:]/g, "").split(".")[0]}Z\r\n`;
          icsContent += `DTSTART;TZID=Asia/Seoul:${formatICSDateTime(dateStr, entry.startTime)}\r\n`;
          icsContent += `DTEND;TZID=Asia/Seoul:${formatICSDateTime(dateStr, entry.endTime)}\r\n`;
          icsContent += `SUMMARY:${escapeICS(subjectName)}\r\n`;
          if (entry.room) {
            icsContent += `LOCATION:${escapeICS(entry.room)}\r\n`;
          }
          icsContent += "RRULE:FREQ=WEEKLY;COUNT=16\r\n"; // Repeat for 16 weeks (1 semester)
          icsContent += "CATEGORIES:Timetable\r\n";
          icsContent += "END:VEVENT\r\n";
        }
      }

      icsContent += "END:VCALENDAR\r\n";

      // Set response headers
      res.setHeader("Content-Type", "text/calendar; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="planner_${now.toISOString().split("T")[0]}.ics"`,
      );

      res.send(icsContent);
    } catch (error) {
      console.error("ICS export error:", error);
      res.status(500).json({ error: "ICS 내보내기에 실패했습니다." });
    }
  });

  // Generate demo data for booth presentation (고1 학생 기준)
  app.post("/api/generate-demo-data", async (req, res) => {
    try {
      const userId = req.session.userId || "guest-user";
      const now = new Date();
      const today = now.toISOString().split("T")[0];
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();

      // 1. 설정 업데이트 (고1, 서울, 학교 정보)
      await storage.upsertUserSettings({
        userId,
        schoolLevel: "high",
        grade: 1,
        schoolRegion: "B10",
        schoolName: "서울고등학교",
        updatedAt: new Date().toISOString(),
      });

      // 2. 기존 데이터 삭제
      const existingSubjects = await storage.getSubjectsByUser(userId);
      for (const subject of existingSubjects) {
        await storage.deleteSubject(subject.id);
      }

      const existingTodos = await storage.getTodosByUser(userId);
      for (const todo of existingTodos) {
        await storage.deleteTodo(todo.id);
      }

      const existingRecords = await storage.getRecordsByUser(userId);
      for (const record of existingRecords) {
        await storage.deleteRecord(record.id);
      }

      const existingCalendarTasks = await storage.getCalendarTasksByUser(userId);
      for (const task of existingCalendarTasks) {
        await storage.deleteCalendarTask(task.id);
      }

      const existingAcademicEvents =
        await storage.getAcademicEventsByUser(userId);
      for (const event of existingAcademicEvents) {
        await storage.deleteAcademicEvent(event.id);
      }

      const existingMetacognition =
        await storage.getMetacognitionChecksByUser(userId);
      for (const check of existingMetacognition) {
        await storage.deleteMetacognitionCheck(check.id);
      }

      const existingTimetable = await storage.getTimetableByUser(userId);
      for (const entry of existingTimetable) {
        await storage.deleteTimetableEntry(entry.id);
      }

      const existingDailyPlans = await storage.getDailyPlansByUser(userId);
      for (const plan of existingDailyPlans) {
        await storage.deleteDailyPlan(plan.id);
      }

      const existingTimeBlocks = await storage.getTimeBlocksByUser(userId);
      for (const block of existingTimeBlocks) {
        await storage.deleteTimeBlock(block.id);
      }

      const existingReflections = await storage.getReflectionsByUser(userId);
      for (const reflection of existingReflections) {
        await storage.deleteReflection(reflection.id);
      }

      const existingReviewSchedules =
        await storage.getReviewSchedulesByUser(userId);
      for (const schedule of existingReviewSchedules) {
        await storage.deleteReviewSchedule(schedule.id);
      }

      await storage.deleteMonthlyPlansByUser(userId);

      // 3. 과목 생성 (고1 공통과목)
      const subjectData = [
        { name: "국어", color: "#ef4444", icon: "book" },
        { name: "수학", color: "#3b82f6", icon: "calculator" },
        { name: "영어", color: "#22c55e", icon: "globe" },
        { name: "통합사회", color: "#f59e0b", icon: "users" },
        { name: "통합과학", color: "#8b5cf6", icon: "flask-conical" },
        { name: "한국사", color: "#ec4899", icon: "landmark" },
        { name: "체육", color: "#14b8a6", icon: "dumbbell" },
        { name: "음악", color: "#6366f1", icon: "music" },
        { name: "미술", color: "#f97316", icon: "palette" },
        { name: "정보", color: "#06b6d4", icon: "laptop" },
      ];

      const createdSubjects: { id: string; name: string; color: string }[] = [];
      for (const subject of subjectData) {
        const created = await storage.createSubject({
          userId,
          name: subject.name,
          color: subject.color,
          icon: subject.icon,
        });
        createdSubjects.push({
          id: created.id,
          name: subject.name,
          color: subject.color!,
        });
      }

      // 과목 ID 매핑
      const subjectMap = new Map(createdSubjects.map((s) => [s.name, s.id]));

      // 4. 시간표 생성 (고등학교 템플릿 기반)
      const timetableData = [
        // 월요일 (dayOfWeek: 1)
        { day: 1, period: 1, subject: "국어", start: "09:00", end: "09:50" },
        { day: 1, period: 2, subject: "수학", start: "10:00", end: "10:50" },
        { day: 1, period: 3, subject: "영어", start: "11:00", end: "11:50" },
        {
          day: 1,
          period: 4,
          subject: "통합사회",
          start: "12:40",
          end: "13:30",
        },
        {
          day: 1,
          period: 5,
          subject: "통합과학",
          start: "13:40",
          end: "14:30",
        },
        { day: 1, period: 6, subject: "한국사", start: "14:40", end: "15:30" },
        { day: 1, period: 7, subject: "체육", start: "15:40", end: "16:30" },
        // 화요일 (dayOfWeek: 2)
        { day: 2, period: 1, subject: "수학", start: "09:00", end: "09:50" },
        { day: 2, period: 2, subject: "국어", start: "10:00", end: "10:50" },
        {
          day: 2,
          period: 3,
          subject: "통합과학",
          start: "11:00",
          end: "11:50",
        },
        { day: 2, period: 4, subject: "영어", start: "12:40", end: "13:30" },
        {
          day: 2,
          period: 5,
          subject: "통합사회",
          start: "13:40",
          end: "14:30",
        },
        { day: 2, period: 6, subject: "음악", start: "14:40", end: "15:30" },
        { day: 2, period: 7, subject: "정보", start: "15:40", end: "16:30" },
        // 수요일 (dayOfWeek: 3)
        { day: 3, period: 1, subject: "영어", start: "09:00", end: "09:50" },
        { day: 3, period: 2, subject: "수학", start: "10:00", end: "10:50" },
        { day: 3, period: 3, subject: "국어", start: "11:00", end: "11:50" },
        { day: 3, period: 4, subject: "한국사", start: "12:40", end: "13:30" },
        {
          day: 3,
          period: 5,
          subject: "통합과학",
          start: "13:40",
          end: "14:30",
        },
        {
          day: 3,
          period: 6,
          subject: "통합사회",
          start: "14:40",
          end: "15:30",
        },
        { day: 3, period: 7, subject: "미술", start: "15:40", end: "16:30" },
        // 목요일 (dayOfWeek: 4)
        {
          day: 4,
          period: 1,
          subject: "통합과학",
          start: "09:00",
          end: "09:50",
        },
        { day: 4, period: 2, subject: "영어", start: "10:00", end: "10:50" },
        { day: 4, period: 3, subject: "수학", start: "11:00", end: "11:50" },
        { day: 4, period: 4, subject: "국어", start: "12:40", end: "13:30" },
        { day: 4, period: 5, subject: "체육", start: "13:40", end: "14:30" },
        { day: 4, period: 6, subject: "정보", start: "14:40", end: "15:30" },
        { day: 4, period: 7, subject: "한국사", start: "15:40", end: "16:30" },
        // 금요일 (dayOfWeek: 5)
        { day: 5, period: 1, subject: "수학", start: "09:00", end: "09:50" },
        { day: 5, period: 2, subject: "국어", start: "10:00", end: "10:50" },
        { day: 5, period: 3, subject: "영어", start: "11:00", end: "11:50" },
        {
          day: 5,
          period: 4,
          subject: "통합사회",
          start: "12:40",
          end: "13:30",
        },
        {
          day: 5,
          period: 5,
          subject: "통합과학",
          start: "13:40",
          end: "14:30",
        },
        { day: 5, period: 6, subject: "음악", start: "14:40", end: "15:30" },
        { day: 5, period: 7, subject: "미술", start: "15:40", end: "16:30" },
      ];

      for (const entry of timetableData) {
        const subjectId = subjectMap.get(entry.subject);
        if (subjectId) {
          await storage.createTimetableEntry({
            userId,
            subjectId,
            dayOfWeek: entry.day,
            period: entry.period,
            startTime: entry.start,
            endTime: entry.end,
            room: `${entry.period}반 교실`,
          });
        }
      }

      // 5. 할 일 (Todo) 생성
      const todoData = [
        {
          subject: "국어",
          title: "문학 작품 감상문 작성",
          desc: "현진건 '운수 좋은 날' 감상문 A4 2장",
          due: 2,
          priority: "high",
        },
        {
          subject: "수학",
          title: "수학 문제집 풀기",
          desc: "수학의 정석 p.45~60 예제 문제",
          due: 1,
          priority: "high",
        },
        {
          subject: "영어",
          title: "영어 단어 암기",
          desc: "Unit 5 단어 50개 암기",
          due: 3,
          priority: "medium",
        },
        {
          subject: "통합사회",
          title: "사회 탐구 보고서",
          desc: "지역사회 환경 문제 조사 보고서",
          due: 5,
          priority: "medium",
        },
        {
          subject: "통합과학",
          title: "과학 실험 보고서",
          desc: "화학 반응 실험 결과 정리",
          due: 4,
          priority: "high",
        },
        {
          subject: "한국사",
          title: "한국사 연표 정리",
          desc: "조선시대 주요 사건 연표",
          due: 7,
          priority: "low",
        },
        {
          subject: "정보",
          title: "파이썬 코딩 과제",
          desc: "반복문을 활용한 프로그램 작성",
          due: 6,
          priority: "medium",
        },
        {
          subject: "수학",
          title: "수학 익힘책 풀기",
          desc: "이차함수 단원 문제 풀이",
          due: 3,
          priority: "medium",
        },
        {
          subject: "영어",
          title: "영어 에세이 작성",
          desc: "My Future Dream 주제 에세이",
          due: 8,
          priority: "medium",
        },
        {
          subject: "국어",
          title: "고전문학 정리",
          desc: "시조와 가사 특징 정리 노트",
          due: 10,
          priority: "low",
        },
      ];

      for (const todo of todoData) {
        const subjectId = subjectMap.get(todo.subject);
        const dueDate = new Date(now);
        dueDate.setDate(dueDate.getDate() + todo.due);

        await storage.createTodo({
          userId,
          subjectId: subjectId || null,
          title: todo.title,
          description: todo.desc,
          dueDate: dueDate.toISOString().split("T")[0],
          priority: todo.priority as "high" | "medium" | "low",
          isCompleted: 0,
        });
      }

      // 6. 학습 기록 생성 (최근 7일간)
      const studyRecordData = [
        { subject: "국어", duration: 60, notes: "현대시 분석 학습", rating: 4 },
        {
          subject: "수학",
          duration: 90,
          notes: "이차방정식 문제 풀이",
          rating: 5,
        },
        {
          subject: "영어",
          duration: 45,
          notes: "문법 정리 및 독해",
          rating: 3,
        },
        {
          subject: "통합과학",
          duration: 75,
          notes: "화학 반응식 학습",
          rating: 4,
        },
        {
          subject: "통합사회",
          duration: 50,
          notes: "민주주의 발전 과정",
          rating: 4,
        },
        { subject: "한국사", duration: 40, notes: "조선 후기 정치", rating: 3 },
        {
          subject: "수학",
          duration: 120,
          notes: "함수 그래프 그리기",
          rating: 5,
        },
      ];

      for (let i = 0; i < 7; i++) {
        const recordDate = new Date(now);
        recordDate.setDate(recordDate.getDate() - i);
        const dateStr = recordDate.toISOString().split("T")[0];

        const record = studyRecordData[i % studyRecordData.length];
        const subjectId = subjectMap.get(record.subject);

        if (subjectId) {
          const startHour = 16 + Math.floor(Math.random() * 3);
          const startTime = `${startHour}:00`;
          const endHour = startHour + Math.floor(record.duration / 60);
          const endMinutes = record.duration % 60;
          const endTime = `${endHour}:${endMinutes.toString().padStart(2, "0")}`;

          await storage.createRecord({
            userId,
            subjectId,
            studyDate: dateStr,
            startTime,
            endTime,
            duration: record.duration,
            notes: record.notes,
            rating: record.rating,
          });
        }
      }

      // 7. 캘린더 일정 생성 - 현재 학기에 맞게 동적 생성
      const nowMonth = now.getMonth() + 1; // 1-12
      const isSemester2 = nowMonth >= 9 || nowMonth <= 2; // 9월~2월은 2학기

      const calendarEvents = isSemester2
        ? [
            {
              title: "겨울방학 시작",
              category: "행사",
              daysFromNow: 22,
              color: "#3b82f6",
              isAllDay: 1,
            },
            {
              title: "영어 듣기평가",
              category: "시험",
              daysFromNow: 5,
              color: "#3b82f6",
              isAllDay: 1,
            },
            {
              title: "진로 상담 주간",
              category: "행사",
              daysFromNow: 10,
              color: "#22c55e",
              isAllDay: 1,
            },
            {
              title: "독서 감상문 제출 마감",
              category: "마감",
              daysFromNow: 8,
              color: "#8b5cf6",
              isAllDay: 1,
            },
            {
              title: "수학 스터디 그룹",
              category: "스터디",
              daysFromNow: 3,
              color: "#6366f1",
              isAllDay: 0,
              startTime: "16:00",
              endTime: "18:00",
            },
            {
              title: "영어 회화 수업",
              category: "수업",
              daysFromNow: 5,
              color: "#f97316",
              isAllDay: 0,
              startTime: "14:00",
              endTime: "15:30",
            },
            {
              title: "방학 계획 세우기",
              category: "플래너",
              daysFromNow: 15,
              color: "#14b8a6",
              isAllDay: 1,
            },
            {
              title: "학기말 성적 확인",
              category: "행사",
              daysFromNow: 18,
              color: "#ec4899",
              isAllDay: 1,
            },
          ]
        : [
            {
              title: "영어 듣기평가",
              category: "시험",
              daysFromNow: 7,
              color: "#3b82f6",
              isAllDay: 1,
            },
            {
              title: "과학 탐구대회",
              category: "대회",
              daysFromNow: 21,
              color: "#22c55e",
              isAllDay: 1,
            },
            {
              title: "학교 체육대회",
              category: "행사",
              daysFromNow: 30,
              color: "#f59e0b",
              isAllDay: 1,
            },
            {
              title: "수학 경시대회 접수 마감",
              category: "마감",
              daysFromNow: 10,
              color: "#8b5cf6",
              isAllDay: 1,
            },
            {
              title: "진로체험의 날",
              category: "행사",
              daysFromNow: 25,
              color: "#ec4899",
              isAllDay: 1,
            },
            {
              title: "독서 토론 대회",
              category: "대회",
              daysFromNow: 18,
              color: "#14b8a6",
              isAllDay: 1,
            },
            {
              title: "수학 스터디 그룹",
              category: "스터디",
              daysFromNow: 3,
              color: "#6366f1",
              isAllDay: 0,
              startTime: "16:00",
              endTime: "18:00",
            },
            {
              title: "영어 회화 수업",
              category: "수업",
              daysFromNow: 5,
              color: "#f97316",
              isAllDay: 0,
              startTime: "14:00",
              endTime: "15:30",
            },
          ];

      // 시험 기간을 캘린더에 추가 (각 날짜별로)
      const examPeriods = isSemester2
        ? [
            {
              title: "2학기 기말고사",
              startDate: `${currentYear}-12-09`,
              endDate: `${currentYear}-12-13`,
              color: "#ef4444",
            },
          ]
        : [
            {
              title: "1학기 중간고사",
              startDate: `${currentYear}-04-22`,
              endDate: `${currentYear}-04-26`,
              color: "#ef4444",
            },
          ];

      for (const exam of examPeriods) {
        const start = new Date(exam.startDate);
        const end = new Date(exam.endDate);
        let dayNum = 1;
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const totalDays =
            Math.ceil(
              (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
            ) + 1;
          await storage.createCalendarTask({
            userId,
            title: `${exam.title} (${dayNum}/${totalDays}일차)`,
            description: `시험 기간`,
            dueDate: d.toISOString().split("T")[0],
            startTime: null,
            endTime: null,
            category: "시험",
            color: exam.color,
            isAllDay: 1,
            isRecurring: 0,
            recurringRule: null,
            recurringEndDate: null,
          });
          dayNum++;
        }
      }

      for (const event of calendarEvents) {
        const eventDate = new Date(now);
        eventDate.setDate(eventDate.getDate() + event.daysFromNow);

        await storage.createCalendarTask({
          userId,
          title: event.title,
          description: `${event.category} 일정`,
          dueDate: eventDate.toISOString().split("T")[0],
          startTime: event.startTime || null,
          endTime: event.endTime || null,
          category: event.category,
          color: event.color,
          isAllDay: event.isAllDay,
          isRecurring: 0,
          recurringRule: null,
          recurringEndDate: null,
        });
      }

      // 8. 학사일정 생성
      const academicEvents = [
        {
          title: "1학기 개학",
          type: "semester",
          startDate: `${currentYear}-03-04`,
        },
        {
          title: "1학기 중간고사",
          type: "exam",
          startDate: `${currentYear}-04-22`,
          endDate: `${currentYear}-04-26`,
        },
        {
          title: "1학기 기말고사",
          type: "exam",
          startDate: `${currentYear}-07-08`,
          endDate: `${currentYear}-07-12`,
        },
        {
          title: "여름방학",
          type: "vacation",
          startDate: `${currentYear}-07-20`,
          endDate: `${currentYear}-08-20`,
        },
        {
          title: "2학기 개학",
          type: "semester",
          startDate: `${currentYear}-08-21`,
        },
        {
          title: "2학기 중간고사",
          type: "exam",
          startDate: `${currentYear}-10-14`,
          endDate: `${currentYear}-10-18`,
        },
        { title: "수능", type: "exam", startDate: `${currentYear}-11-14` },
        {
          title: "2학기 기말고사",
          type: "exam",
          startDate: `${currentYear}-12-09`,
          endDate: `${currentYear}-12-13`,
        },
        {
          title: "겨울방학",
          type: "vacation",
          startDate: `${currentYear}-12-24`,
          endDate: `${currentYear + 1}-02-28`,
        },
        { title: "체육대회", type: "event", startDate: `${currentYear}-05-15` },
        {
          title: "수학여행",
          type: "event",
          startDate: `${currentYear}-09-25`,
          endDate: `${currentYear}-09-27`,
        },
        { title: "축제", type: "event", startDate: `${currentYear}-10-25` },
      ];

      for (const event of academicEvents) {
        await storage.createAcademicEvent({
          userId,
          title: event.title,
          eventType: event.type,
          startDate: event.startDate,
          endDate: event.endDate || null,
          description: null,
        });
      }

      // 9. 메타인지 체크 생성
      const metacognitionData = [
        {
          subject: "수학",
          concept: "이차함수의 그래프",
          chapter: "이차함수",
          predicted: 4,
          actual: 3,
          checkType: "quiz",
          studyMethod: "문제풀이",
          questions: [
            {
              difficulty: "하" as const,
              prompt: "이차함수 y = x^2의 꼭짓점은?",
              format: "short-answer" as const,
              answerKey: "(0, 0)",
              explanation: "y = x^2는 원점을 꼭짓점으로 하는 포물선입니다.",
            },
            {
              difficulty: "중" as const,
              prompt: "y = (x-2)^2 + 3의 꼭짓점은?",
              format: "short-answer" as const,
              answerKey: "(2, 3)",
            },
            {
              difficulty: "상" as const,
              prompt: "y = -2x^2 + 8x - 5의 최댓값은?",
              format: "short-answer" as const,
              answerKey: "3",
              explanation: "완전제곱식으로 변환하여 풀이",
            },
          ],
          isVerified: 1,
        },
        {
          subject: "영어",
          concept: "관계대명사",
          chapter: "문법",
          predicted: 3,
          actual: 4,
          checkType: "self-check",
          studyMethod: "개념정리",
          questions: [
            {
              difficulty: "하" as const,
              prompt: "This is the book ___ I bought.",
              format: "multiple-choice" as const,
              options: ["who", "which", "whom", "whose"],
              answerKey: "which",
            },
            {
              difficulty: "중" as const,
              prompt: "관계대명사 that을 쓸 수 없는 경우는?",
              format: "short-answer" as const,
              answerKey: "콤마 뒤에서는 that 사용 불가",
            },
          ],
          isVerified: 1,
        },
        {
          subject: "국어",
          concept: "현대시의 표현법",
          chapter: "문학",
          predicted: 4,
          actual: null,
          checkType: "self-check",
          studyMethod: "강의듣기",
          questions: [
            {
              difficulty: "하" as const,
              prompt: "'구름에 달 가듯이'에서 사용된 표현법은?",
              format: "short-answer" as const,
              answerKey: "직유법",
            },
            {
              difficulty: "중" as const,
              prompt: "역설법과 반어법의 차이점을 설명하시오.",
              format: "short-answer" as const,
              answerKey:
                "역설법은 모순된 표현에 진리가 담김, 반어법은 의도와 반대로 표현",
            },
          ],
          isVerified: 0,
        },
        {
          subject: "통합과학",
          concept: "화학 반응식",
          chapter: "물질의 변화",
          predicted: 3,
          actual: 3,
          checkType: "practice",
          studyMethod: "인출연습",
          questions: [
            {
              difficulty: "하" as const,
              prompt: "물의 화학식은?",
              format: "short-answer" as const,
              answerKey: "H2O",
            },
            {
              difficulty: "중" as const,
              prompt: "2H2 + O2 → 2H2O에서 계수가 의미하는 것은?",
              format: "short-answer" as const,
              answerKey: "분자 수의 비율",
            },
          ],
          isVerified: 1,
        },
      ];

      for (const check of metacognitionData) {
        const subjectId = subjectMap.get(check.subject);
        const createdDate = new Date(now);
        createdDate.setDate(
          createdDate.getDate() - Math.floor(Math.random() * 7),
        );

        await storage.createMetacognitionCheck({
          userId,
          subjectId: subjectId || null,
          conceptName: check.concept,
          chapter: check.chapter,
          predictedScore: check.predicted,
          actualScore: check.actual,
          checkType: check.checkType,
          studyMethod: check.studyMethod,
          questions: check.questions,
          isVerified: check.isVerified,
          questionCount: check.questions.length,
          correctCount: check.actual
            ? Math.round((check.actual / 5) * check.questions.length)
            : null,
          reflection: null,
          nextAction: null,
        });
      }

      // 10. 사용자 테스트 결과 생성 (학습 스타일 등)
      await storage.upsertUserTestResult({
        userId,
        animalType1: "owl",
        animalType2: "eagle",
        learningStyle: "visual",
        mbtiType: "INTJ",
        visualScore: 35,
        auditoryScore: 20,
        kinestheticScore: 15,
        readingScore: 30,
        completedAt: new Date().toISOString(),
      });

      // 11. 일일 계획 (Daily Plans) 생성 - 최근 7일
      const dailyPlanIds: string[] = [];
      for (let i = 0; i < 7; i++) {
        const planDate = new Date(now);
        planDate.setDate(planDate.getDate() - i);
        const dateStr = planDate.toISOString().split("T")[0];

        const plan = await storage.createDailyPlan({
          userId,
          planDate: dateStr,
          top3Tasks: [
            { task: "수학 문제집 풀기", completed: i > 0 },
            { task: "영어 단어 암기", completed: i > 1 },
            { task: "국어 독해 연습", completed: i > 2 },
          ],
          bufferStart: "21:00",
          bufferEnd: "22:00",
          bufferNote: "여유 시간 - 복습 또는 휴식",
        });
        dailyPlanIds.push(plan.id);
      }

      // 12. 시간 블록 (Time Blocks) 생성 - 일일 학습 활동
      const timeBlockTemplates = [
        {
          subject: "수학",
          title: "수학 문제 풀이",
          mission: "이차함수 예제 10문제 풀기",
          start: "16:00",
          end: "17:00",
        },
        {
          subject: "영어",
          title: "영어 단어 암기",
          mission: "Unit 5 단어 25개 암기",
          start: "17:10",
          end: "17:50",
        },
        {
          subject: "국어",
          title: "국어 독해 연습",
          mission: "비문학 지문 2개 풀이",
          start: "18:00",
          end: "18:50",
        },
        {
          subject: "통합과학",
          title: "과학 개념 정리",
          mission: "화학 반응식 암기",
          start: "19:30",
          end: "20:20",
        },
        {
          subject: "한국사",
          title: "한국사 연표 학습",
          mission: "조선 전기 주요 사건 정리",
          start: "20:30",
          end: "21:00",
        },
      ];

      let timeBlockCount = 0;
      for (let i = 0; i < 7; i++) {
        const blockDate = new Date(now);
        blockDate.setDate(blockDate.getDate() - i);
        const dateStr = blockDate.toISOString().split("T")[0];

        for (const template of timeBlockTemplates) {
          const subjectId = subjectMap.get(template.subject);
          if (subjectId) {
            await storage.createTimeBlock({
              userId,
              dailyPlanId: dailyPlanIds[i] || null,
              subjectId,
              blockDate: dateStr,
              startTime: template.start,
              endTime: template.end,
              title: template.title,
              mission: template.mission,
              isBuffer: 0,
              isCompleted: i > 0 ? 1 : 0,
              strategyType: ["분산학습", "인출연습", "정교화"][
                timeBlockCount % 3
              ],
              strategyLevel: Math.floor(Math.random() * 3) + 1,
              learningStyleType: "visual",
            });
            timeBlockCount++;
          }
        }
      }

      // 13. 주간 학습 내용 (Weekly Contents) 생성
      const weeklyContentData = [
        {
          subject: "국어",
          week: 1,
          title: "현대시의 이해",
          content: "현대시 감상법과 주요 시인 분석",
          objectives: "현대시의 특징을 이해하고 감상할 수 있다",
        },
        {
          subject: "국어",
          week: 2,
          title: "문학의 갈래",
          content: "서사, 서정, 극문학의 특징",
          objectives: "문학 갈래별 특성을 구분할 수 있다",
        },
        {
          subject: "수학",
          week: 1,
          title: "이차함수의 그래프",
          content: "이차함수의 정의와 그래프 그리기",
          objectives: "이차함수의 그래프를 그릴 수 있다",
        },
        {
          subject: "수학",
          week: 2,
          title: "이차함수의 최댓값과 최솟값",
          content: "완전제곱식을 이용한 최댓값/최솟값 구하기",
          objectives: "이차함수의 최대·최소를 구할 수 있다",
        },
        {
          subject: "영어",
          week: 1,
          title: "관계대명사",
          content: "who, which, that의 용법",
          objectives: "관계대명사를 올바르게 사용할 수 있다",
        },
        {
          subject: "영어",
          week: 2,
          title: "분사구문",
          content: "현재분사와 과거분사 구문",
          objectives: "분사구문을 해석하고 만들 수 있다",
        },
        {
          subject: "통합과학",
          week: 1,
          title: "물질의 규칙성",
          content: "원소 주기율표와 화학 결합",
          objectives: "원소의 주기성을 이해할 수 있다",
        },
        {
          subject: "통합과학",
          week: 2,
          title: "역학적 시스템",
          content: "힘과 운동의 법칙",
          objectives: "뉴턴의 운동 법칙을 적용할 수 있다",
        },
        {
          subject: "통합사회",
          week: 1,
          title: "인권과 헌법",
          content: "기본권의 종류와 헌법의 의미",
          objectives: "기본권의 종류를 설명할 수 있다",
        },
        {
          subject: "통합사회",
          week: 2,
          title: "시장경제와 금융",
          content: "시장의 원리와 금융상품",
          objectives: "시장경제의 원리를 이해할 수 있다",
        },
        {
          subject: "한국사",
          week: 1,
          title: "조선의 건국",
          content: "조선 건국과 통치 체제",
          objectives: "조선의 건국 과정을 설명할 수 있다",
        },
        {
          subject: "한국사",
          week: 2,
          title: "조선 전기 정치",
          content: "세종~성종 시대의 정치",
          objectives: "조선 전기 정치 발전을 이해할 수 있다",
        },
      ];

      let weeklyContentCount = 0;
      for (const content of weeklyContentData) {
        const subjectId = subjectMap.get(content.subject);
        if (subjectId) {
          await storage.createWeeklyContent({
            subjectId,
            semester: "1학기",
            week: content.week,
            weekLabel: `${content.week}주차`,
            dateRange: content.week === 1 ? "3/4 - 3/8" : "3/11 - 3/15",
            title: content.title,
            content: content.content,
            objectives: content.objectives,
            resources: "교과서, 학습지",
          });
          weeklyContentCount++;
        }
      }

      // 14. 학습 회고 (Reflections) 생성 - 일일/주간
      const reflectionData = [
        {
          type: "daily",
          daysAgo: 1,
          good: "수학 문제 풀이에 집중했다",
          improve: "영어 단어 암기 시간이 부족했다",
          tomorrow: "영어 학습 시간을 늘리자",
        },
        {
          type: "daily",
          daysAgo: 2,
          good: "계획한 시간에 맞춰 공부했다",
          improve: "과학 개념 이해가 어려웠다",
          tomorrow: "과학 개념을 다시 정리하자",
        },
        {
          type: "daily",
          daysAgo: 3,
          good: "국어 독해 실력이 늘었다",
          improve: "집중력이 떨어지는 시간이 있었다",
          tomorrow: "휴식 시간을 적절히 배분하자",
        },
        {
          type: "weekly",
          daysAgo: 7,
          good: "전체적으로 계획을 잘 따랐다",
          improve: "주말 학습량이 부족했다",
          tomorrow: "주말 학습 계획을 세우자",
          weekNum: 1,
        },
        {
          type: "weekly",
          daysAgo: 14,
          good: "과학 성적이 향상됐다",
          improve: "역사 암기가 부족했다",
          tomorrow: "역사 연표 정리를 시작하자",
          weekNum: 2,
        },
      ];

      let reflectionCount = 0;
      for (const ref of reflectionData) {
        const refDate = new Date(now);
        refDate.setDate(refDate.getDate() - ref.daysAgo);
        const dateStr = refDate.toISOString().split("T")[0];

        await storage.createReflection({
          userId,
          reflectionType: ref.type,
          reflectionDate: dateStr,
          weekNumber: ref.weekNum || null,
          goodPoints: ref.good,
          improvements: ref.improve,
          tomorrowChanges: ref.tomorrow,
          bestMethod: ref.type === "weekly" ? "분산학습과 인출연습 병행" : null,
          timeWasters: ref.type === "weekly" ? "스마트폰 사용" : null,
          insights:
            ref.type === "weekly" ? "규칙적인 학습 습관이 중요하다" : null,
        });
        reflectionCount++;
      }

      // 15. 분산 복습 (Review Schedules) 생성 - 중간/기말고사 대비
      const reviewScheduleData = [
        {
          subject: "수학",
          original: "이차함수",
          reviewType: "1일 후 복습",
          daysFromOriginal: 1,
          daysFromNow: 1,
        },
        {
          subject: "수학",
          original: "이차함수",
          reviewType: "3일 후 복습",
          daysFromOriginal: 3,
          daysFromNow: 3,
        },
        {
          subject: "수학",
          original: "이차함수",
          reviewType: "7일 후 복습",
          daysFromOriginal: 7,
          daysFromNow: 7,
        },
        {
          subject: "영어",
          original: "관계대명사",
          reviewType: "1일 후 복습",
          daysFromOriginal: 1,
          daysFromNow: 2,
        },
        {
          subject: "영어",
          original: "관계대명사",
          reviewType: "3일 후 복습",
          daysFromOriginal: 3,
          daysFromNow: 4,
        },
        {
          subject: "국어",
          original: "현대시의 표현법",
          reviewType: "1일 후 복습",
          daysFromOriginal: 1,
          daysFromNow: 1,
        },
        {
          subject: "국어",
          original: "현대시의 표현법",
          reviewType: "7일 후 복습",
          daysFromOriginal: 7,
          daysFromNow: 5,
        },
        {
          subject: "통합과학",
          original: "화학 반응식",
          reviewType: "1일 후 복습",
          daysFromOriginal: 1,
          daysFromNow: 2,
        },
        {
          subject: "통합과학",
          original: "화학 반응식",
          reviewType: "중간고사 대비",
          daysFromOriginal: 14,
          daysFromNow: 10,
        },
        {
          subject: "한국사",
          original: "조선 건국",
          reviewType: "1일 후 복습",
          daysFromOriginal: 1,
          daysFromNow: 3,
        },
        {
          subject: "한국사",
          original: "조선 건국",
          reviewType: "기말고사 대비",
          daysFromOriginal: 30,
          daysFromNow: 25,
        },
        {
          subject: "통합사회",
          original: "인권과 헌법",
          reviewType: "중간고사 대비",
          daysFromOriginal: 14,
          daysFromNow: 12,
        },
      ];

      let reviewScheduleCount = 0;
      for (const review of reviewScheduleData) {
        const subjectId = subjectMap.get(review.subject);
        const originalDate = new Date(now);
        originalDate.setDate(originalDate.getDate() - review.daysFromOriginal);
        const scheduledDate = new Date(now);
        scheduledDate.setDate(scheduledDate.getDate() + review.daysFromNow);

        if (subjectId) {
          await storage.createReviewSchedule({
            userId,
            subjectId,
            originalDate: originalDate.toISOString().split("T")[0],
            originalContent: review.original,
            reviewType: review.reviewType,
            scheduledDate: scheduledDate.toISOString().split("T")[0],
            reviewContent: `${review.original} 복습하기`,
            isCompleted: review.daysFromNow < 0 ? 1 : 0,
          });
          reviewScheduleCount++;
        }
      }

      // 16. 월간 계획 (Monthly Plans) 생성 - 현재 월과 다음 월
      const planYearMonth = now.toISOString().slice(0, 7); // "2025-12" 형식
      const planNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
        .toISOString()
        .slice(0, 7);

      const monthlyPlanData = [
        {
          yearMonth: planYearMonth,
          goals: [
            { goal: "중간고사 대비 학습 완료", completed: false },
            { goal: "영어 단어 500개 암기", completed: false },
            { goal: "수학 문제집 1권 완료", completed: false },
          ],
          focusAreas: ["수학 이차함수", "영어 문법", "국어 비문학"],
          examSchedule: [
            { date: `${planYearMonth}-20`, subject: "중간고사", type: "exam" },
          ],
          weeklyFocus: [
            { week: 1, focus: "기초 개념 복습", subjects: ["수학", "영어"] },
            {
              week: 2,
              focus: "문제 풀이 연습",
              subjects: ["국어", "통합과학"],
            },
            {
              week: 3,
              focus: "시험 대비 정리",
              subjects: ["한국사", "통합사회"],
            },
            { week: 4, focus: "최종 점검", subjects: ["전 과목"] },
          ],
          notes: "이번 달은 중간고사 준비에 집중하자!",
        },
        {
          yearMonth: planNextMonth,
          goals: [
            { goal: "기말고사 대비 시작", completed: false },
            { goal: "과학 실험 보고서 완성", completed: false },
            { goal: "독서 2권 완료", completed: false },
          ],
          focusAreas: ["통합과학 심화", "수학 응용", "영어 독해"],
          examSchedule: [],
          weeklyFocus: [
            { week: 1, focus: "지난 달 복습", subjects: ["수학", "영어"] },
            {
              week: 2,
              focus: "새 단원 학습",
              subjects: ["통합과학", "통합사회"],
            },
            { week: 3, focus: "심화 학습", subjects: ["국어", "한국사"] },
            { week: 4, focus: "월말 정리", subjects: ["전 과목"] },
          ],
          notes: "기말고사 준비를 미리 시작하자!",
        },
      ];

      let monthlyPlanCount = 0;
      for (const plan of monthlyPlanData) {
        await storage.createMonthlyPlan({
          userId,
          yearMonth: plan.yearMonth,
          goals: plan.goals,
          focusAreas: plan.focusAreas,
          examSchedule: plan.examSchedule,
          weeklyFocus: plan.weeklyFocus,
          notes: plan.notes,
        });
        monthlyPlanCount++;
      }

      res.json({
        success: true,
        message: "고등학교 1학년 학생 기준 가상 데이터가 생성되었습니다.",
        summary: {
          subjects: createdSubjects.length,
          timetableEntries: timetableData.length,
          todos: todoData.length,
          studyRecords: 7,
          calendarEvents: calendarEvents.length,
          academicEvents: academicEvents.length,
          metacognitionChecks: metacognitionData.length,
          dailyPlans: dailyPlanIds.length,
          timeBlocks: timeBlockCount,
          weeklyContents: weeklyContentCount,
          reflections: reflectionCount,
          reviewSchedules: reviewScheduleCount,
          monthlyPlans: monthlyPlanCount,
        },
      });
    } catch (error) {
      console.error("Demo data generation error:", error);
      res.status(500).json({ error: "가상 데이터 생성에 실패했습니다." });
    }
  });

  // 주간 플래너 자동 생성 API - 학습 프로필 기반 개인화
  app.post("/api/generate-weekly-plan", async (req, res) => {
    try {
      const userId = "default-user";
      const { 
        weekStart, 
        weekEnd, 
        studyHoursPerDay = 4, 
        blockDuration = 50, 
        breakDuration = 10, 
        startTime = "16:00",
        includeWeekends = true,
        subjectIds = []
      } = req.body;

      if (!weekStart || !weekEnd) {
        return res.status(400).json({ error: "weekStart and weekEnd are required" });
      }

      // 1. 사용자 프로필 정보 가져오기
      const userTestResult = await storage.getUserTestResult(userId);
      const strategyProgress = await storage.getStrategyProgressByUser(userId);
      const allSubjects = await storage.getSubjectsByUser(userId);
      
      console.log("allSubjects:", allSubjects.map(s => ({ id: s.id, name: s.name })));
      console.log("subjectIds from request:", subjectIds);
      
      const subjects = subjectIds.length > 0 
        ? allSubjects.filter(s => subjectIds.includes(s.id))
        : allSubjects;
      
      console.log("filtered subjects:", subjects.map(s => ({ id: s.id, name: s.name })));
      
      const validSubjects = subjects.filter(Boolean);
      
      if (validSubjects.length === 0) {
        return res.status(400).json({ error: "과목을 먼저 추가해주세요" });
      }

      // 2. 학습 프로필 분석
      const learningStyle = userTestResult?.learningStyle || "visual";
      const animalType1 = userTestResult?.animalType1 || "dolphin";
      const animalType2 = userTestResult?.animalType2 || "dog";
      const mbtiType = userTestResult?.mbtiType || "ENFP";
      
      // 전략 레벨 계산
      const strategyLevels = {
        distributed: strategyProgress?.distributedLevel || 1,
        retrieval: strategyProgress?.retrievalLevel || 1,
        elaboration: strategyProgress?.elaborationLevel || 1,
        interleaved: strategyProgress?.interleavedLevel || 1,
        concrete: strategyProgress?.concreteLevel || 1,
      };

      // 3. 학습 스타일별 미션 생성
      const getMissionByStyle = (subjectName: string, style: string) => {
        const missions: Record<string, string[]> = {
          visual: [
            `${subjectName} 개념 마인드맵 그리기`,
            `${subjectName} 도표/그래프로 정리하기`,
            `${subjectName} 색펜으로 핵심 표시하기`,
            `${subjectName} 그림으로 개념 설명하기`,
          ],
          auditory: [
            `${subjectName} 소리내어 읽으며 학습`,
            `${subjectName} 강의 듣기`,
            `${subjectName} 녹음하며 설명해보기`,
            `${subjectName} 친구에게 설명하듯 말하기`,
          ],
          reading: [
            `${subjectName} 요약 노트 작성`,
            `${subjectName} 키워드 정리하기`,
            `${subjectName} 교재 정독하기`,
            `${subjectName} 필기 내용 복습`,
          ],
          kinesthetic: [
            `${subjectName} 문제 풀이 실습`,
            `${subjectName} 실험/체험 활동`,
            `${subjectName} 손으로 직접 써보기`,
            `${subjectName} 역할극으로 이해하기`,
          ],
        };
        const styleMissions = missions[style] || missions.visual;
        return styleMissions[Math.floor(Math.random() * styleMissions.length)];
      };

      // 4. 동물 유형별 집중 시간 조절
      const getAnimalFocusAdjustment = (animalType: string) => {
        const adjustments: Record<string, { focusBonus: number; breakBonus: number }> = {
          lion: { focusBonus: 10, breakBonus: 0 }, // 집중력 강함
          owl: { focusBonus: 5, breakBonus: 5 }, // 균형형
          dolphin: { focusBonus: 0, breakBonus: 5 }, // 창의적, 휴식 중요
          elephant: { focusBonus: 5, breakBonus: 0 }, // 꾸준함
          tiger: { focusBonus: 10, breakBonus: -5 }, // 강한 집중
          eagle: { focusBonus: 5, breakBonus: 0 }, // 목표지향
          peacock: { focusBonus: 0, breakBonus: 10 }, // 다양성 선호
          deer: { focusBonus: -5, breakBonus: 10 }, // 민감, 휴식 필요
          monkey: { focusBonus: -10, breakBonus: 5 }, // 짧은 집중
          dog: { focusBonus: 0, breakBonus: 0 }, // 균형
          cow: { focusBonus: 5, breakBonus: 5 }, // 꾸준함
        };
        return adjustments[animalType] || { focusBonus: 0, breakBonus: 0 };
      };

      // 5. MBTI별 학습 추천
      const getMbtiTips = (mbti: string) => {
        const tips: Record<string, { studyNote: string; reviewTip: string }> = {
          INTJ: { studyNote: "체계적인 계획 수립 후 깊이 있는 학습", reviewTip: "논리적 흐름 확인" },
          INTP: { studyNote: "이론적 원리 탐구 위주 학습", reviewTip: "개념 연결 복습" },
          ENTJ: { studyNote: "목표 설정 후 효율적 학습", reviewTip: "핵심 정리 복습" },
          ENTP: { studyNote: "다양한 관점에서 탐구", reviewTip: "아이디어 연결 복습" },
          INFJ: { studyNote: "의미와 가치 중심 학습", reviewTip: "전체적 맥락 복습" },
          INFP: { studyNote: "개인적 의미 부여 학습", reviewTip: "감정과 연결된 복습" },
          ENFJ: { studyNote: "함께 배우며 성장", reviewTip: "가르치며 복습" },
          ENFP: { studyNote: "창의적 방법으로 학습", reviewTip: "다양한 예시 활용" },
          ISTJ: { studyNote: "순서대로 꼼꼼히 학습", reviewTip: "체크리스트 복습" },
          ISFJ: { studyNote: "차근차근 반복 학습", reviewTip: "익숙해질 때까지 복습" },
          ESTJ: { studyNote: "계획대로 실행하며 학습", reviewTip: "목표 달성 점검" },
          ESFJ: { studyNote: "협력적 학습 환경 조성", reviewTip: "친구와 함께 복습" },
          ISTP: { studyNote: "실용적 응용 위주 학습", reviewTip: "문제 풀이 복습" },
          ISFP: { studyNote: "자유로운 방식으로 학습", reviewTip: "관심 주제 연결" },
          ESTP: { studyNote: "직접 해보며 학습", reviewTip: "실전 문제 복습" },
          ESFP: { studyNote: "즐기면서 학습", reviewTip: "게임처럼 복습" },
        };
        return tips[mbti] || tips.ENFP;
      };

      const focusAdjust = getAnimalFocusAdjustment(animalType1);
      const mbtiTips = getMbtiTips(mbtiType);
      const adjustedBlockDuration = Math.max(25, Math.min(90, blockDuration + focusAdjust.focusBonus));
      const adjustedBreakDuration = Math.max(5, breakDuration + focusAdjust.breakBonus);

      // 6. 날짜 범위 생성
      const startDate = new Date(weekStart);
      const endDate = new Date(weekEnd);
      const days: string[] = [];
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dayOfWeek = d.getDay();
        if (includeWeekends || (dayOfWeek !== 0 && dayOfWeek !== 6)) {
          days.push(d.toISOString().split("T")[0]);
        }
      }

      // 7. 시간 블록 생성
      const createdTimeBlocks = [];
      let subjectIndex = 0;
      const blocksPerDay = Math.ceil((studyHoursPerDay * 60) / adjustedBlockDuration);

      for (const dateStr of days) {
        const existingBlocks = await storage.getTimeBlocksByUserAndDate(userId, dateStr);
        const [startHour, startMinute] = startTime.split(":").map(Number);
        let currentMinutes = startHour * 60 + startMinute;

        const isTimeSlotTaken = (start: number, end: number) => {
          const startStr = `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`;
          const endStr = `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
          return existingBlocks.some(block => !(endStr <= block.startTime || startStr >= block.endTime));
        };

        let blocksCreated = 0;
        while (blocksCreated < blocksPerDay && currentMinutes < 23 * 60) {
          const endMinutes = currentMinutes + adjustedBlockDuration;
          
          if (isTimeSlotTaken(currentMinutes, endMinutes)) {
            currentMinutes += 30;
            continue;
          }

          const subject = validSubjects[subjectIndex % validSubjects.length];
          subjectIndex++;

          const startTimeStr = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`;
          const endTimeStr = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
          const mission = getMissionByStyle(subject.name, learningStyle);

          const block = await storage.createTimeBlock({
            userId,
            blockDate: dateStr,
            startTime: startTimeStr,
            endTime: endTimeStr,
            title: `${subject.name} 학습`,
            subjectId: subject.id,
            mission: `${mission} | ${mbtiTips.studyNote} (${animalType1} 유형)`,
            learningStyleType: learningStyle,
            strategyType: Object.entries(strategyLevels).reduce((a, b) => a[1] > b[1] ? a : b)[0],
            focusLevel: 3,
            isBuffer: 0,
          });
          createdTimeBlocks.push(block);
          blocksCreated++;
          currentMinutes = endMinutes + adjustedBreakDuration;
        }
      }

      // 8. 복습 일정 생성 (에빙하우스 망각곡선 기반)
      const reviewIntervals = [1, 3, 7, 14]; // 1일, 3일, 7일, 14일 후
      const createdReviews = [];
      
      for (const block of createdTimeBlocks.slice(0, Math.ceil(createdTimeBlocks.length / 3))) {
        for (const interval of reviewIntervals.slice(0, 2)) { // 1일, 3일 후만
          const originalDate = new Date(block.blockDate);
          const reviewDate = new Date(originalDate);
          reviewDate.setDate(reviewDate.getDate() + interval);
          const reviewDateStr = reviewDate.toISOString().split("T")[0];
          
          if (reviewDate <= endDate) {
            const subject = validSubjects.find(s => s.id === block.subjectId);
            const review = await storage.createReviewSchedule({
              userId,
              subjectId: block.subjectId || undefined,
              originalDate: block.blockDate,
              originalContent: block.title,
              reviewType: interval === 1 ? "1일 후 복습" : `${interval}일 후 복습`,
              scheduledDate: reviewDateStr,
              reviewContent: `${block.title} ${mbtiTips.reviewTip}`,
              isCompleted: 0,
            });
            createdReviews.push(review);
          }
        }
      }

      // 9. 예습 일정 생성 (다음 날 학습할 내용 미리보기)
      const createdPreviews = [];
      for (let i = 0; i < days.length - 1; i++) {
        const tomorrowBlocks = createdTimeBlocks.filter(b => b.blockDate === days[i + 1]);
        if (tomorrowBlocks.length > 0) {
          const previewBlock = tomorrowBlocks[0];
          const subject = validSubjects.find(s => s.id === previewBlock.subjectId);
          const preview = await storage.createReviewSchedule({
            userId,
            subjectId: previewBlock.subjectId || undefined,
            originalDate: days[i],
            originalContent: `내일 ${previewBlock.title} 예습`,
            reviewType: "예습",
            scheduledDate: days[i],
            reviewContent: `내일 학습할 ${subject?.name || "과목"} 내용 미리 훑어보기`,
            isCompleted: 0,
          });
          createdPreviews.push(preview);
        }
      }

      // 10. 월간 계획 업데이트
      const yearMonth = weekStart.slice(0, 7);
      let monthlyPlan = await storage.getMonthlyPlanByUserAndMonth(userId, yearMonth);
      
      if (!monthlyPlan) {
        monthlyPlan = await storage.createMonthlyPlan({
          userId,
          yearMonth,
          goals: [
            { goal: `${learningStyle === "visual" ? "시각적" : learningStyle === "auditory" ? "청각적" : learningStyle === "reading" ? "읽기/쓰기" : "체험적"} 학습 습관 형성`, completed: false },
            { goal: `주 ${validSubjects.length}개 과목 균형 학습`, completed: false },
            { goal: mbtiTips.studyNote, completed: false },
          ],
          focusAreas: validSubjects.slice(0, 3).map(s => s.name),
          weeklyFocus: [
            { week: 1, focus: "기초 개념 정리", subjects: validSubjects.slice(0, 2).map(s => s.name) },
            { week: 2, focus: "심화 학습", subjects: validSubjects.slice(2, 4).map(s => s.name) },
            { week: 3, focus: "복습 및 정리", subjects: validSubjects.map(s => s.name) },
            { week: 4, focus: "종합 점검", subjects: ["전 과목"] },
          ],
          notes: `${animalType1} 유형에 맞춘 학습 전략 - ${mbtiTips.studyNote}`,
        });
      }

      res.json({
        success: true,
        message: `${createdTimeBlocks.length}개의 시간 블록, ${createdReviews.length}개의 복습, ${createdPreviews.length}개의 예습 일정이 생성되었습니다.`,
        profile: {
          learningStyle,
          animalType1,
          animalType2,
          mbtiType,
          adjustedBlockDuration,
          adjustedBreakDuration,
        },
        counts: {
          timeBlocks: createdTimeBlocks.length,
          reviews: createdReviews.length,
          previews: createdPreviews.length,
          monthlyPlan: 1,
        },
        timeBlocks: createdTimeBlocks,
        reviews: createdReviews,
        previews: createdPreviews,
        monthlyPlan,
      });
    } catch (error) {
      console.error("Weekly plan generation error:", error);
      res.status(500).json({ error: "주간 계획 생성에 실패했습니다." });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
