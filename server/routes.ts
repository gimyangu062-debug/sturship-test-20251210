import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertStudentSchema,
  insertAnimalTest1ResultSchema,
  insertAnimalTest2ResultSchema,
  insertLearningStyleResultSchema,
  insertMbtiTestResultSchema,
  insertGroupActivitySchema,
  insertActivityEvaluationSchema,
  mbtiTypes,
  animalTypes2,
} from "@shared/schema";
import multer from "multer";
import ExcelJS from "exceljs";
import Papa from "papaparse";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /xlsx|xls|csv/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      || file.mimetype === 'application/vnd.ms-excel'
      || file.mimetype === 'text/csv';
    
    if (mimetype && extname) {
      cb(null, true);
    } else {
      const error = new Error('Excel 또는 CSV 파일만 업로드 가능합니다');
      console.error(`File upload rejected - filename: ${file.originalname}, mimetype: ${file.mimetype}`);
      cb(error);
    }
  }
});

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

  // Export Students as Excel or CSV
  app.get("/api/students/export", async (req, res) => {
    try {
      const format = (req.query.format as string) || 'xlsx';
      const students = await storage.getAllStudents();

      if (format === 'csv') {
        // Export as CSV
        const csvData = students.map(s => ({
          '이름': s.name,
          '학번': s.studentNumber,
          '반': s.className || '',
          '동물유형1': s.animalType1 || '',
          '동물유형2': s.animalType2 || '',
          '학습유형': s.learningStyle || '',
          'MBTI': s.mbti || '',
          '그룹1': s.group1 || '',
          '그룹2': s.group2 || '',
        }));

        const csv = Papa.unparse(csvData, {
          header: true,
          delimiter: ','
        });

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=students.csv');
        res.send('\ufeff' + csv); // Add BOM for Korean characters
      } else {
        // Export as Excel
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('학생 목록');

        worksheet.columns = [
          { header: '이름', key: 'name', width: 15 },
          { header: '학번', key: 'studentNumber', width: 15 },
          { header: '반', key: 'className', width: 12 },
          { header: '동물유형1', key: 'animalType1', width: 15 },
          { header: '동물유형2', key: 'animalType2', width: 15 },
          { header: '학습유형', key: 'learningStyle', width: 20 },
          { header: 'MBTI', key: 'mbti', width: 12 },
          { header: '그룹1', key: 'group1', width: 10 },
          { header: '그룹2', key: 'group2', width: 10 },
        ];

        students.forEach(s => {
          worksheet.addRow({
            name: s.name,
            studentNumber: s.studentNumber,
            className: s.className || '',
            animalType1: s.animalType1 || '',
            animalType2: s.animalType2 || '',
            learningStyle: s.learningStyle || '',
            mbti: s.mbti || '',
            group1: s.group1 || '',
            group2: s.group2 || '',
          });
        });

        // Style header row
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };

        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
          'Content-Disposition',
          'attachment; filename=students.xlsx'
        );

        await workbook.xlsx.write(res);
        res.end();
      }
    } catch (error) {
      console.error("Export error:", error);
      res.status(500).json({ error: "파일 내보내기 실패" });
    }
  });

  // Download Student Import Template
  app.get("/api/students/template", async (req, res) => {
    try {
      const format = (req.query.format as string) || 'xlsx';

      if (format === 'csv') {
        // CSV template
        const csv = Papa.unparse([
          { '이름': '홍길동', '학번': '20250001', '반': '1반' },
          { '이름': '김철수', '학번': '20250002', '반': '1반' },
        ], {
          header: true,
          delimiter: ','
        });

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=student-template.csv');
        res.send('\ufeff' + csv); // Add BOM for Korean characters
      } else {
        // Excel template
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('학생 목록');

        worksheet.columns = [
          { header: '이름', key: 'name', width: 15 },
          { header: '학번', key: 'studentNumber', width: 15 },
          { header: '반', key: 'className', width: 12 },
        ];

        // Add sample rows
        worksheet.addRow({ name: '홍길동', studentNumber: '20250001', className: '1반' });
        worksheet.addRow({ name: '김철수', studentNumber: '20250002', className: '1반' });

        // Style header row
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };

        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
          'Content-Disposition',
          'attachment; filename=student-template.xlsx'
        );

        await workbook.xlsx.write(res);
        res.end();
      }
    } catch (error) {
      console.error("Template download error:", error);
      res.status(500).json({ error: "템플릿 다운로드 실패" });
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
      console.log("POST /api/students - Request body:", req.body);
      const validated = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validated);
      res.json(student);
    } catch (error) {
      console.error("POST /api/students - Validation error:", error);
      if (error instanceof Error) {
        res.status(400).json({ error: "Invalid student data", details: error.message });
      } else {
        res.status(400).json({ error: "Invalid student data" });
      }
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

  // Bulk Student Import
  app.post("/api/students/import", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "파일이 업로드되지 않았습니다" });
      }

      const fileExtension = req.file.originalname.toLowerCase().split('.').pop();
      let students: any[] = [];

      if (fileExtension === 'csv') {
        // Parse CSV (remove BOM if present)
        let csvText = req.file.buffer.toString('utf8');
        if (csvText.charCodeAt(0) === 0xFEFF) {
          csvText = csvText.slice(1);
        }
        
        const parsed = Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: false // Keep as strings for validation
        });

        if (parsed.errors.length > 0) {
          return res.status(400).json({ 
            error: "CSV 파싱 오류", 
            details: parsed.errors 
          });
        }

        // Normalize header names (support both Korean and English)
        students = (parsed.data as any[])
          .map(row => {
            // Normalize keys by removing BOM and trimming whitespace
            const normalizedRow: any = {};
            Object.keys(row).forEach(key => {
              // Remove BOM and trim whitespace from key
              const cleanKey = key.replace(/^\ufeff/, '').trim();
              if (cleanKey === '이름' || cleanKey === 'name') {
                normalizedRow.name = row[key];
              } else if (cleanKey === '학번' || cleanKey === 'studentNumber') {
                normalizedRow.studentNumber = row[key];
              } else if (cleanKey === '반' || cleanKey === 'className' || cleanKey === 'class') {
                normalizedRow.className = row[key];
              }
            });
            return normalizedRow;
          })
          .filter(s => s.name && s.studentNumber); // Filter out empty rows
      } else {
        // Parse Excel
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(req.file.buffer);
        const worksheet = workbook.worksheets[0];

        if (!worksheet) {
          return res.status(400).json({ error: "워크시트를 찾을 수 없습니다" });
        }

        const headers = worksheet.getRow(1).values as any[];
        const rows = worksheet.getRows(2, worksheet.rowCount - 1) || [];

        // Normalize header names (support both Korean and English)
        const headerMap: Record<string, string> = {};
        headers.forEach((header, index) => {
          if (header && index > 0) {
            const normalized = 
              header === '이름' || header === 'name' ? 'name' :
              header === '학번' || header === 'studentNumber' ? 'studentNumber' :
              header === '반' || header === 'className' || header === 'class' ? 'className' :
              header;
            headerMap[index] = normalized;
          }
        });

        students = rows.map(row => {
          const student: any = {};
          headers.forEach((header, index) => {
            if (header && index > 0 && headerMap[index]) {
              student[headerMap[index]] = row.getCell(index).value;
            }
          });
          return student;
        }).filter(s => s.name && s.studentNumber); // Filter out empty rows
      }

      // Validate and transform students
      const insertStudents = students.map(s => {
        try {
          const studentData: any = {
            name: s.name,
            studentNumber: String(s.studentNumber),
          };
          // Add optional className if provided
          if (s.className) {
            studentData.className = String(s.className);
          }
          return insertStudentSchema.parse(studentData);
        } catch (error) {
          throw new Error(`유효하지 않은 학생 데이터: ${JSON.stringify(s)}`);
        }
      });

      // Bulk create students
      const result = await storage.bulkCreateStudents(insertStudents);

      res.json({
        success: true,
        inserted: result.inserted.length,
        duplicates: result.duplicates.length,
        errors: result.errors.length,
        details: result
      });
    } catch (error) {
      console.error("Import error:", error);
      res.status(500).json({ 
        error: "파일 가져오기 실패", 
        message: error instanceof Error ? error.message : "알 수 없는 오류" 
      });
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
        strategyScores: req.body.strategyScores,
      });

      const result = await storage.createLearningStyleResult(validated);

      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Failed to submit test" });
    }
  });

  // MBTI Test Submission
  app.post("/api/mbti-test/submit", async (req, res) => {
    try {
      const { studentId } = req.body;

      // Find student by test link
      const student = await storage.getStudentByTestLink(studentId, "mbti");
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Check if already completed
      const existing = await storage.getMbtiTestResultByStudent(student.id);
      if (existing) {
        return res.status(400).json({ error: "Test already completed" });
      }

      // Validate and save result
      const validated = insertMbtiTestResultSchema.parse({
        studentId: student.id,
        answers: req.body.answers,
        mbtiType: req.body.mbtiType,
        scores: req.body.scores,
      });

      const result = await storage.createMbtiTestResult(validated);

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

      const targetGroupSize = 4;
      const numGroups = Math.ceil(studentsWithType.length / targetGroupSize);

      // Initialize empty groups
      const groups: typeof students[] = Array.from({ length: numGroups }, () => []);

      // Count occurrences of each animal type
      const animalTypeCounts = new Map<string, number>();
      studentsWithType.forEach((s) => {
        const type = s.animalType1!;
        animalTypeCounts.set(type, (animalTypeCounts.get(type) || 0) + 1);
      });

      // Sort students by animal type rarity (prioritize less common types)
      const sortedStudents = [...studentsWithType].sort((a, b) => {
        const countA = animalTypeCounts.get(a.animalType1!) || 0;
        const countB = animalTypeCounts.get(b.animalType1!) || 0;
        return countA - countB;
      });

      // Distribute students to groups with diversity optimization
      sortedStudents.forEach((student) => {
        let bestGroupIndex = 0;
        let bestScore = -Infinity;

        for (let i = 0; i < groups.length; i++) {
          const group = groups[i];
          
          if (group.length >= targetGroupSize) continue;

          let diversityScore = 0;

          // Check if this animal type is already in the group
          const hasAnimalType = group.some((s) => s.animalType1 === student.animalType1);
          if (!hasAnimalType) diversityScore += 3;

          // Prefer groups with fewer members
          diversityScore += (targetGroupSize - group.length);

          if (diversityScore > bestScore) {
            bestScore = diversityScore;
            bestGroupIndex = i;
          }
        }

        groups[bestGroupIndex].push(student);
      });

      // Assign group numbers to students
      for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
        const group = groups[groupIndex];
        for (const student of group) {
          await storage.updateStudent(student.id, { group1: groupIndex + 1 });
        }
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

      const targetGroupSize = 4;
      const numGroups = Math.ceil(studentsWithType.length / targetGroupSize);

      // Initialize empty groups
      const groups: typeof students[] = Array.from({ length: numGroups }, () => []);

      // Count occurrences of each animal type
      const animalTypeCounts = new Map<string, number>();
      studentsWithType.forEach((s) => {
        const type = s.animalType2!;
        animalTypeCounts.set(type, (animalTypeCounts.get(type) || 0) + 1);
      });

      // Sort students by animal type rarity (prioritize less common types)
      const sortedStudents = [...studentsWithType].sort((a, b) => {
        const countA = animalTypeCounts.get(a.animalType2!) || 0;
        const countB = animalTypeCounts.get(b.animalType2!) || 0;
        return countA - countB;
      });

      // Distribute students to groups with diversity optimization
      sortedStudents.forEach((student) => {
        let bestGroupIndex = 0;
        let bestScore = -Infinity;

        for (let i = 0; i < groups.length; i++) {
          const group = groups[i];
          
          if (group.length >= targetGroupSize) continue;

          let diversityScore = 0;

          // Check if this animal type is already in the group
          const hasAnimalType = group.some((s) => s.animalType2 === student.animalType2);
          if (!hasAnimalType) diversityScore += 3;

          // Prefer groups with fewer members
          diversityScore += (targetGroupSize - group.length);

          if (diversityScore > bestScore) {
            bestScore = diversityScore;
            bestGroupIndex = i;
          }
        }

        groups[bestGroupIndex].push(student);
      });

      // Assign group numbers to students
      for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
        const group = groups[groupIndex];
        for (const student of group) {
          await storage.updateStudent(student.id, { group2: groupIndex + 1 });
        }
      }

      const updatedStudents = await storage.getAllStudents();
      res.json(updatedStudents);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate groups" });
    }
  });

  // Groups API
  app.get("/api/groups", async (req, res) => {
    try {
      const groups = await storage.getAllGroups();
      res.json(groups);
    } catch (error) {
      console.error("Error fetching groups:", error);
      res.status(500).json({ error: "Failed to fetch groups" });
    }
  });

  // Unified Group Generation Endpoint
  app.post("/api/groups/generate", async (req, res) => {
    try {
      const { testType, mode, options } = req.body;
      
      // Validate required parameters
      if (!testType || !mode || !options || typeof options !== 'object' || Array.isArray(options) || options === null) {
        return res.status(400).json({ 
          error: "Missing required parameters: testType, mode, or options (must be a plain object)" 
        });
      }

      // Validate testType and mode values
      if (!["test1", "test2"].includes(testType)) {
        return res.status(400).json({ error: "Invalid testType. Must be 'test1' or 'test2'" });
      }
      if (!["basic", "advanced"].includes(mode)) {
        return res.status(400).json({ error: "Invalid mode. Must be 'basic' or 'advanced'" });
      }

      let students = await storage.getAllStudents();
      const { 
        targetGroupSize, 
        groupCountMode,
        targetGroupCount,
        groupPurpose,
        className
      } = options;

      // Filter by class if specified
      if (className && className !== "all") {
        students = students.filter(s => s.className === className);
      }

      // Require targetGroupSize
      if (!targetGroupSize || !Number.isInteger(targetGroupSize)) {
        return res.status(400).json({ error: "targetGroupSize is required and must be an integer" });
      }

      // Validate targetGroupSize
      if (![3, 4, 5, 6].includes(targetGroupSize)) {
        return res.status(400).json({ error: "Invalid targetGroupSize. Must be 3, 4, 5, or 6" });
      }

      // Require groupCountMode
      if (!groupCountMode) {
        return res.status(400).json({ error: "groupCountMode is required" });
      }

      // Validate groupCountMode
      if (!["auto", "manual"].includes(groupCountMode)) {
        return res.status(400).json({ error: "Invalid groupCountMode. Must be 'auto' or 'manual'" });
      }

      // Require groupPurpose for advanced mode
      if (mode === "advanced" && (!groupPurpose || typeof groupPurpose !== 'string' || groupPurpose.trim() === '')) {
        return res.status(400).json({ 
          error: "groupPurpose is required for advanced mode and must be a non-empty string" 
        });
      }

      // Validate groupPurpose for advanced mode
      if (mode === "advanced" && groupPurpose && 
          !["discussion", "project", "cooperative", "competitive"].includes(groupPurpose)) {
        return res.status(400).json({ 
          error: "Invalid groupPurpose. Must be 'discussion', 'project', 'cooperative', or 'competitive'" 
        });
      }

      // Filter students based on mode
      let studentsWithData;
      if (mode === "basic") {
        // Basic mode: only need animal type
        studentsWithData = students.filter((s) => 
          testType === "test1" ? s.animalType1 : s.animalType2
        );
      } else {
        // Advanced mode: need both animal type and learning style
        studentsWithData = students.filter((s) => {
          const hasAnimalType = testType === "test1" ? s.animalType1 : s.animalType2;
          const hasLearningStyle = s.learningStyle;
          return hasAnimalType && hasLearningStyle;
        });
      }

      if (studentsWithData.length === 0) {
        const errorMsg = mode === "basic"
          ? "No students have completed the animal type test"
          : "No students have completed both animal type test and learning style test";
        return res.status(400).json({ error: errorMsg });
      }

      // Calculate number of groups
      let numGroups: number;
      if (groupCountMode === "manual") {
        if (!targetGroupCount || !Number.isInteger(targetGroupCount) || !Number.isFinite(targetGroupCount) || targetGroupCount < 1) {
          return res.status(400).json({ 
            error: "targetGroupCount is required for manual mode and must be a positive integer" 
          });
        }
        
        numGroups = targetGroupCount;
        
        // Stricter validation for manual mode
        const maxCapacity = targetGroupCount * targetGroupSize;
        const minGroupSize = Math.ceil(targetGroupSize * 0.5); // At least half full
        const minCapacity = targetGroupCount * minGroupSize;
        
        if (studentsWithData.length > maxCapacity) {
          return res.status(400).json({ 
            error: `Too many students (${studentsWithData.length}) for ${targetGroupCount} groups of size ${targetGroupSize}. Maximum capacity: ${maxCapacity}` 
          });
        }
        
        if (studentsWithData.length < minCapacity) {
          return res.status(400).json({ 
            error: `Not enough students (${studentsWithData.length}) for ${targetGroupCount} groups. Need at least ${minCapacity} students (minimum ${minGroupSize} per group) for ${targetGroupCount} groups of size ${targetGroupSize}.` 
          });
        }
      } else {
        numGroups = Math.ceil(studentsWithData.length / targetGroupSize);
      }

      // Initialize empty groups
      const groups: typeof students[] = Array.from({ length: numGroups }, () => []);

      // Count occurrences for diversity calculation
      const animalTypeCounts = new Map<string, number>();
      const learningStyleCounts = new Map<string, number>();

      studentsWithData.forEach((s) => {
        const animalType = testType === "test1" ? s.animalType1! : s.animalType2!;
        animalTypeCounts.set(animalType, (animalTypeCounts.get(animalType) || 0) + 1);
        
        if (s.learningStyle) {
          learningStyleCounts.set(s.learningStyle, (learningStyleCounts.get(s.learningStyle) || 0) + 1);
        }
      });

      // Sort students by rarity for better distribution
      const sortedStudents = [...studentsWithData].sort((a, b) => {
        const animalTypeA = testType === "test1" ? a.animalType1! : a.animalType2!;
        const animalTypeB = testType === "test1" ? b.animalType1! : b.animalType2!;
        const countA = animalTypeCounts.get(animalTypeA) || 0;
        const countB = animalTypeCounts.get(animalTypeB) || 0;
        return countA - countB;
      });

      // Configure scoring weights based on purpose (for advanced mode)
      const scoringWeights = {
        animalDiversity: 3,
        learningDiversity: 2,
        mbtiCompatibility: 2,
        mbtiIncompatibility: -1,
        sizeBalance: 1,
      };

      if (mode === "advanced" && groupPurpose) {
        switch (groupPurpose) {
          case "discussion":
            // Emphasize animal type diversity for varied perspectives
            scoringWeights.animalDiversity = 5;
            scoringWeights.learningDiversity = 1;
            break;
          case "project":
            // Balance both dimensions for role distribution
            scoringWeights.animalDiversity = 3;
            scoringWeights.learningDiversity = 3;
            break;
          case "cooperative":
            // Emphasize learning style diversity for complementary approaches
            scoringWeights.animalDiversity = 2;
            scoringWeights.learningDiversity = 4;
            break;
          case "competitive":
            // Equal distribution (lower diversity weights, higher balance)
            scoringWeights.animalDiversity = 2;
            scoringWeights.learningDiversity = 2;
            scoringWeights.sizeBalance = 3;
            break;
        }
      }

      // Distribute students to groups
      sortedStudents.forEach((student) => {
        const animalType = testType === "test1" ? student.animalType1! : student.animalType2!;
        const learningStyle = student.learningStyle;
        const mbtiType = student.mbti;

        let bestGroupIndex = 0;
        let bestScore = -Infinity;

        for (let i = 0; i < groups.length; i++) {
          const group = groups[i];
          
          // Skip if group is already at capacity
          if (group.length >= targetGroupSize) continue;

          let diversityScore = 0;

          // Animal type diversity
          const hasAnimalType = group.some((s) => {
            const groupAnimalType = testType === "test1" ? s.animalType1 : s.animalType2;
            return groupAnimalType === animalType;
          });
          if (!hasAnimalType) diversityScore += scoringWeights.animalDiversity;

          // Learning style diversity (advanced mode only)
          if (mode === "advanced" && learningStyle) {
            const hasLearningStyle = group.some((s) => s.learningStyle === learningStyle);
            if (!hasLearningStyle) diversityScore += scoringWeights.learningDiversity;
          }

          // MBTI compatibility (advanced mode only)
          if (mode === "advanced" && mbtiType) {
            const currentMbtiInfo = mbtiTypes.find(m => m.id === mbtiType);
            
            group.forEach(groupMember => {
              if (groupMember.mbti) {
                const groupMemberInfo = mbtiTypes.find(m => m.id === groupMember.mbti);
                
                const isGoodMatch = 
                  (currentMbtiInfo && 'goodWith' in currentMbtiInfo && currentMbtiInfo.goodWith &&
                   (currentMbtiInfo.goodWith as readonly string[]).includes(groupMember.mbti)) ||
                  (groupMemberInfo && 'goodWith' in groupMemberInfo && groupMemberInfo.goodWith &&
                   (groupMemberInfo.goodWith as readonly string[]).includes(mbtiType));
                
                const isBadMatch = 
                  (currentMbtiInfo && 'avoidWith' in currentMbtiInfo && currentMbtiInfo.avoidWith &&
                   (currentMbtiInfo.avoidWith as readonly string[]).includes(groupMember.mbti)) ||
                  (groupMemberInfo && 'avoidWith' in groupMemberInfo && groupMemberInfo.avoidWith &&
                   (groupMemberInfo.avoidWith as readonly string[]).includes(mbtiType));
                
                if (isGoodMatch) diversityScore += scoringWeights.mbtiCompatibility;
                if (isBadMatch) diversityScore += scoringWeights.mbtiIncompatibility;
              }
            });
          }

          // Prefer groups with fewer members (balance group sizes)
          diversityScore += (targetGroupSize - group.length) * scoringWeights.sizeBalance;

          if (diversityScore > bestScore) {
            bestScore = diversityScore;
            bestGroupIndex = i;
          }
        }

        groups[bestGroupIndex].push(student);
      });

      // Rebalance very small groups (below minimum threshold) by redistributing to other groups
      const minAcceptableSize = Math.max(2, Math.ceil(targetGroupSize * 0.5));
      const smallGroupIndices = groups.map((g, i) => ({ group: g, index: i }))
        .filter(({ group }) => group.length < minAcceptableSize && group.length > 0)
        .map(({ index }) => index);

      if (smallGroupIndices.length > 0 && groups.length > smallGroupIndices.length) {
        // Collect students from small groups
        const studentsToRedistribute: typeof students = [];
        for (const index of smallGroupIndices.reverse()) { // reverse to avoid index shifting
          studentsToRedistribute.push(...groups[index]);
          groups.splice(index, 1); // Remove small group
        }

        // Redistribute students to remaining groups without exceeding targetGroupSize
        for (const student of studentsToRedistribute) {
          // Find group with most room that won't exceed targetGroupSize
          let bestGroupIndex = 0;
          let minSize = Infinity;
          
          for (let i = 0; i < groups.length; i++) {
            if (groups[i].length < targetGroupSize && groups[i].length < minSize) {
              minSize = groups[i].length;
              bestGroupIndex = i;
            }
          }
          
          // If all groups are at capacity, add to the smallest group anyway (shouldn't happen with proper validation)
          if (minSize === Infinity) {
            const smallestGroup = groups.reduce((min, g, i) => 
              g.length < groups[min].length ? i : min, 0);
            groups[smallestGroup].push(student);
          } else {
            groups[bestGroupIndex].push(student);
          }
        }
      }

      // Remove any empty groups
      const finalGroups = groups.filter(g => g.length > 0);

      // Group students by class to create separate group numbers per class
      const groupsByClass = new Map<string, typeof students[][]>();
      
      // For each class, organize groups and assign numbers
      for (const group of finalGroups) {
        if (group.length === 0) continue;
        
        // Get the class name from the first student (all students in a group should be from the same class due to filtering)
        const className = group[0].className || "전체";
        
        if (!groupsByClass.has(className)) {
          groupsByClass.set(className, []);
        }
        groupsByClass.get(className)!.push(group);
      }

      // Delete existing groups for this testType and className(s)
      if (options.className) {
        await storage.deleteGroupsByClassAndTestType(options.className, testType);
      } else {
        await storage.deleteAllGroups(testType);
      }

      // Import compatibility calculation
      const { calculateGroupCompatibility } = await import("./groupCompatibility");

      // Assign group numbers and save to database
      for (const [classNameKey, classGroups] of groupsByClass.entries()) {
        for (let groupIndex = 0; groupIndex < classGroups.length; groupIndex++) {
          const group = classGroups[groupIndex];
          const groupNumber = groupIndex + 1;
          const groupName = `${classNameKey} ${groupNumber}조`;
          
          // Calculate compatibility score
          const compatibility = calculateGroupCompatibility(group, testType as "test1" | "test2");
          
          // Update students with group number
          for (const student of group) {
            const updateData = testType === "test1" 
              ? { group1: groupNumber }
              : { group2: groupNumber };
            await storage.updateStudent(student.id, updateData);
          }

          // Save group to database
          await storage.createGroup({
            name: groupName,
            className: classNameKey,
            testType: testType,
            groupNumber: groupNumber,
            compatibilityScore: compatibility.totalScore.toString(),
            memberDetails: compatibility.memberDetails,
          });
        }
      }

      const updatedStudents = await storage.getAllStudents();
      res.json(updatedStudents);
    } catch (error) {
      console.error("Error generating groups:", error);
      res.status(500).json({ error: "Failed to generate groups" });
    }
  });

  // Advanced Group Generation - Using animal type, learning style, and MBTI
  app.post("/api/groups/generate-advanced", async (req, res) => {
    try {
      const students = await storage.getAllStudents();
      const { testType = "test1", targetGroupSize = 4 } = req.body;

      // Filter students who have completed the required tests
      const studentsWithData = students.filter((s) => {
        const hasAnimalType = testType === "test1" ? s.animalType1 : s.animalType2;
        const hasLearningStyle = s.learningStyle;
        return hasAnimalType && hasLearningStyle;
      });

      if (studentsWithData.length === 0) {
        return res.status(400).json({ 
          error: "No students have completed both animal type test and learning style test" 
        });
      }

      // Calculate optimal number of groups
      const numGroups = Math.ceil(studentsWithData.length / targetGroupSize);

      // Initialize empty groups
      const groups: typeof students[] = Array.from({ length: numGroups }, () => []);

      // Count occurrences of each animal type and learning style
      const animalTypeCounts = new Map<string, number>();
      const learningStyleCounts = new Map<string, number>();

      studentsWithData.forEach((s) => {
        const animalType = testType === "test1" ? s.animalType1! : s.animalType2!;
        const learningStyle = s.learningStyle!;

        animalTypeCounts.set(animalType, (animalTypeCounts.get(animalType) || 0) + 1);
        learningStyleCounts.set(learningStyle, (learningStyleCounts.get(learningStyle) || 0) + 1);
      });

      // Sort students by a combination of diversity factors
      const sortedStudents = [...studentsWithData].sort((a, b) => {
        const animalTypeA = testType === "test1" ? a.animalType1! : a.animalType2!;
        const animalTypeB = testType === "test1" ? b.animalType1! : b.animalType2!;
        
        // Prioritize less common types for better distribution
        const animalCountA = animalTypeCounts.get(animalTypeA) || 0;
        const animalCountB = animalTypeCounts.get(animalTypeB) || 0;
        
        return animalCountA - animalCountB;
      });

      // Distribute students to groups with diversity and compatibility optimization
      sortedStudents.forEach((student, index) => {
        const animalType = testType === "test1" ? student.animalType1! : student.animalType2!;
        const learningStyle = student.learningStyle!;
        const mbtiType = student.mbti;

        // Find the group that would benefit most from this student
        let bestGroupIndex = 0;
        let bestScore = -Infinity;

        for (let i = 0; i < groups.length; i++) {
          const group = groups[i];
          
          // Skip if group is already full
          if (group.length >= targetGroupSize) continue;

          // Calculate diversity score for adding this student to this group
          let diversityScore = 0;

          // Check if this animal type is already in the group
          const hasAnimalType = group.some((s) => {
            const groupAnimalType = testType === "test1" ? s.animalType1 : s.animalType2;
            return groupAnimalType === animalType;
          });
          if (!hasAnimalType) diversityScore += 3;

          // Check if this learning style is already in the group
          const hasLearningStyle = group.some((s) => s.learningStyle === learningStyle);
          if (!hasLearningStyle) diversityScore += 2;

          // MBTI compatibility scoring (check both directions, score once per pair)
          if (mbtiType) {
            const currentMbtiInfo = mbtiTypes.find(m => m.id === mbtiType);
            
            group.forEach(groupMember => {
              if (groupMember.mbti) {
                const groupMemberInfo = mbtiTypes.find(m => m.id === groupMember.mbti);
                
                // Check if either direction shows goodWith compatibility
                const isGoodMatch = 
                  (currentMbtiInfo && 'goodWith' in currentMbtiInfo && currentMbtiInfo.goodWith &&
                   (currentMbtiInfo.goodWith as readonly string[]).includes(groupMember.mbti)) ||
                  (groupMemberInfo && 'goodWith' in groupMemberInfo && groupMemberInfo.goodWith &&
                   (groupMemberInfo.goodWith as readonly string[]).includes(mbtiType));
                
                // Check if either direction shows avoidWith incompatibility
                const isBadMatch = 
                  (currentMbtiInfo && 'avoidWith' in currentMbtiInfo && currentMbtiInfo.avoidWith &&
                   (currentMbtiInfo.avoidWith as readonly string[]).includes(groupMember.mbti)) ||
                  (groupMemberInfo && 'avoidWith' in groupMemberInfo && groupMemberInfo.avoidWith &&
                   (groupMemberInfo.avoidWith as readonly string[]).includes(mbtiType));
                
                // Apply bonus/penalty once per pair
                if (isGoodMatch) {
                  diversityScore += 2;
                }
                if (isBadMatch) {
                  diversityScore -= 1;
                }
              }
            });
          }

          // Prefer groups with fewer members (balance group sizes)
          diversityScore += (targetGroupSize - group.length);

          if (diversityScore > bestScore) {
            bestScore = diversityScore;
            bestGroupIndex = i;
          }
        }

        groups[bestGroupIndex].push(student);
      });

      // Assign group numbers to students
      for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
        const group = groups[groupIndex];
        for (const student of group) {
          const updateData = testType === "test1" 
            ? { group1: groupIndex + 1 }
            : { group2: groupIndex + 1 };
          await storage.updateStudent(student.id, updateData);
        }
      }

      const updatedStudents = await storage.getAllStudents();
      res.json(updatedStudents);
    } catch (error) {
      console.error("Error generating advanced groups:", error);
      res.status(500).json({ error: "Failed to generate groups" });
    }
  });

  // Group Activities CRUD
  app.get("/api/activities", async (req, res) => {
    try {
      const activities = await storage.getAllActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  app.get("/api/activities/:id", async (req, res) => {
    try {
      const activity = await storage.getActivity(req.params.id);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      console.error("Error fetching activity:", error);
      res.status(500).json({ error: "Failed to fetch activity" });
    }
  });

  app.get("/api/activities/group/:groupType/:groupNumber", async (req, res) => {
    try {
      const groupType = parseInt(req.params.groupType);
      const groupNumber = parseInt(req.params.groupNumber);
      const activities = await storage.getActivitiesByGroup(groupType, groupNumber);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching group activities:", error);
      res.status(500).json({ error: "Failed to fetch group activities" });
    }
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const validated = insertGroupActivitySchema.parse(req.body);
      const activity = await storage.createActivity(validated);
      res.json(activity);
    } catch (error) {
      console.error("Error creating activity:", error);
      res.status(400).json({ error: "Invalid activity data" });
    }
  });

  app.patch("/api/activities/:id", async (req, res) => {
    try {
      const validated = insertGroupActivitySchema.partial().parse(req.body);
      const activity = await storage.updateActivity(req.params.id, validated);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      console.error("Error updating activity:", error);
      res.status(400).json({ error: "Failed to update activity" });
    }
  });

  app.delete("/api/activities/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteActivity(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting activity:", error);
      res.status(500).json({ error: "Failed to delete activity" });
    }
  });

  // Activity Evaluations CRUD
  app.get("/api/evaluations/activity/:activityId", async (req, res) => {
    try {
      const evaluations = await storage.getEvaluationsByActivity(req.params.activityId);
      res.json(evaluations);
    } catch (error) {
      console.error("Error fetching evaluations:", error);
      res.status(500).json({ error: "Failed to fetch evaluations" });
    }
  });

  app.get("/api/evaluations/student/:studentId", async (req, res) => {
    try {
      const evaluations = await storage.getEvaluationsByStudent(req.params.studentId);
      res.json(evaluations);
    } catch (error) {
      console.error("Error fetching student evaluations:", error);
      res.status(500).json({ error: "Failed to fetch student evaluations" });
    }
  });

  app.post("/api/evaluations", async (req, res) => {
    try {
      const validated = insertActivityEvaluationSchema.parse(req.body);
      const evaluation = await storage.createEvaluation(validated);
      res.json(evaluation);
    } catch (error) {
      console.error("Error creating evaluation:", error);
      res.status(400).json({ error: "Invalid evaluation data" });
    }
  });

  app.patch("/api/evaluations/:id", async (req, res) => {
    try {
      const validated = insertActivityEvaluationSchema.partial().parse(req.body);
      const evaluation = await storage.updateEvaluation(req.params.id, validated);
      if (!evaluation) {
        return res.status(404).json({ error: "Evaluation not found" });
      }
      res.json(evaluation);
    } catch (error) {
      console.error("Error updating evaluation:", error);
      res.status(400).json({ error: "Failed to update evaluation" });
    }
  });

  app.delete("/api/evaluations/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteEvaluation(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Evaluation not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting evaluation:", error);
      res.status(500).json({ error: "Failed to delete evaluation" });
    }
  });

  // Test Results APIs
  app.get("/api/students/:studentId/animal-test1-result", async (req, res) => {
    try {
      const result = await storage.getAnimalTest1ResultByStudent(req.params.studentId);
      if (!result) {
        return res.status(404).json({ error: "Test result not found" });
      }
      res.json(result);
    } catch (error) {
      console.error("Error fetching animal test 1 result:", error);
      res.status(500).json({ error: "Failed to fetch test result" });
    }
  });

  app.get("/api/students/:studentId/animal-test2-result", async (req, res) => {
    try {
      const result = await storage.getAnimalTest2ResultByStudent(req.params.studentId);
      if (!result) {
        return res.status(404).json({ error: "Test result not found" });
      }
      res.json(result);
    } catch (error) {
      console.error("Error fetching animal test 2 result:", error);
      res.status(500).json({ error: "Failed to fetch test result" });
    }
  });

  app.get("/api/students/:studentId/learning-style-result", async (req, res) => {
    try {
      const result = await storage.getLearningStyleResultByStudent(req.params.studentId);
      if (!result) {
        return res.status(404).json({ error: "Test result not found" });
      }
      res.json(result);
    } catch (error) {
      console.error("Error fetching learning style result:", error);
      res.status(500).json({ error: "Failed to fetch test result" });
    }
  });

  app.get("/api/students/:studentId/mbti-result", async (req, res) => {
    try {
      const result = await storage.getMbtiTestResultByStudent(req.params.studentId);
      if (!result) {
        return res.status(404).json({ error: "Test result not found" });
      }
      res.json(result);
    } catch (error) {
      console.error("Error fetching MBTI result:", error);
      res.status(500).json({ error: "Failed to fetch test result" });
    }
  });

  app.post("/api/students/generate-test-data", async (req, res) => {
    try {
      const students = await storage.getAllStudents();
      
      if (students.length === 0) {
        return res.status(400).json({ error: "No students found" });
      }

      const animalTypes1 = ["lion", "dolphin", "owl", "elephant"];
      const animalTypes2Ids = animalTypes2.map(t => t.id);
      const learningStyleIds = ["visual", "auditory", "kinesthetic", "readingWriting"];
      const mbtiTypeIds = mbtiTypes.map(t => t.id);
      const classNames = ["1반", "2반", "3반"];

      const results = {
        studentsUpdated: 0,
        animal1Created: 0,
        animal2Created: 0,
        learningCreated: 0,
        mbtiCreated: 0,
        skipped: 0,
      };

      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        
        const existingAnimal1 = await storage.getAnimalTest1ResultByStudent(student.id);
        const existingAnimal2 = await storage.getAnimalTest2ResultByStudent(student.id);
        const existingLearning = await storage.getLearningStyleResultByStudent(student.id);
        const existingMbti = await storage.getMbtiTestResultByStudent(student.id);

        if (existingAnimal1 && existingAnimal2 && existingLearning && existingMbti) {
          results.skipped++;
          continue;
        }

        const className = classNames[i % classNames.length];
        
        const animalType1 = existingAnimal1 
          ? existingAnimal1.animalType 
          : animalTypes1[Math.floor(Math.random() * animalTypes1.length)];
        
        const animalType2 = existingAnimal2 
          ? existingAnimal2.animalType 
          : animalTypes2Ids[Math.floor(Math.random() * animalTypes2Ids.length)];
        
        const learningStyle = existingLearning 
          ? existingLearning.learningStyle 
          : learningStyleIds[Math.floor(Math.random() * learningStyleIds.length)];
        
        const mbtiType = existingMbti 
          ? existingMbti.mbtiType 
          : mbtiTypeIds[Math.floor(Math.random() * mbtiTypeIds.length)];

        await storage.updateStudent(student.id, {
          className,
          animalType1,
          animalType2,
          learningStyle,
          mbti: mbtiType,
        });
        results.studentsUpdated++;

        if (!existingAnimal1) {
          const animalTest1Answers = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4));
          await storage.createAnimalTest1Result({
            studentId: student.id,
            animalType: animalType1,
            answers: animalTest1Answers,
          });
          results.animal1Created++;
        }

        if (!existingAnimal2) {
          const animalTest2Answers = Array.from({ length: 54 }, () => Math.floor(Math.random() * 5) + 1);
          await storage.createAnimalTest2Result({
            studentId: student.id,
            animalType: animalType2,
            answers: animalTest2Answers,
          });
          results.animal2Created++;
        }

        if (!existingLearning) {
          const learningAnswers = Array.from({ length: 20 }, () => Math.floor(Math.random() * 4));
          const learningScores = {
            visual: Math.floor(Math.random() * 20),
            auditory: Math.floor(Math.random() * 20),
            kinesthetic: Math.floor(Math.random() * 20),
            readingWriting: Math.floor(Math.random() * 20),
          };
          await storage.createLearningStyleResult({
            studentId: student.id,
            learningStyle,
            answers: learningAnswers,
            scores: learningScores,
          });
          results.learningCreated++;
        }

        if (!existingMbti) {
          const mbtiAnswers = Array.from({ length: 20 }, () => Math.floor(Math.random() * 2));
          const mbtiScores = {
            E: Math.floor(Math.random() * 5),
            I: Math.floor(Math.random() * 5),
            S: Math.floor(Math.random() * 5),
            N: Math.floor(Math.random() * 5),
            T: Math.floor(Math.random() * 5),
            F: Math.floor(Math.random() * 5),
            J: Math.floor(Math.random() * 5),
            P: Math.floor(Math.random() * 5),
          };
          await storage.createMbtiTestResult({
            studentId: student.id,
            mbtiType,
            answers: mbtiAnswers,
            scores: mbtiScores,
          });
          results.mbtiCreated++;
        }
      }

      res.json({
        message: "테스트 데이터 생성 완료",
        results,
      });
    } catch (error) {
      console.error("Error generating test data:", error);
      res.status(500).json({ error: "Failed to generate test data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
