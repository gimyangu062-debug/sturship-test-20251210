import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCalendarTaskSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Calendar Tasks
  app.get("/api/calendar-tasks", async (req, res) => {
    try {
      const { date, month } = req.query;
      
      if (date && typeof date === "string") {
        const tasks = await storage.getCalendarTasksByDate(date);
        return res.json(tasks);
      }
      
      if (month && typeof month === "string") {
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
