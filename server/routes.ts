import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCalendarTaskSchema, 
  insertSubjectSchema, 
  insertTimetableSchema, 
  insertStudyTodoSchema, 
  insertStudyRecordSchema 
} from "@shared/schema";
import { google } from "googleapis";
import { randomBytes } from "crypto";

// OAuth2 클라이언트 설정 (Calendar API용)
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : 'http://localhost:5000'}/auth/google/callback`
);

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events.readonly'
];

// OAuth2 클라이언트 설정 (사용자 로그인용)
const userOauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : 'http://localhost:5000'}/auth/user-login/google/callback`
);

const USER_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile'
];

// Helper function to ensure fresh access token with auto-refresh
async function getAuthenticatedOAuth2Client() {
  const token = await storage.getGoogleToken();
  
  if (!token) {
    throw new Error('NOT_CONNECTED');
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
      throw new Error('TOKEN_EXPIRED_NO_REFRESH');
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
      console.error('Failed to refresh token:', error);
      
      // Clear refresh token and expire access token immediately
      // so requiresReauth and isExpired both become true
      await storage.updateGoogleToken({
        refreshToken: null,
        expiryDate: new Date().toISOString(),
      });
      
      throw new Error('TOKEN_REFRESH_FAILED');
    }
  }

  return oauth2Client;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // User Login OAuth Routes
  app.get("/auth/user-login/google", (req, res) => {
    // Generate cryptographically secure random state for CSRF protection
    const state = randomBytes(32).toString('hex');
    req.session.oauthState = state;
    
    const authUrl = userOauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: USER_SCOPES,
      prompt: 'consent',
      state: state
    });
    res.redirect(authUrl);
  });

  app.get("/auth/user-login/google/callback", async (req, res) => {
    const { code, state } = req.query;
    
    // Verify state parameter for CSRF protection
    if (!state || state !== req.session.oauthState) {
      console.error('[User Login] Invalid or missing state parameter');
      return res.redirect('/?error=invalid_state');
    }
    
    // Clear the state from session
    delete req.session.oauthState;
    
    if (!code || typeof code !== 'string') {
      return res.redirect('/?error=auth_failed');
    }

    try {
      const { tokens } = await userOauth2Client.getToken(code);
      userOauth2Client.setCredentials(tokens);

      // Get user info from Google
      const oauth2 = google.oauth2({ version: 'v2', auth: userOauth2Client });
      const { data } = await oauth2.userinfo.get();

      if (!data.id || !data.email || !data.name) {
        throw new Error('Incomplete user data from Google');
      }

      // Check if user exists
      let user = await storage.getUserByGoogleId(data.id);
      
      if (user) {
        // Update last login time
        user = await storage.updateUserLastLogin(user.id) || user;
      } else {
        // Create new user
        user = await storage.createUser({
          googleId: data.id,
          email: data.email,
          name: data.name,
          picture: data.picture || undefined,
        });
      }

      // Regenerate session to prevent session fixation
      req.session.regenerate((err) => {
        if (err) {
          console.error('[User Login] Failed to regenerate session:', err);
          return res.redirect('/?error=session_error');
        }
        
        // Set user ID in the new session
        req.session.userId = user.id;
        
        // Save session and redirect
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('[User Login] Failed to save session:', saveErr);
            return res.redirect('/?error=session_error');
          }
          res.redirect('/?login=success');
        });
      });
    } catch (error) {
      console.error('Error during user login:', error);
      res.redirect('/?error=auth_failed');
    }
  });

  // Google OAuth Routes (for Calendar API)
  app.get("/auth/google", (req, res) => {
    console.log('[Google OAuth] Starting authentication flow');
    console.log('[Google OAuth] Client ID:', process.env.GOOGLE_CLIENT_ID?.substring(0, 20) + '...');
    console.log('[Google OAuth] Redirect URI:', `${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : 'http://localhost:5000'}/auth/google/callback`);
    
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent'
    });
    
    console.log('[Google OAuth] Generated auth URL:', authUrl.substring(0, 100) + '...');
    res.redirect(authUrl);
  });

  app.get("/auth/google/callback", async (req, res) => {
    const { code } = req.query;
    
    if (!code || typeof code !== 'string') {
      return res.status(400).send('Authorization code missing');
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
      res.redirect('/calendar?connected=true');
    } catch (error) {
      console.error('Error exchanging code for tokens:', error);
      res.redirect('/calendar?error=auth_failed');
    }
  });

  // Google API Routes
  app.get("/api/google/status", async (req, res) => {
    try {
      const token = await storage.getGoogleToken();
      
      // Disable caching and ETag to ensure fresh requiresReauth state
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.removeHeader('ETag');
      
      if (!token) {
        return res.json({ 
          connected: false,
          requiresReauth: false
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
        requiresReauth
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to check status" });
    }
  });

  app.post("/api/google/sync", async (req, res) => {
    try {
      const authenticatedClient = await getAuthenticatedOAuth2Client();
      
      // Calendar API 클라이언트
      const calendar = google.calendar({ version: 'v3', auth: authenticatedClient });

      // 현재 날짜부터 30일 후까지 이벤트 가져오기
      const now = new Date();
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);

      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: now.toISOString(),
        timeMax: futureDate.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
      });

      const events = response.data.items || [];
      
      // Google Calendar 이벤트를 캘린더 태스크로 변환 (중복 방지)
      let syncedCount = 0;
      let updatedCount = 0;
      
      for (const event of events) {
        if (!event.start || !event.summary || !event.id) continue;
        
        const dueDate = event.start.date || event.start.dateTime?.split('T')[0];
        if (!dueDate) continue;

        // 이미 동기화된 이벤트인지 확인
        const existingTask = await storage.getCalendarTaskByGoogleEventId(event.id);
        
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
        totalEvents: events.length
      });
    } catch (error: any) {
      console.error('Error syncing calendar:', error);
      
      if (error.message === 'NOT_CONNECTED') {
        return res.status(401).json({ error: "Not connected to Google Calendar" });
      }
      
      if (error.message === 'TOKEN_EXPIRED_NO_REFRESH') {
        return res.status(401).json({ 
          error: "Token expired and no refresh token available. Please reconnect.",
          requiresReauth: true
        });
      }
      
      if (error.message === 'TOKEN_REFRESH_FAILED') {
        return res.status(401).json({ 
          error: "Failed to refresh access token. Please reconnect.",
          requiresReauth: true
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
      const { date, month } = req.query;
      
      if (date && typeof date === "string") {
        // Validate date format (YYYY-MM-DD)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return res.status(400).json({ error: "Invalid date format. Expected YYYY-MM-DD" });
        }
        const tasks = await storage.getCalendarTasksByDate(date);
        return res.json(tasks);
      }
      
      if (month && typeof month === "string") {
        // Validate month format (YYYY-MM)
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
          return res.status(400).json({ error: "Invalid month format. Expected YYYY-MM" });
        }
        const tasks = await storage.getCalendarTasksByMonth(month);
        return res.json(tasks);
      }
      
      const tasks = await storage.getAllCalendarTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch calendar tasks" });
    }
  });

  app.post("/api/calendar-tasks", async (req, res) => {
    try {
      const validated = insertCalendarTaskSchema.parse(req.body);
      const task = await storage.createCalendarTask(validated);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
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
      console.error('Error fetching user:', error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/user/logout", async (req, res) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          console.error('Error destroying session:', err);
          return res.status(500).json({ error: "Failed to logout" });
        }
        res.json({ message: "Logged out successfully" });
      });
    } catch (error) {
      console.error('Error during logout:', error);
      res.status(500).json({ error: "Failed to logout" });
    }
  });

  // Planner API Routes - Subjects
  app.get("/api/subjects", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const subjects = await storage.getSubjectsByUser(req.session.userId);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subjects" });
    }
  });

  app.post("/api/subjects", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertSubjectSchema.parse({ ...req.body, userId: req.session.userId });
      const subject = await storage.createSubject(validated);
      res.status(201).json(subject);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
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

  // Timetable
  app.get("/api/timetable", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const timetable = await storage.getTimetableByUser(req.session.userId);
      res.json(timetable);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch timetable" });
    }
  });

  app.post("/api/timetable", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertTimetableSchema.parse({ ...req.body, userId: req.session.userId });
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
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const todos = await storage.getTodosByUser(req.session.userId);
      res.json(todos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch todos" });
    }
  });

  app.post("/api/study-todos", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertStudyTodoSchema.parse({ ...req.body, userId: req.session.userId });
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

  // Study Records
  app.get("/api/study-records", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { date } = req.query;
      const records = date 
        ? await storage.getRecordsByUserAndDate(req.session.userId, date as string)
        : await storage.getRecordsByUser(req.session.userId);
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch records" });
    }
  });

  app.post("/api/study-records", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertStudyRecordSchema.parse({ ...req.body, userId: req.session.userId });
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

  const httpServer = createServer(app);
  return httpServer;
}
