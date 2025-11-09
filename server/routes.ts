import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertStudentSchema,
  insertAnimalTest1ResultSchema,
  insertAnimalTest2ResultSchema,
  insertLearningStyleResultSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Students CRUD
  app.get("/api/students", async (req, res) => {
    try {
      const students = await storage.getAllStudents();
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  app.get("/api/students/:id", async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student" });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      const validated = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validated);
      res.json(student);
    } catch (error) {
      res.status(400).json({ error: "Invalid student data" });
    }
  });

  app.patch("/api/students/:id", async (req, res) => {
    try {
      const validated = insertStudentSchema.partial().parse(req.body);
      const student = await storage.updateStudent(req.params.id, validated);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(400).json({ error: "Failed to update student" });
    }
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteStudent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Student not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete student" });
    }
  });

  // Animal Test 1 Submission
  app.post("/api/test1/submit", async (req, res) => {
    try {
      const { studentId } = req.body;

      // Find student by test link
      const student = await storage.getStudentByTestLink(studentId, "test1");
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Check if already completed
      const existing = await storage.getAnimalTest1ResultByStudent(student.id);
      if (existing) {
        return res.status(400).json({ error: "Test already completed" });
      }

      // Validate and save result
      const validated = insertAnimalTest1ResultSchema.parse({
        studentId: student.id,
        answers: req.body.answers,
        animalType: req.body.animalType,
      });

      const result = await storage.createAnimalTest1Result(validated);

      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Failed to submit test" });
    }
  });

  // Animal Test 2 Submission
  app.post("/api/test2/submit", async (req, res) => {
    try {
      const { studentId } = req.body;

      // Find student by test link
      const student = await storage.getStudentByTestLink(studentId, "test2");
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Check if already completed
      const existing = await storage.getAnimalTest2ResultByStudent(student.id);
      if (existing) {
        return res.status(400).json({ error: "Test already completed" });
      }

      // Validate and save result
      const validated = insertAnimalTest2ResultSchema.parse({
        studentId: student.id,
        answers: req.body.answers,
        animalType: req.body.animalType,
      });

      const result = await storage.createAnimalTest2Result(validated);

      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Failed to submit test" });
    }
  });

  // Learning Test Submission
  app.post("/api/learning-test/submit", async (req, res) => {
    try {
      const { studentId } = req.body;

      // Find student by test link
      const student = await storage.getStudentByTestLink(studentId, "learning");
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Check if already completed
      const existing = await storage.getLearningStyleResultByStudent(student.id);
      if (existing) {
        return res.status(400).json({ error: "Test already completed" });
      }

      // Validate and save result
      const validated = insertLearningStyleResultSchema.parse({
        studentId: student.id,
        answers: req.body.answers,
        learningStyle: req.body.learningStyle,
        scores: req.body.scores,
      });

      const result = await storage.createLearningStyleResult(validated);

      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Failed to submit test" });
    }
  });

  // Group Generation - Group 1 (based on animalType1)
  app.post("/api/groups/generate1", async (req, res) => {
    try {
      const students = await storage.getAllStudents();
      const studentsWithType = students.filter((s) => s.animalType1);

      if (studentsWithType.length === 0) {
        return res.status(400).json({ error: "No students have completed test 1" });
      }

      // Group by animal type
      const typeGroups = new Map<string, typeof students>();
      studentsWithType.forEach((student) => {
        const type = student.animalType1!;
        if (!typeGroups.has(type)) {
          typeGroups.set(type, []);
        }
        typeGroups.get(type)!.push(student);
      });

      // Distribute into balanced groups (aim for 4-5 students per group)
      const targetGroupSize = 4;
      let groupNumber = 1;

      // Create mixed groups from different animal types
      const allStudents = [...studentsWithType];
      const groupSize = Math.ceil(allStudents.length / Math.ceil(allStudents.length / targetGroupSize));

      for (let i = 0; i < allStudents.length; i++) {
        const student = allStudents[i];
        const assignedGroup = Math.floor(i / groupSize) + 1;
        await storage.updateStudent(student.id, { group1: assignedGroup });
      }

      const updatedStudents = await storage.getAllStudents();
      res.json(updatedStudents);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate groups" });
    }
  });

  // Group Generation - Group 2 (based on animalType2)
  app.post("/api/groups/generate2", async (req, res) => {
    try {
      const students = await storage.getAllStudents();
      const studentsWithType = students.filter((s) => s.animalType2);

      if (studentsWithType.length === 0) {
        return res.status(400).json({ error: "No students have completed test 2" });
      }

      // Distribute into balanced groups
      const targetGroupSize = 4;
      const allStudents = [...studentsWithType];
      const groupSize = Math.ceil(allStudents.length / Math.ceil(allStudents.length / targetGroupSize));

      for (let i = 0; i < allStudents.length; i++) {
        const student = allStudents[i];
        const assignedGroup = Math.floor(i / groupSize) + 1;
        await storage.updateStudent(student.id, { group2: assignedGroup });
      }

      const updatedStudents = await storage.getAllStudents();
      res.json(updatedStudents);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate groups" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
