import {
  type Student,
  type InsertStudent,
  type AnimalTest1Result,
  type InsertAnimalTest1Result,
  type AnimalTest2Result,
  type InsertAnimalTest2Result,
  type LearningStyleResult,
  type InsertLearningStyleResult,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Students
  getAllStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByTestLink(linkId: string, testType: "test1" | "test2" | "learning"): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, data: Partial<Student>): Promise<Student | undefined>;
  deleteStudent(id: string): Promise<boolean>;

  // Animal Test 1 Results
  createAnimalTest1Result(result: InsertAnimalTest1Result): Promise<AnimalTest1Result>;
  getAnimalTest1ResultByStudent(studentId: string): Promise<AnimalTest1Result | undefined>;

  // Animal Test 2 Results
  createAnimalTest2Result(result: InsertAnimalTest2Result): Promise<AnimalTest2Result>;
  getAnimalTest2ResultByStudent(studentId: string): Promise<AnimalTest2Result | undefined>;

  // Learning Style Results
  createLearningStyleResult(result: InsertLearningStyleResult): Promise<LearningStyleResult>;
  getLearningStyleResultByStudent(studentId: string): Promise<LearningStyleResult | undefined>;
}

export class MemStorage implements IStorage {
  private students: Map<string, Student>;
  private animalTest1Results: Map<string, AnimalTest1Result>;
  private animalTest2Results: Map<string, AnimalTest2Result>;
  private learningStyleResults: Map<string, LearningStyleResult>;

  constructor() {
    this.students = new Map();
    this.animalTest1Results = new Map();
    this.animalTest2Results = new Map();
    this.learningStyleResults = new Map();
  }

  // Students
  async getAllStudents(): Promise<Student[]> {
    return Array.from(this.students.values());
  }

  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentByTestLink(linkId: string, testType: "test1" | "test2" | "learning"): Promise<Student | undefined> {
    const students = Array.from(this.students.values());
    return students.find((student) => {
      if (testType === "test1") return student.testLink1 === linkId;
      if (testType === "test2") return student.testLink2 === linkId;
      if (testType === "learning") return student.learningTestLink === linkId;
      return false;
    });
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const testLink1 = randomUUID();
    const testLink2 = randomUUID();
    const learningTestLink = randomUUID();

    const student: Student = {
      ...insertStudent,
      id,
      testLink1,
      testLink2,
      learningTestLink,
      animalType1: null,
      animalType2: null,
      learningStyle: null,
      group1: null,
      group2: null,
    };

    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, data: Partial<Student>): Promise<Student | undefined> {
    const student = this.students.get(id);
    if (!student) return undefined;

    const updated = { ...student, ...data };
    this.students.set(id, updated);
    return updated;
  }

  async deleteStudent(id: string): Promise<boolean> {
    return this.students.delete(id);
  }

  // Animal Test 1 Results
  async createAnimalTest1Result(insertResult: InsertAnimalTest1Result): Promise<AnimalTest1Result> {
    const id = randomUUID();
    const result: AnimalTest1Result = {
      ...insertResult,
      id,
      completedAt: new Date().toISOString(),
    };

    this.animalTest1Results.set(id, result);

    // Update student's animal type
    const student = await this.getStudent(insertResult.studentId);
    if (student) {
      await this.updateStudent(student.id, { animalType1: insertResult.animalType });
    }

    return result;
  }

  async getAnimalTest1ResultByStudent(studentId: string): Promise<AnimalTest1Result | undefined> {
    const results = Array.from(this.animalTest1Results.values());
    return results.find((r) => r.studentId === studentId);
  }

  // Animal Test 2 Results
  async createAnimalTest2Result(insertResult: InsertAnimalTest2Result): Promise<AnimalTest2Result> {
    const id = randomUUID();
    const result: AnimalTest2Result = {
      ...insertResult,
      id,
      completedAt: new Date().toISOString(),
    };

    this.animalTest2Results.set(id, result);

    // Update student's animal type
    const student = await this.getStudent(insertResult.studentId);
    if (student) {
      await this.updateStudent(student.id, { animalType2: insertResult.animalType });
    }

    return result;
  }

  async getAnimalTest2ResultByStudent(studentId: string): Promise<AnimalTest2Result | undefined> {
    const results = Array.from(this.animalTest2Results.values());
    return results.find((r) => r.studentId === studentId);
  }

  // Learning Style Results
  async createLearningStyleResult(insertResult: InsertLearningStyleResult): Promise<LearningStyleResult> {
    const id = randomUUID();
    const result: LearningStyleResult = {
      ...insertResult,
      id,
      completedAt: new Date().toISOString(),
    };

    this.learningStyleResults.set(id, result);

    // Update student's learning style
    const student = await this.getStudent(insertResult.studentId);
    if (student) {
      await this.updateStudent(student.id, { learningStyle: insertResult.learningStyle });
    }

    return result;
  }

  async getLearningStyleResultByStudent(studentId: string): Promise<LearningStyleResult | undefined> {
    const results = Array.from(this.learningStyleResults.values());
    return results.find((r) => r.studentId === studentId);
  }
}

export const storage = new MemStorage();
