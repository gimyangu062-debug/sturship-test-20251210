import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCalendarTaskSchema } from "@shared/schema";
import { google } from "googleapis";

// OAuth2 클라이언트 설정
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : 'http://localhost:5000'}/auth/google/callback`
);

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events.readonly'
];

export async function registerRoutes(app: Express): Promise<Server> {
  // Google OAuth Routes
  app.get("/auth/google", (req, res) => {
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent'
    });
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
      res.json({ 
        connected: !!token,
        expiryDate: token?.expiryDate
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to check status" });
    }
  });

  app.post("/api/google/sync", async (req, res) => {
    try {
      const token = await storage.getGoogleToken();
      
      if (!token) {
        return res.status(401).json({ error: "Not connected to Google Calendar" });
      }

      // 토큰 설정
      oauth2Client.setCredentials({
        access_token: token.accessToken,
        refresh_token: token.refreshToken ?? undefined,
        expiry_date: new Date(token.expiryDate).getTime(),
      });

      // Calendar API 클라이언트
      const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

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
      
      // Google Calendar 이벤트를 캘린더 태스크로 변환
      const syncedTasks = [];
      for (const event of events) {
        if (!event.start || !event.summary) continue;
        
        const dueDate = event.start.date || event.start.dateTime?.split('T')[0];
        if (!dueDate) continue;

        const task = await storage.createCalendarTask({
          title: event.summary,
          description: event.description || null,
          dueDate: dueDate,
        });
        
        // source와 googleEventId 업데이트 필요 (별도 메서드 추가 필요)
        syncedTasks.push(task);
      }

      res.json({ 
        message: "Sync completed",
        syncedCount: syncedTasks.length,
        tasks: syncedTasks
      });
    } catch (error) {
      console.error('Error syncing calendar:', error);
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

  const httpServer = createServer(app);
  return httpServer;
}
