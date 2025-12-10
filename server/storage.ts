import {
  type Student,
  type InsertStudent,
  type AnimalTest1Result,
  type InsertAnimalTest1Result,
  type AnimalTest2Result,
  type InsertAnimalTest2Result,
  type LearningStyleResult,
  type InsertLearningStyleResult,
  type MbtiTestResult,
  type InsertMbtiTestResult,
  type Group,
  type InsertGroup,
  type GroupActivity,
  type InsertGroupActivity,
  type ActivityEvaluation,
  type InsertActivityEvaluation,
  type CalendarTask,
  type InsertCalendarTask,
  type GoogleToken,
  type InsertGoogleToken,
  type User,
  type InsertUser,
  type UserSettings,
  type InsertUserSettings,
  type AcademicEvent,
  type InsertAcademicEvent,
  type Subject,
  type InsertSubject,
  type Timetable,
  type InsertTimetable,
  type StudyTodo,
  type InsertStudyTodo,
  type StudyRecord,
  type InsertStudyRecord,
  type UserTestResult,
  type InsertUserTestResult,
  type WeeklyContent,
  type InsertWeeklyContent,
  type DailyPlan,
  type InsertDailyPlan,
  type TimeBlock,
  type InsertTimeBlock,
  type Reflection,
  type InsertReflection,
  type ReviewSchedule,
  type InsertReviewSchedule,
  type MonthlyPlan,
  type InsertMonthlyPlan,
  type StrategyProgress,
  type InsertStrategyProgress,
  type MetacognitionCheck,
  type InsertMetacognitionCheck,
  type MetacognitionQuestion,
  students,
  animalTest1Results,
  animalTest2Results,
  learningStyleResults,
  mbtiTestResults,
  groups,
  groupActivities,
  activityEvaluations,
  calendarTasks,
  googleTokens,
  users,
  userSettings,
  academicEvents,
  subjects,
  timetable,
  studyTodos,
  studyRecords,
  userTestResults,
  weeklyContents,
  dailyPlans,
  timeBlocks,
  reflections,
  reviewSchedules,
  monthlyPlans,
  strategyProgress,
  metacognitionChecks,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, or, gte, lte, lt, inArray } from "drizzle-orm";

export type BulkCreateResult = {
  inserted: Student[];
  duplicates: { row: number; studentNumber: string; reason: string }[];
  errors: { row: number; data: any; reason: string }[];
};

// Type for nullable/optional student fields that need normalization
type NullableStudentFields = Pick<
  Student,
  | "className"
  | "animalType1"
  | "animalType2"
  | "learningStyle"
  | "mbti"
  | "animalType1Notes"
  | "animalType2Notes"
  | "learningStyleNotes"
  | "mbtiNotes"
>;

// Helper function to normalize student data, coercing undefined and empty strings to null
// Only normalizes nullable/optional fields that are actually present in the input data
function normalizeStudentData(data: Partial<InsertStudent> | Partial<Student>): Partial<NullableStudentFields> {
  const toNull = (value: string | null | undefined): string | null => {
    if (value === undefined || value === null || value === "") return null;
    return value;
  };

  const result: Partial<NullableStudentFields> = {};
  
  // Only normalize fields that are explicitly provided
  if ('className' in data) result.className = toNull(data.className);
  if ('animalType1' in data) result.animalType1 = toNull(data.animalType1);
  if ('animalType2' in data) result.animalType2 = toNull(data.animalType2);
  if ('learningStyle' in data) result.learningStyle = toNull(data.learningStyle);
  if ('mbti' in data) result.mbti = toNull(data.mbti);
  if ('animalType1Notes' in data) result.animalType1Notes = toNull(data.animalType1Notes);
  if ('animalType2Notes' in data) result.animalType2Notes = toNull(data.animalType2Notes);
  if ('learningStyleNotes' in data) result.learningStyleNotes = toNull(data.learningStyleNotes);
  if ('mbtiNotes' in data) result.mbtiNotes = toNull(data.mbtiNotes);
  
  return result;
}

export interface IStorage {
  // Students
  getAllStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByTestLink(linkId: string, testType: "test1" | "test2" | "learning" | "mbti"): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  bulkCreateStudents(students: InsertStudent[]): Promise<BulkCreateResult>;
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

  // MBTI Test Results
  createMbtiTestResult(result: InsertMbtiTestResult): Promise<MbtiTestResult>;
  getMbtiTestResultByStudent(studentId: string): Promise<MbtiTestResult | undefined>;

  // Groups
  getAllGroups(): Promise<Group[]>;
  getGroupsByClass(className: string, testType: string): Promise<Group[]>;
  createGroup(group: InsertGroup): Promise<Group>;
  deleteGroupsByClassAndTestType(className: string, testType: string): Promise<void>;
  deleteAllGroups(testType: string): Promise<void>;

  // Group Activities
  getAllActivities(): Promise<GroupActivity[]>;
  getActivity(id: string): Promise<GroupActivity | undefined>;
  getActivitiesByGroup(groupType: number, groupNumber: number): Promise<GroupActivity[]>;
  createActivity(activity: InsertGroupActivity): Promise<GroupActivity>;
  updateActivity(id: string, data: Partial<GroupActivity>): Promise<GroupActivity | undefined>;
  deleteActivity(id: string): Promise<boolean>;

  // Activity Evaluations
  getEvaluationsByActivity(activityId: string): Promise<ActivityEvaluation[]>;
  getEvaluationsByStudent(studentId: string): Promise<ActivityEvaluation[]>;
  createEvaluation(evaluation: InsertActivityEvaluation): Promise<ActivityEvaluation>;
  updateEvaluation(id: string, data: Partial<ActivityEvaluation>): Promise<ActivityEvaluation | undefined>;
  deleteEvaluation(id: string): Promise<boolean>;

  // Calendar Tasks
  getCalendarTasksByUser(userId: string): Promise<CalendarTask[]>;
  getCalendarTasksByUserAndDate(userId: string, date: string): Promise<CalendarTask[]>;
  getCalendarTasksByUserAndMonth(userId: string, yearMonth: string): Promise<CalendarTask[]>;
  getCalendarTasksByUserAndGroup(userId: string, groupId: string | null): Promise<CalendarTask[]>;
  getCalendarTasksByUserAndMonthWithGroup(userId: string, yearMonth: string, groupId: string | null): Promise<CalendarTask[]>;
  createCalendarTask(task: InsertCalendarTask): Promise<CalendarTask>;
  getCalendarTaskByGoogleEventId(googleEventId: string): Promise<CalendarTask | undefined>;
  updateCalendarTask(id: string, data: Partial<CalendarTask>): Promise<CalendarTask | undefined>;
  updateCalendarTaskGoogleEventId(id: string, googleEventId: string): Promise<void>;
  updateCalendarTaskDday(id: string, isDday: number): Promise<CalendarTask | undefined>;
  getDdayTasksByUser(userId: string): Promise<CalendarTask[]>;
  deleteCalendarTask(id: string): Promise<boolean>;
  
  // Google Tokens
  getGoogleToken(): Promise<GoogleToken | undefined>;
  saveGoogleToken(token: InsertGoogleToken): Promise<GoogleToken>;
  updateGoogleToken(data: Partial<GoogleToken>): Promise<GoogleToken | undefined>;
  deleteGoogleToken(): Promise<boolean>;

  // Users
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserLastLogin(id: string): Promise<User | undefined>;

  // User Settings
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(data: InsertUserSettings): Promise<UserSettings>;

  // Academic Events
  getAcademicEventsByUser(userId: string): Promise<AcademicEvent[]>;
  getAcademicEventsByUserAndGroup(userId: string, groupId: string | null): Promise<AcademicEvent[]>;
  getAcademicEventsByGroup(groupId: string): Promise<AcademicEvent[]>;
  createAcademicEvent(event: InsertAcademicEvent): Promise<AcademicEvent>;
  updateAcademicEvent(id: string, data: Partial<AcademicEvent>): Promise<AcademicEvent | undefined>;
  deleteAcademicEvent(id: string): Promise<boolean>;

  // Subjects
  getSubjectsByUser(userId: string): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, data: Partial<Subject>): Promise<Subject | undefined>;
  deleteSubject(id: string): Promise<boolean>;
  deleteAllSubjects(userId: string): Promise<number>;
  deleteSubjectsBatch(ids: string[]): Promise<number>;

  // Timetable
  getTimetableByUser(userId: string): Promise<Timetable[]>;
  createTimetableEntry(entry: InsertTimetable): Promise<Timetable>;
  updateTimetableEntry(id: string, data: Partial<Timetable>): Promise<Timetable | undefined>;
  deleteTimetableEntry(id: string): Promise<boolean>;

  // Study Todos
  getTodosByUser(userId: string): Promise<StudyTodo[]>;
  createTodo(todo: InsertStudyTodo): Promise<StudyTodo>;
  updateTodo(id: string, data: Partial<StudyTodo>): Promise<StudyTodo | undefined>;
  deleteTodo(id: string): Promise<boolean>;
  deleteTodosBatch(ids: string[]): Promise<number>;

  // Study Records
  getRecordsByUser(userId: string): Promise<StudyRecord[]>;
  getRecordsByUserAndDate(userId: string, date: string): Promise<StudyRecord[]>;
  createRecord(record: InsertStudyRecord): Promise<StudyRecord>;
  deleteRecord(id: string): Promise<boolean>;
  deleteRecordsBatch(ids: string[]): Promise<number>;

  // User Test Results
  getUserTestResult(userId: string): Promise<UserTestResult | undefined>;
  upsertUserTestResult(data: InsertUserTestResult): Promise<UserTestResult>;
  deleteUserTestResult(userId: string): Promise<boolean>;

  // Weekly Contents
  getWeeklyContentsBySubject(subjectId: string): Promise<WeeklyContent[]>;
  getWeeklyContentsBySubjects(subjectIds: string[]): Promise<WeeklyContent[]>;
  getWeeklyContentById(id: string): Promise<WeeklyContent | undefined>;
  createWeeklyContent(content: InsertWeeklyContent): Promise<WeeklyContent>;
  updateWeeklyContent(id: string, data: Partial<WeeklyContent>): Promise<WeeklyContent | undefined>;
  deleteWeeklyContent(id: string): Promise<boolean>;

  // Daily Plans
  getDailyPlansByUser(userId: string): Promise<DailyPlan[]>;
  getDailyPlanByUserAndDate(userId: string, date: string): Promise<DailyPlan | undefined>;
  createDailyPlan(plan: InsertDailyPlan): Promise<DailyPlan>;
  updateDailyPlan(id: string, data: Partial<DailyPlan>): Promise<DailyPlan | undefined>;
  deleteDailyPlan(id: string): Promise<boolean>;

  // Time Blocks
  getTimeBlocksByUser(userId: string): Promise<TimeBlock[]>;
  getTimeBlocksByUserAndDate(userId: string, date: string): Promise<TimeBlock[]>;
  getTimeBlocksByUserAndDateRange(userId: string, startDate: string, endDate: string): Promise<TimeBlock[]>;
  getTimeBlockById(id: string): Promise<TimeBlock | undefined>;
  createTimeBlock(block: InsertTimeBlock): Promise<TimeBlock>;
  updateTimeBlock(id: string, data: Partial<TimeBlock>): Promise<TimeBlock | undefined>;
  deleteTimeBlock(id: string): Promise<boolean>;

  // Reflections
  getReflectionsByUser(userId: string): Promise<Reflection[]>;
  getReflectionByUserAndDate(userId: string, date: string, type: string): Promise<Reflection | undefined>;
  createReflection(reflection: InsertReflection): Promise<Reflection>;
  updateReflection(id: string, data: Partial<Reflection>): Promise<Reflection | undefined>;
  deleteReflection(id: string): Promise<boolean>;

  // Review Schedules
  getReviewSchedulesByUser(userId: string): Promise<ReviewSchedule[]>;
  getReviewSchedulesByDate(userId: string, date: string): Promise<ReviewSchedule[]>;
  createReviewSchedule(schedule: InsertReviewSchedule): Promise<ReviewSchedule>;
  createBulkReviewSchedules(schedules: InsertReviewSchedule[]): Promise<ReviewSchedule[]>;
  updateReviewSchedule(id: string, data: Partial<ReviewSchedule>): Promise<ReviewSchedule | undefined>;
  deleteReviewSchedule(id: string): Promise<boolean>;

  // Monthly Plans
  getMonthlyPlansByUser(userId: string): Promise<MonthlyPlan[]>;
  getMonthlyPlanByUserAndMonth(userId: string, yearMonth: string): Promise<MonthlyPlan | undefined>;
  createMonthlyPlan(plan: InsertMonthlyPlan): Promise<MonthlyPlan>;
  updateMonthlyPlan(id: string, data: Partial<MonthlyPlan>): Promise<MonthlyPlan | undefined>;
  deleteMonthlyPlan(id: string): Promise<boolean>;
  deleteMonthlyPlansByUser(userId: string): Promise<boolean>;

  // Strategy Progress
  getStrategyProgressByUser(userId: string): Promise<StrategyProgress | undefined>;
  createStrategyProgress(progress: InsertStrategyProgress): Promise<StrategyProgress>;
  updateStrategyProgress(userId: string, data: Partial<StrategyProgress>): Promise<StrategyProgress | undefined>;

  // Metacognition Checks
  getMetacognitionChecksByUser(userId: string): Promise<MetacognitionCheck[]>;
  getMetacognitionChecksBySubject(userId: string, subjectId: string): Promise<MetacognitionCheck[]>;
  getMetacognitionCheckById(id: string): Promise<MetacognitionCheck | undefined>;
  createMetacognitionCheck(check: InsertMetacognitionCheck): Promise<MetacognitionCheck>;
  updateMetacognitionCheck(id: string, data: Partial<MetacognitionCheck>): Promise<MetacognitionCheck | undefined>;
  deleteMetacognitionCheck(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private students: Map<string, Student>;
  private animalTest1Results: Map<string, AnimalTest1Result>;
  private animalTest2Results: Map<string, AnimalTest2Result>;
  private learningStyleResults: Map<string, LearningStyleResult>;
  private mbtiTestResults: Map<string, MbtiTestResult>;
  private groups: Map<string, Group>;
  private groupActivities: Map<string, GroupActivity>;
  private activityEvaluations: Map<string, ActivityEvaluation>;
  private calendarTasks: Map<string, CalendarTask>;
  private googleToken: GoogleToken | undefined;
  private users: Map<string, User>;
  private userTestResults: Map<string, UserTestResult>;
  private weeklyContents: Map<string, WeeklyContent>;

  constructor() {
    this.students = new Map();
    this.animalTest1Results = new Map();
    this.animalTest2Results = new Map();
    this.learningStyleResults = new Map();
    this.mbtiTestResults = new Map();
    this.groups = new Map();
    this.groupActivities = new Map();
    this.activityEvaluations = new Map();
    this.calendarTasks = new Map();
    this.googleToken = undefined;
    this.users = new Map();
    this.userTestResults = new Map();
    this.weeklyContents = new Map();
  }

  // Students
  async getAllStudents(): Promise<Student[]> {
    return Array.from(this.students.values());
  }

  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentByTestLink(linkId: string, testType: "test1" | "test2" | "learning" | "mbti"): Promise<Student | undefined> {
    const students = Array.from(this.students.values());
    return students.find((student) => {
      if (testType === "test1") return student.testLink1 === linkId;
      if (testType === "test2") return student.testLink2 === linkId;
      if (testType === "learning") return student.learningTestLink === linkId;
      if (testType === "mbti") return student.mbtiTestLink === linkId;
      return false;
    });
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const testLink1 = randomUUID();
    const testLink2 = randomUUID();
    const learningTestLink = randomUUID();
    const mbtiTestLink = randomUUID();

    const normalized = normalizeStudentData(insertStudent);
    
    const student: Student = {
      id,
      name: insertStudent.name,
      studentNumber: insertStudent.studentNumber,
      testLink1,
      testLink2,
      learningTestLink,
      mbtiTestLink,
      group1: null,
      group2: null,
      // Spread normalized nullable fields with null defaults
      className: normalized.className ?? null,
      animalType1: normalized.animalType1 ?? null,
      animalType2: normalized.animalType2 ?? null,
      learningStyle: normalized.learningStyle ?? null,
      mbti: normalized.mbti ?? null,
      animalType1Notes: normalized.animalType1Notes ?? null,
      animalType2Notes: normalized.animalType2Notes ?? null,
      learningStyleNotes: normalized.learningStyleNotes ?? null,
      mbtiNotes: normalized.mbtiNotes ?? null,
    };

    this.students.set(id, student);
    return student;
  }

  async bulkCreateStudents(insertStudents: InsertStudent[]): Promise<BulkCreateResult> {
    const inserted: Student[] = [];
    const duplicates: { row: number; studentNumber: string; reason: string }[] = [];
    const errors: { row: number; data: any; reason: string }[] = [];

    const existingStudents = Array.from(this.students.values());
    const seenStudentNumbers = new Set<string>(existingStudents.map(s => s.studentNumber));

    for (let i = 0; i < insertStudents.length; i++) {
      const insertStudent = insertStudents[i];
      
      // Check for duplicate student number (existing or within current batch)
      if (seenStudentNumbers.has(insertStudent.studentNumber)) {
        duplicates.push({
          row: i + 1,
          studentNumber: insertStudent.studentNumber,
          reason: "이미 존재하는 학번입니다",
        });
        continue;
      }

      try {
        const student = await this.createStudent(insertStudent);
        inserted.push(student);
        seenStudentNumbers.add(insertStudent.studentNumber);
      } catch (error) {
        errors.push({
          row: i + 1,
          data: insertStudent,
          reason: error instanceof Error ? error.message : "알 수 없는 오류",
        });
      }
    }

    return { inserted, duplicates, errors };
  }

  async updateStudent(id: string, data: Partial<Student>): Promise<Student | undefined> {
    const student = this.students.get(id);
    if (!student) return undefined;

    const normalized = normalizeStudentData(data);
    const updated = { ...student, ...data, ...normalized };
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
      strategyScores: insertResult.strategyScores ?? null,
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

  // MBTI Test Results
  async createMbtiTestResult(insertResult: InsertMbtiTestResult): Promise<MbtiTestResult> {
    const id = randomUUID();
    const result: MbtiTestResult = {
      ...insertResult,
      id,
      completedAt: new Date().toISOString(),
    };

    this.mbtiTestResults.set(id, result);

    // Update student's MBTI type
    const student = await this.getStudent(insertResult.studentId);
    if (student) {
      await this.updateStudent(student.id, { mbti: insertResult.mbtiType });
    }

    return result;
  }

  async getMbtiTestResultByStudent(studentId: string): Promise<MbtiTestResult | undefined> {
    const results = Array.from(this.mbtiTestResults.values());
    return results.find((r) => r.studentId === studentId);
  }

  // Groups
  async getAllGroups(): Promise<Group[]> {
    return Array.from(this.groups.values());
  }

  async getGroupsByClass(className: string, testType: string): Promise<Group[]> {
    const allGroups = Array.from(this.groups.values());
    return allGroups.filter((g) => g.className === className && g.testType === testType);
  }

  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const id = randomUUID();
    const group: Group = {
      ...insertGroup,
      id,
      compatibilityScore: insertGroup.compatibilityScore ?? null,
      memberDetails: insertGroup.memberDetails ?? null,
      createdAt: new Date().toISOString(),
    };

    this.groups.set(id, group);
    return group;
  }

  async deleteGroupsByClassAndTestType(className: string, testType: string): Promise<void> {
    const allGroups = Array.from(this.groups.entries());
    for (const [id, group] of allGroups) {
      if (group.className === className && group.testType === testType) {
        this.groups.delete(id);
      }
    }
  }

  async deleteAllGroups(testType: string): Promise<void> {
    const allGroups = Array.from(this.groups.entries());
    for (const [id, group] of allGroups) {
      if (group.testType === testType) {
        this.groups.delete(id);
      }
    }
  }

  // Group Activities
  async getAllActivities(): Promise<GroupActivity[]> {
    return Array.from(this.groupActivities.values());
  }

  async getActivity(id: string): Promise<GroupActivity | undefined> {
    return this.groupActivities.get(id);
  }

  async getActivitiesByGroup(groupType: number, groupNumber: number): Promise<GroupActivity[]> {
    const activities = Array.from(this.groupActivities.values());
    return activities.filter((a) => a.groupType === groupType && a.groupNumber === groupNumber);
  }

  async createActivity(insertActivity: InsertGroupActivity): Promise<GroupActivity> {
    const id = randomUUID();
    const activity: GroupActivity = {
      ...insertActivity,
      description: insertActivity.description ?? null,
      id,
      createdAt: new Date().toISOString(),
    };

    this.groupActivities.set(id, activity);
    return activity;
  }

  async updateActivity(id: string, data: Partial<GroupActivity>): Promise<GroupActivity | undefined> {
    const activity = this.groupActivities.get(id);
    if (!activity) return undefined;

    const updated = { ...activity, ...data };
    this.groupActivities.set(id, updated);
    return updated;
  }

  async deleteActivity(id: string): Promise<boolean> {
    return this.groupActivities.delete(id);
  }

  // Activity Evaluations
  async getEvaluationsByActivity(activityId: string): Promise<ActivityEvaluation[]> {
    const evaluations = Array.from(this.activityEvaluations.values());
    return evaluations.filter((e) => e.activityId === activityId);
  }

  async getEvaluationsByStudent(studentId: string): Promise<ActivityEvaluation[]> {
    const evaluations = Array.from(this.activityEvaluations.values());
    return evaluations.filter((e) => e.studentId === studentId);
  }

  async createEvaluation(insertEvaluation: InsertActivityEvaluation): Promise<ActivityEvaluation> {
    const id = randomUUID();
    const evaluation: ActivityEvaluation = {
      ...insertEvaluation,
      score: insertEvaluation.score ?? null,
      comment: insertEvaluation.comment ?? null,
      id,
      evaluatedAt: new Date().toISOString(),
    };

    this.activityEvaluations.set(id, evaluation);
    return evaluation;
  }

  async updateEvaluation(id: string, data: Partial<ActivityEvaluation>): Promise<ActivityEvaluation | undefined> {
    const evaluation = this.activityEvaluations.get(id);
    if (!evaluation) return undefined;

    const updated = { ...evaluation, ...data };
    this.activityEvaluations.set(id, updated);
    return updated;
  }

  async deleteEvaluation(id: string): Promise<boolean> {
    return this.activityEvaluations.delete(id);
  }

  // Calendar Tasks
  async getCalendarTasksByUser(userId: string): Promise<CalendarTask[]> {
    const tasks = Array.from(this.calendarTasks.values());
    return tasks.filter((t) => t.userId === userId);
  }

  async getCalendarTasksByUserAndDate(userId: string, date: string): Promise<CalendarTask[]> {
    const tasks = Array.from(this.calendarTasks.values());
    return tasks.filter((t) => t.userId === userId && t.dueDate === date);
  }

  async getCalendarTasksByUserAndMonth(userId: string, yearMonth: string): Promise<CalendarTask[]> {
    // Calculate month range - build strings directly to avoid timezone issues
    const startDateStr = `${yearMonth}-01`;
    const [year, month] = yearMonth.split('-').map(Number);
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const endDateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
    
    const tasks = Array.from(this.calendarTasks.values());
    return tasks.filter((t) => t.userId === userId && t.dueDate >= startDateStr && t.dueDate < endDateStr);
  }

  async getCalendarTasksByUserAndGroup(userId: string, groupId: string | null): Promise<CalendarTask[]> {
    const tasks = Array.from(this.calendarTasks.values());
    if (!groupId) {
      return tasks.filter((t) => t.userId === userId);
    }
    return tasks.filter((t) => 
      t.userId === userId || (t.scope === "shared" && t.groupId === groupId)
    );
  }

  async getCalendarTasksByUserAndMonthWithGroup(userId: string, yearMonth: string, groupId: string | null): Promise<CalendarTask[]> {
    const startDateStr = `${yearMonth}-01`;
    const [year, month] = yearMonth.split('-').map(Number);
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const endDateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
    
    const tasks = Array.from(this.calendarTasks.values());
    const inRange = tasks.filter((t) => t.dueDate >= startDateStr && t.dueDate < endDateStr);
    
    if (!groupId) {
      return inRange.filter((t) => t.userId === userId);
    }
    return inRange.filter((t) => 
      t.userId === userId || (t.scope === "shared" && t.groupId === groupId)
    );
  }

  async createCalendarTask(insertTask: InsertCalendarTask): Promise<CalendarTask> {
    const id = randomUUID();
    const task: CalendarTask = {
      ...insertTask,
      userId: insertTask.userId ?? null,
      description: insertTask.description ?? null,
      startTime: insertTask.startTime ?? null,
      endTime: insertTask.endTime ?? null,
      category: insertTask.category ?? null,
      color: insertTask.color ?? null,
      isAllDay: insertTask.isAllDay ?? null,
      isRecurring: insertTask.isRecurring ?? null,
      recurringRule: insertTask.recurringRule ?? null,
      recurringEndDate: insertTask.recurringEndDate ?? null,
      isDday: insertTask.isDday ?? null,
      scope: insertTask.scope ?? "personal",
      groupId: insertTask.groupId ?? null,
      id,
      createdAt: new Date().toISOString(),
      source: "manual",
      googleEventId: null,
    };

    this.calendarTasks.set(id, task);
    return task;
  }

  async getCalendarTaskByGoogleEventId(googleEventId: string): Promise<CalendarTask | undefined> {
    const tasks = Array.from(this.calendarTasks.values());
    return tasks.find((t) => t.googleEventId === googleEventId);
  }

  async updateCalendarTask(id: string, data: Partial<CalendarTask>): Promise<CalendarTask | undefined> {
    const task = this.calendarTasks.get(id);
    if (!task) return undefined;

    const updated = { ...task, ...data };
    this.calendarTasks.set(id, updated);
    return updated;
  }

  async updateCalendarTaskGoogleEventId(id: string, googleEventId: string): Promise<void> {
    const task = this.calendarTasks.get(id);
    if (task) {
      task.googleEventId = googleEventId;
      this.calendarTasks.set(id, task);
    }
  }

  async updateCalendarTaskDday(id: string, isDday: number): Promise<CalendarTask | undefined> {
    const task = this.calendarTasks.get(id);
    if (!task) return undefined;
    const updated = { ...task, isDday };
    this.calendarTasks.set(id, updated);
    return updated;
  }

  async getDdayTasksByUser(userId: string): Promise<CalendarTask[]> {
    const tasks = Array.from(this.calendarTasks.values());
    return tasks.filter(t => t.userId === userId && (t.isDday ?? 0) >= 1);
  }

  async deleteCalendarTask(id: string): Promise<boolean> {
    return this.calendarTasks.delete(id);
  }

  // Google Tokens
  async getGoogleToken(): Promise<GoogleToken | undefined> {
    return this.googleToken;
  }

  async saveGoogleToken(insertToken: InsertGoogleToken): Promise<GoogleToken> {
    const id = randomUUID();
    const token: GoogleToken = {
      ...insertToken,
      refreshToken: insertToken.refreshToken ?? null,
      id,
      updatedAt: new Date().toISOString(),
    };
    
    this.googleToken = token;
    return token;
  }

  async updateGoogleToken(data: Partial<GoogleToken>): Promise<GoogleToken | undefined> {
    if (!this.googleToken) return undefined;
    
    const updated: GoogleToken = {
      ...this.googleToken,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    this.googleToken = updated;
    return updated;
  }

  async deleteGoogleToken(): Promise<boolean> {
    this.googleToken = undefined;
    return true;
  }

  // Users
  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const allUsers = Array.from(this.users.values());
    return allUsers.find(user => user.googleId === googleId);
  }

  async getUserById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const user: User = {
      ...insertUser,
      id,
      createdAt: now,
      lastLoginAt: now,
      picture: insertUser.picture ?? null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserLastLogin(id: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      lastLoginAt: new Date().toISOString(),
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // User Settings (stub implementations)
  async getUserSettings(userId: string): Promise<UserSettings | undefined> { return undefined; }
  async upsertUserSettings(data: InsertUserSettings): Promise<UserSettings> {
    const id = randomUUID();
    const now = new Date().toISOString();
    return { ...data, id, updatedAt: now, schoolLevel: data.schoolLevel ?? "high", grade: data.grade ?? 1, semester: data.semester ?? "2025-1", academicYear: data.academicYear ?? "2025", semesterStart: data.semesterStart ?? null, semesterEnd: data.semesterEnd ?? null };
  }

  // Academic Events (stub implementations)
  async getAcademicEventsByUser(userId: string): Promise<AcademicEvent[]> { return []; }
  async getAcademicEventsByUserAndGroup(userId: string, groupId: string | null): Promise<AcademicEvent[]> { return []; }
  async getAcademicEventsByGroup(groupId: string): Promise<AcademicEvent[]> { return []; }
  async createAcademicEvent(event: InsertAcademicEvent): Promise<AcademicEvent> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    return { ...event, id, createdAt, endDate: event.endDate ?? null, description: event.description ?? null, scope: event.scope ?? "personal", groupId: event.groupId ?? null };
  }
  async updateAcademicEvent(id: string, data: Partial<AcademicEvent>): Promise<AcademicEvent | undefined> { return undefined; }
  async deleteAcademicEvent(id: string): Promise<boolean> { return true; }

  // Subjects (simple stub implementations)
  async getSubjectsByUser(userId: string): Promise<Subject[]> { return []; }
  async createSubject(subject: InsertSubject): Promise<Subject> {
    const id = randomUUID();
    const sub: Subject = { ...subject, color: subject.color ?? null, icon: subject.icon ?? null, id, createdAt: new Date().toISOString() };
    return sub;
  }
  async updateSubject(id: string, data: Partial<Subject>): Promise<Subject | undefined> { return undefined; }
  async deleteSubject(id: string): Promise<boolean> { return true; }
  async deleteAllSubjects(userId: string): Promise<number> { return 0; }
  async deleteSubjectsBatch(ids: string[]): Promise<number> { return 0; }

  // Timetable
  async getTimetableByUser(userId: string): Promise<Timetable[]> { return []; }
  async createTimetableEntry(entry: InsertTimetable): Promise<Timetable> {
    const id = randomUUID();
    const tm: Timetable = { ...entry, room: entry.room ?? null, id, createdAt: new Date().toISOString() };
    return tm;
  }
  async updateTimetableEntry(id: string, data: Partial<Timetable>): Promise<Timetable | undefined> { return undefined; }
  async deleteTimetableEntry(id: string): Promise<boolean> { return true; }

  // Study Todos
  async getTodosByUser(userId: string): Promise<StudyTodo[]> { return []; }
  async createTodo(todo: InsertStudyTodo): Promise<StudyTodo> {
    const id = randomUUID();
    const td: StudyTodo = { ...todo, description: todo.description ?? null, dueDate: todo.dueDate ?? null, subjectId: todo.subjectId ?? null, priority: todo.priority ?? null, id, isCompleted: 0, completedAt: null, createdAt: new Date().toISOString() };
    return td;
  }
  async updateTodo(id: string, data: Partial<StudyTodo>): Promise<StudyTodo | undefined> { return undefined; }
  async deleteTodo(id: string): Promise<boolean> { return true; }
  async deleteTodosBatch(ids: string[]): Promise<number> { return 0; }

  // Study Records
  async getRecordsByUser(userId: string): Promise<StudyRecord[]> { return []; }
  async getRecordsByUserAndDate(userId: string, date: string): Promise<StudyRecord[]> { return []; }
  async deleteRecordsBatch(ids: string[]): Promise<number> { return 0; }
  async createRecord(record: InsertStudyRecord): Promise<StudyRecord> {
    const id = randomUUID();
    const rec: StudyRecord = { ...record, notes: record.notes ?? null, rating: record.rating ?? null, id, createdAt: new Date().toISOString() };
    return rec;
  }
  async deleteRecord(id: string): Promise<boolean> { return true; }

  // User Test Results
  async getUserTestResult(userId: string): Promise<UserTestResult | undefined> {
    return Array.from(this.userTestResults.values()).find(r => r.userId === userId);
  }

  async upsertUserTestResult(data: InsertUserTestResult): Promise<UserTestResult> {
    const existing = Array.from(this.userTestResults.values()).find(r => r.userId === data.userId);
    
    if (existing) {
      const updated: UserTestResult = {
        ...existing,
        ...data,
      };
      this.userTestResults.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const now = new Date().toISOString();
      const result: UserTestResult = {
        id,
        userId: data.userId,
        animalType1: data.animalType1 ?? null,
        animalType2: data.animalType2 ?? null,
        learningStyle: data.learningStyle ?? null,
        mbtiType: data.mbtiType ?? null,
        visualScore: data.visualScore ?? null,
        auditoryScore: data.auditoryScore ?? null,
        kinestheticScore: data.kinestheticScore ?? null,
        readingScore: data.readingScore ?? null,
        completedAt: data.completedAt,
        createdAt: now,
      };
      this.userTestResults.set(id, result);
      return result;
    }
  }

  async deleteUserTestResult(userId: string): Promise<boolean> {
    const existing = Array.from(this.userTestResults.values()).find(r => r.userId === userId);
    if (existing) {
      this.userTestResults.delete(existing.id);
      return true;
    }
    return false;
  }

  async getWeeklyContentsBySubject(subjectId: string): Promise<WeeklyContent[]> {
    return Array.from(this.weeklyContents.values()).filter(c => c.subjectId === subjectId);
  }

  async getWeeklyContentById(id: string): Promise<WeeklyContent | undefined> {
    return this.weeklyContents.get(id);
  }

  async createWeeklyContent(insertContent: InsertWeeklyContent): Promise<WeeklyContent> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const content: WeeklyContent = {
      id,
      subjectId: insertContent.subjectId,
      semester: insertContent.semester,
      week: insertContent.week,
      weekLabel: insertContent.weekLabel ?? null,
      dateRange: insertContent.dateRange ?? null,
      title: insertContent.title,
      content: insertContent.content ?? null,
      objectives: insertContent.objectives ?? null,
      resources: insertContent.resources ?? null,
      createdAt: now,
    };
    this.weeklyContents.set(id, content);
    return content;
  }

  async updateWeeklyContent(id: string, data: Partial<WeeklyContent>): Promise<WeeklyContent | undefined> {
    const existing = this.weeklyContents.get(id);
    if (!existing) return undefined;
    const { subjectId, id: _, ...safeData } = data;
    const updated = { ...existing, ...safeData };
    this.weeklyContents.set(id, updated);
    return updated;
  }

  async deleteWeeklyContent(id: string): Promise<boolean> {
    return this.weeklyContents.delete(id);
  }

  // Weekly Contents (by subjects)
  async getWeeklyContentsBySubjects(_subjectIds: string[]): Promise<WeeklyContent[]> {
    return [];
  }

  // Daily Plans (stub implementation)
  async getDailyPlansByUser(_userId: string): Promise<DailyPlan[]> {
    return [];
  }
  async getDailyPlanByUserAndDate(_userId: string, _date: string): Promise<DailyPlan | undefined> {
    return undefined;
  }
  async createDailyPlan(_plan: InsertDailyPlan): Promise<DailyPlan> {
    throw new Error("Not implemented in MemStorage");
  }
  async updateDailyPlan(_id: string, _data: Partial<DailyPlan>): Promise<DailyPlan | undefined> {
    return undefined;
  }
  async deleteDailyPlan(_id: string): Promise<boolean> {
    return false;
  }

  // Time Blocks (stub implementation)
  async getTimeBlocksByUser(_userId: string): Promise<TimeBlock[]> {
    return [];
  }
  async getTimeBlocksByUserAndDate(_userId: string, _date: string): Promise<TimeBlock[]> {
    return [];
  }
  async getTimeBlocksByUserAndDateRange(_userId: string, _startDate: string, _endDate: string): Promise<TimeBlock[]> {
    return [];
  }
  async getTimeBlockById(_id: string): Promise<TimeBlock | undefined> {
    return undefined;
  }
  async createTimeBlock(_block: InsertTimeBlock): Promise<TimeBlock> {
    throw new Error("Not implemented in MemStorage");
  }
  async updateTimeBlock(_id: string, _data: Partial<TimeBlock>): Promise<TimeBlock | undefined> {
    return undefined;
  }
  async deleteTimeBlock(_id: string): Promise<boolean> {
    return false;
  }

  // Reflections (stub implementation)
  async getReflectionsByUser(_userId: string): Promise<Reflection[]> {
    return [];
  }
  async getReflectionByUserAndDate(_userId: string, _date: string, _type: string): Promise<Reflection | undefined> {
    return undefined;
  }
  async createReflection(_reflection: InsertReflection): Promise<Reflection> {
    throw new Error("Not implemented in MemStorage");
  }
  async updateReflection(_id: string, _data: Partial<Reflection>): Promise<Reflection | undefined> {
    return undefined;
  }
  async deleteReflection(_id: string): Promise<boolean> {
    return false;
  }

  // Review Schedules (stub implementation)
  async getReviewSchedulesByUser(_userId: string): Promise<ReviewSchedule[]> {
    return [];
  }
  async getReviewSchedulesByDate(_userId: string, _date: string): Promise<ReviewSchedule[]> {
    return [];
  }
  async createReviewSchedule(_schedule: InsertReviewSchedule): Promise<ReviewSchedule> {
    throw new Error("Not implemented in MemStorage");
  }
  async createBulkReviewSchedules(_schedules: InsertReviewSchedule[]): Promise<ReviewSchedule[]> {
    return [];
  }
  async updateReviewSchedule(_id: string, _data: Partial<ReviewSchedule>): Promise<ReviewSchedule | undefined> {
    return undefined;
  }
  async deleteReviewSchedule(_id: string): Promise<boolean> {
    return false;
  }

  // Monthly Plans (stub implementation)
  async getMonthlyPlansByUser(_userId: string): Promise<MonthlyPlan[]> {
    return [];
  }
  async getMonthlyPlanByUserAndMonth(_userId: string, _yearMonth: string): Promise<MonthlyPlan | undefined> {
    return undefined;
  }
  async createMonthlyPlan(_plan: InsertMonthlyPlan): Promise<MonthlyPlan> {
    throw new Error("Not implemented in MemStorage");
  }
  async updateMonthlyPlan(_id: string, _data: Partial<MonthlyPlan>): Promise<MonthlyPlan | undefined> {
    return undefined;
  }
  async deleteMonthlyPlan(_id: string): Promise<boolean> {
    return false;
  }
  async deleteMonthlyPlansByUser(_userId: string): Promise<boolean> {
    return false;
  }

  // Strategy Progress (stub implementation)
  async getStrategyProgressByUser(_userId: string): Promise<StrategyProgress | undefined> {
    return undefined;
  }
  async createStrategyProgress(_progress: InsertStrategyProgress): Promise<StrategyProgress> {
    throw new Error("Not implemented in MemStorage");
  }
  async updateStrategyProgress(_userId: string, _data: Partial<StrategyProgress>): Promise<StrategyProgress | undefined> {
    return undefined;
  }

  // Metacognition Checks (stub implementation)
  async getMetacognitionChecksByUser(_userId: string): Promise<MetacognitionCheck[]> {
    return [];
  }
  async getMetacognitionChecksBySubject(_userId: string, _subjectId: string): Promise<MetacognitionCheck[]> {
    return [];
  }
  async getMetacognitionCheckById(_id: string): Promise<MetacognitionCheck | undefined> {
    return undefined;
  }
  async createMetacognitionCheck(_check: InsertMetacognitionCheck): Promise<MetacognitionCheck> {
    throw new Error("Not implemented in MemStorage");
  }
  async updateMetacognitionCheck(_id: string, _data: Partial<MetacognitionCheck>): Promise<MetacognitionCheck | undefined> {
    return undefined;
  }
  async deleteMetacognitionCheck(_id: string): Promise<boolean> {
    return false;
  }
}

export class DbStorage implements IStorage {
  // Students
  async getAllStudents(): Promise<Student[]> {
    return await db.select().from(students);
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const result = await db.select().from(students).where(eq(students.id, id));
    return result[0];
  }

  async getStudentByTestLink(linkId: string, testType: "test1" | "test2" | "learning" | "mbti"): Promise<Student | undefined> {
    let result;
    if (testType === "test1") {
      result = await db.select().from(students).where(eq(students.testLink1, linkId));
    } else if (testType === "test2") {
      result = await db.select().from(students).where(eq(students.testLink2, linkId));
    } else if (testType === "learning") {
      result = await db.select().from(students).where(eq(students.learningTestLink, linkId));
    } else if (testType === "mbti") {
      result = await db.select().from(students).where(eq(students.mbtiTestLink, linkId));
    }
    return result?.[0];
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const testLink1 = randomUUID();
    const testLink2 = randomUUID();
    const learningTestLink = randomUUID();
    const mbtiTestLink = randomUUID();

    const normalized = normalizeStudentData(insertStudent);
    
    const student: Student = {
      id,
      name: insertStudent.name,
      studentNumber: insertStudent.studentNumber,
      testLink1,
      testLink2,
      learningTestLink,
      mbtiTestLink,
      group1: null,
      group2: null,
      // Spread normalized nullable fields with null defaults
      className: normalized.className ?? null,
      animalType1: normalized.animalType1 ?? null,
      animalType2: normalized.animalType2 ?? null,
      learningStyle: normalized.learningStyle ?? null,
      mbti: normalized.mbti ?? null,
      animalType1Notes: normalized.animalType1Notes ?? null,
      animalType2Notes: normalized.animalType2Notes ?? null,
      learningStyleNotes: normalized.learningStyleNotes ?? null,
      mbtiNotes: normalized.mbtiNotes ?? null,
    };

    await db.insert(students).values(student);
    return student;
  }

  async bulkCreateStudents(insertStudents: InsertStudent[]): Promise<BulkCreateResult> {
    const inserted: Student[] = [];
    const duplicates: { row: number; studentNumber: string; reason: string }[] = [];
    const errors: { row: number; data: any; reason: string }[] = [];

    const existingStudents = await this.getAllStudents();
    const seenStudentNumbers = new Set<string>(existingStudents.map(s => s.studentNumber));

    for (let i = 0; i < insertStudents.length; i++) {
      const insertStudent = insertStudents[i];
      
      // Check for duplicate student number (existing or within current batch)
      if (seenStudentNumbers.has(insertStudent.studentNumber)) {
        duplicates.push({
          row: i + 1,
          studentNumber: insertStudent.studentNumber,
          reason: "이미 존재하는 학번입니다",
        });
        continue;
      }

      try {
        const student = await this.createStudent(insertStudent);
        inserted.push(student);
        seenStudentNumbers.add(insertStudent.studentNumber);
      } catch (error) {
        errors.push({
          row: i + 1,
          data: insertStudent,
          reason: error instanceof Error ? error.message : "알 수 없는 오류",
        });
      }
    }

    return { inserted, duplicates, errors };
  }

  async updateStudent(id: string, data: Partial<Student>): Promise<Student | undefined> {
    const normalized = normalizeStudentData(data);
    const updateData = { ...data, ...normalized };
    const result = await db.update(students).set(updateData).where(eq(students.id, id)).returning();
    return result[0];
  }

  async deleteStudent(id: string): Promise<boolean> {
    const result = await db.delete(students).where(eq(students.id, id)).returning();
    return result.length > 0;
  }

  // Animal Test 1 Results
  async createAnimalTest1Result(insertResult: InsertAnimalTest1Result): Promise<AnimalTest1Result> {
    const id = randomUUID();
    const completedAt = new Date().toISOString();

    const result: AnimalTest1Result = {
      ...insertResult,
      id,
      completedAt,
    };

    await db.insert(animalTest1Results).values(result);

    // Update student's animal type
    await this.updateStudent(insertResult.studentId, { animalType1: insertResult.animalType });

    return result;
  }

  async getAnimalTest1ResultByStudent(studentId: string): Promise<AnimalTest1Result | undefined> {
    const result = await db.select().from(animalTest1Results).where(eq(animalTest1Results.studentId, studentId));
    return result[0];
  }

  // Animal Test 2 Results
  async createAnimalTest2Result(insertResult: InsertAnimalTest2Result): Promise<AnimalTest2Result> {
    const id = randomUUID();
    const completedAt = new Date().toISOString();

    const result: AnimalTest2Result = {
      ...insertResult,
      id,
      completedAt,
    };

    await db.insert(animalTest2Results).values(result);

    // Update student's animal type
    await this.updateStudent(insertResult.studentId, { animalType2: insertResult.animalType });

    return result;
  }

  async getAnimalTest2ResultByStudent(studentId: string): Promise<AnimalTest2Result | undefined> {
    const result = await db.select().from(animalTest2Results).where(eq(animalTest2Results.studentId, studentId));
    return result[0];
  }

  // Learning Style Results
  async createLearningStyleResult(insertResult: InsertLearningStyleResult): Promise<LearningStyleResult> {
    const id = randomUUID();
    const completedAt = new Date().toISOString();

    const result: LearningStyleResult = {
      ...insertResult,
      strategyScores: insertResult.strategyScores ?? null,
      id,
      completedAt,
    };

    await db.insert(learningStyleResults).values(result);

    // Update student's learning style
    await this.updateStudent(insertResult.studentId, { learningStyle: insertResult.learningStyle });

    return result;
  }

  async getLearningStyleResultByStudent(studentId: string): Promise<LearningStyleResult | undefined> {
    const result = await db.select().from(learningStyleResults).where(eq(learningStyleResults.studentId, studentId));
    return result[0];
  }

  // MBTI Test Results
  async createMbtiTestResult(insertResult: InsertMbtiTestResult): Promise<MbtiTestResult> {
    const id = randomUUID();
    const completedAt = new Date().toISOString();

    const result: MbtiTestResult = {
      ...insertResult,
      id,
      completedAt,
    };

    await db.insert(mbtiTestResults).values(result);

    // Update student's MBTI type
    await this.updateStudent(insertResult.studentId, { mbti: insertResult.mbtiType });

    return result;
  }

  async getMbtiTestResultByStudent(studentId: string): Promise<MbtiTestResult | undefined> {
    const result = await db.select().from(mbtiTestResults).where(eq(mbtiTestResults.studentId, studentId));
    return result[0];
  }

  // Groups
  async getAllGroups(): Promise<Group[]> {
    return await db.select().from(groups);
  }

  async getGroupsByClass(className: string, testType: string): Promise<Group[]> {
    const result = await db
      .select()
      .from(groups)
      .where(and(
        eq(groups.className, className),
        eq(groups.testType, testType)
      ));
    return result;
  }

  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    const group: Group = {
      ...insertGroup,
      id,
      compatibilityScore: insertGroup.compatibilityScore ?? null,
      memberDetails: insertGroup.memberDetails ?? null,
      createdAt,
    };

    await db.insert(groups).values(group);
    return group;
  }

  async deleteGroupsByClassAndTestType(className: string, testType: string): Promise<void> {
    await db.delete(groups).where(and(
      eq(groups.className, className),
      eq(groups.testType, testType)
    ));
  }

  async deleteAllGroups(testType: string): Promise<void> {
    await db.delete(groups).where(eq(groups.testType, testType));
  }

  // Group Activities
  async getAllActivities(): Promise<GroupActivity[]> {
    return await db.select().from(groupActivities);
  }

  async getActivity(id: string): Promise<GroupActivity | undefined> {
    const result = await db.select().from(groupActivities).where(eq(groupActivities.id, id));
    return result[0];
  }

  async getActivitiesByGroup(groupType: number, groupNumber: number): Promise<GroupActivity[]> {
    const result = await db
      .select()
      .from(groupActivities)
      .where(and(
        eq(groupActivities.groupType, groupType),
        eq(groupActivities.groupNumber, groupNumber)
      ));
    return result;
  }

  async createActivity(insertActivity: InsertGroupActivity): Promise<GroupActivity> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    const activity: GroupActivity = {
      ...insertActivity,
      description: insertActivity.description ?? null,
      id,
      createdAt,
    };

    await db.insert(groupActivities).values(activity);
    return activity;
  }

  async updateActivity(id: string, data: Partial<GroupActivity>): Promise<GroupActivity | undefined> {
    const result = await db.update(groupActivities).set(data).where(eq(groupActivities.id, id)).returning();
    return result[0];
  }

  async deleteActivity(id: string): Promise<boolean> {
    const result = await db.delete(groupActivities).where(eq(groupActivities.id, id)).returning();
    return result.length > 0;
  }

  // Activity Evaluations
  async getEvaluationsByActivity(activityId: string): Promise<ActivityEvaluation[]> {
    return await db.select().from(activityEvaluations).where(eq(activityEvaluations.activityId, activityId));
  }

  async getEvaluationsByStudent(studentId: string): Promise<ActivityEvaluation[]> {
    return await db.select().from(activityEvaluations).where(eq(activityEvaluations.studentId, studentId));
  }

  async createEvaluation(insertEvaluation: InsertActivityEvaluation): Promise<ActivityEvaluation> {
    const id = randomUUID();
    const evaluatedAt = new Date().toISOString();

    const evaluation: ActivityEvaluation = {
      ...insertEvaluation,
      score: insertEvaluation.score ?? null,
      comment: insertEvaluation.comment ?? null,
      id,
      evaluatedAt,
    };

    await db.insert(activityEvaluations).values(evaluation);
    return evaluation;
  }

  async updateEvaluation(id: string, data: Partial<ActivityEvaluation>): Promise<ActivityEvaluation | undefined> {
    const result = await db.update(activityEvaluations).set(data).where(eq(activityEvaluations.id, id)).returning();
    return result[0];
  }

  async deleteEvaluation(id: string): Promise<boolean> {
    const result = await db.delete(activityEvaluations).where(eq(activityEvaluations.id, id)).returning();
    return result.length > 0;
  }

  // Calendar Tasks
  async getCalendarTasksByUser(userId: string): Promise<CalendarTask[]> {
    return await db.select().from(calendarTasks).where(eq(calendarTasks.userId, userId));
  }

  async getCalendarTasksByUserAndDate(userId: string, date: string): Promise<CalendarTask[]> {
    const result = await db.select().from(calendarTasks).where(
      and(
        eq(calendarTasks.userId, userId),
        eq(calendarTasks.dueDate, date)
      )
    );
    return result;
  }

  async getCalendarTasksByUserAndMonth(userId: string, yearMonth: string): Promise<CalendarTask[]> {
    // Calculate month range - build strings directly to avoid timezone issues
    const startDateStr = `${yearMonth}-01`;
    const [year, month] = yearMonth.split('-').map(Number);
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const endDateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
    
    const tasks = await db.select().from(calendarTasks).where(
      and(
        eq(calendarTasks.userId, userId),
        gte(calendarTasks.dueDate, startDateStr),
        lt(calendarTasks.dueDate, endDateStr)
      )
    );
    return tasks;
  }

  async getCalendarTasksByUserAndGroup(userId: string, groupId: string | null): Promise<CalendarTask[]> {
    if (!groupId) {
      return await db.select().from(calendarTasks).where(eq(calendarTasks.userId, userId));
    }
    return await db.select().from(calendarTasks).where(
      or(
        eq(calendarTasks.userId, userId),
        and(
          eq(calendarTasks.scope, "shared"),
          eq(calendarTasks.groupId, groupId)
        )
      )
    );
  }

  async getCalendarTasksByUserAndMonthWithGroup(userId: string, yearMonth: string, groupId: string | null): Promise<CalendarTask[]> {
    const startDateStr = `${yearMonth}-01`;
    const [year, month] = yearMonth.split('-').map(Number);
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const endDateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
    
    if (!groupId) {
      return await db.select().from(calendarTasks).where(
        and(
          eq(calendarTasks.userId, userId),
          gte(calendarTasks.dueDate, startDateStr),
          lt(calendarTasks.dueDate, endDateStr)
        )
      );
    }
    return await db.select().from(calendarTasks).where(
      and(
        gte(calendarTasks.dueDate, startDateStr),
        lt(calendarTasks.dueDate, endDateStr),
        or(
          eq(calendarTasks.userId, userId),
          and(
            eq(calendarTasks.scope, "shared"),
            eq(calendarTasks.groupId, groupId)
          )
        )
      )
    );
  }

  async createCalendarTask(insertTask: InsertCalendarTask): Promise<CalendarTask> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    const task: CalendarTask = {
      ...insertTask,
      userId: insertTask.userId ?? null,
      description: insertTask.description ?? null,
      startTime: insertTask.startTime ?? null,
      endTime: insertTask.endTime ?? null,
      category: insertTask.category ?? null,
      color: insertTask.color ?? null,
      isAllDay: insertTask.isAllDay ?? null,
      isRecurring: insertTask.isRecurring ?? null,
      recurringRule: insertTask.recurringRule ?? null,
      recurringEndDate: insertTask.recurringEndDate ?? null,
      isDday: insertTask.isDday ?? null,
      scope: insertTask.scope ?? "personal",
      groupId: insertTask.groupId ?? null,
      id,
      createdAt,
      source: "manual",
      googleEventId: null,
    };

    await db.insert(calendarTasks).values(task);
    return task;
  }

  async getCalendarTaskByGoogleEventId(googleEventId: string): Promise<CalendarTask | undefined> {
    const result = await db.select().from(calendarTasks).where(eq(calendarTasks.googleEventId, googleEventId));
    return result[0];
  }

  async updateCalendarTask(id: string, data: Partial<CalendarTask>): Promise<CalendarTask | undefined> {
    await db.update(calendarTasks).set(data).where(eq(calendarTasks.id, id));
    const result = await db.select().from(calendarTasks).where(eq(calendarTasks.id, id));
    return result[0];
  }

  async updateCalendarTaskGoogleEventId(id: string, googleEventId: string): Promise<void> {
    await db.update(calendarTasks).set({ googleEventId }).where(eq(calendarTasks.id, id));
  }

  async updateCalendarTaskDday(id: string, isDday: number): Promise<CalendarTask | undefined> {
    await db.update(calendarTasks).set({ isDday }).where(eq(calendarTasks.id, id));
    const result = await db.select().from(calendarTasks).where(eq(calendarTasks.id, id));
    return result[0];
  }

  async getDdayTasksByUser(userId: string): Promise<CalendarTask[]> {
    return await db.select().from(calendarTasks).where(and(eq(calendarTasks.userId, userId), gte(calendarTasks.isDday, 1)));
  }

  async deleteCalendarTask(id: string): Promise<boolean> {
    await db.delete(calendarTasks).where(eq(calendarTasks.id, id));
    return true;
  }

  // Google Tokens
  async getGoogleToken(): Promise<GoogleToken | undefined> {
    const result = await db.select().from(googleTokens).limit(1);
    return result[0];
  }

  async saveGoogleToken(insertToken: InsertGoogleToken): Promise<GoogleToken> {
    // Delete existing tokens first (we only keep one)
    await db.delete(googleTokens);
    
    const id = randomUUID();
    const updatedAt = new Date().toISOString();
    
    const token: GoogleToken = {
      ...insertToken,
      refreshToken: insertToken.refreshToken ?? null,
      id,
      updatedAt,
    };
    
    await db.insert(googleTokens).values(token);
    return token;
  }

  async updateGoogleToken(data: Partial<GoogleToken>): Promise<GoogleToken | undefined> {
    const existing = await this.getGoogleToken();
    if (!existing) return undefined;
    
    const updated = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    await db.update(googleTokens).set(updated).where(eq(googleTokens.id, existing.id));
    return await this.getGoogleToken();
  }

  async deleteGoogleToken(): Promise<boolean> {
    const result = await db.delete(googleTokens);
    return true;
  }

  // Users
  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.googleId, googleId)).limit(1);
    return result[0];
  }

  async getUserById(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const result = await db.insert(users).values({
      ...insertUser,
      id,
      createdAt: now,
      lastLoginAt: now,
    }).returning();
    return result[0];
  }

  async updateUserLastLogin(id: string): Promise<User | undefined> {
    const result = await db.update(users)
      .set({ lastLoginAt: new Date().toISOString() })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // User Settings
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const result = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
    return result[0];
  }

  async upsertUserSettings(data: InsertUserSettings): Promise<UserSettings> {
    const existing = await this.getUserSettings(data.userId);
    const now = new Date().toISOString();
    
    if (existing) {
      const result = await db.update(userSettings)
        .set({ ...data, updatedAt: now })
        .where(eq(userSettings.userId, data.userId))
        .returning();
      return result[0];
    } else {
      const id = randomUUID();
      const result = await db.insert(userSettings).values({
        ...data,
        id,
        updatedAt: now,
      }).returning();
      return result[0];
    }
  }

  // Academic Events
  async getAcademicEventsByUser(userId: string): Promise<AcademicEvent[]> {
    return await db.select().from(academicEvents).where(eq(academicEvents.userId, userId));
  }

  async getAcademicEventsByUserAndGroup(userId: string, groupId: string | null): Promise<AcademicEvent[]> {
    if (!groupId) {
      return await db.select().from(academicEvents).where(eq(academicEvents.userId, userId));
    }
    return await db.select().from(academicEvents).where(
      or(
        eq(academicEvents.userId, userId),
        and(
          eq(academicEvents.scope, "shared"),
          eq(academicEvents.groupId, groupId)
        )
      )
    );
  }

  async getAcademicEventsByGroup(groupId: string): Promise<AcademicEvent[]> {
    return await db.select().from(academicEvents).where(
      and(
        eq(academicEvents.scope, "shared"),
        eq(academicEvents.groupId, groupId)
      )
    );
  }

  async createAcademicEvent(event: InsertAcademicEvent): Promise<AcademicEvent> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const result = await db.insert(academicEvents).values({
      ...event,
      id,
      createdAt,
    }).returning();
    return result[0];
  }

  async updateAcademicEvent(id: string, data: Partial<AcademicEvent>): Promise<AcademicEvent | undefined> {
    const result = await db.update(academicEvents)
      .set(data)
      .where(eq(academicEvents.id, id))
      .returning();
    return result[0];
  }

  async deleteAcademicEvent(id: string): Promise<boolean> {
    await db.delete(academicEvents).where(eq(academicEvents.id, id));
    return true;
  }

  // Subjects
  async getSubjectsByUser(userId: string): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.userId, userId));
  }
  async createSubject(insertSubject: InsertSubject): Promise<Subject> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const subject: Subject = { ...insertSubject, color: insertSubject.color ?? null, icon: insertSubject.icon ?? null, id, createdAt };
    await db.insert(subjects).values(subject);
    return subject;
  }
  async updateSubject(id: string, data: Partial<Subject>): Promise<Subject | undefined> {
    await db.update(subjects).set(data).where(eq(subjects.id, id));
    const result = await db.select().from(subjects).where(eq(subjects.id, id));
    return result[0];
  }
  async deleteSubject(id: string): Promise<boolean> {
    await db.delete(subjects).where(eq(subjects.id, id));
    return true;
  }

  async deleteAllSubjects(userId: string): Promise<number> {
    const userSubjects = await db.select().from(subjects).where(eq(subjects.userId, userId));
    if (userSubjects.length > 0) {
      await db.delete(subjects).where(eq(subjects.userId, userId));
    }
    return userSubjects.length;
  }

  async deleteSubjectsBatch(ids: string[]): Promise<number> {
    if (ids.length === 0) return 0;
    await db.delete(subjects).where(inArray(subjects.id, ids));
    return ids.length;
  }

  // Timetable
  async getTimetableByUser(userId: string): Promise<Timetable[]> {
    return await db.select().from(timetable).where(eq(timetable.userId, userId));
  }
  async createTimetableEntry(insertEntry: InsertTimetable): Promise<Timetable> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const entry: Timetable = { ...insertEntry, room: insertEntry.room ?? null, id, createdAt };
    await db.insert(timetable).values(entry);
    return entry;
  }
  async updateTimetableEntry(id: string, data: Partial<Timetable>): Promise<Timetable | undefined> {
    await db.update(timetable).set(data).where(eq(timetable.id, id));
    const result = await db.select().from(timetable).where(eq(timetable.id, id));
    return result[0];
  }
  async deleteTimetableEntry(id: string): Promise<boolean> {
    await db.delete(timetable).where(eq(timetable.id, id));
    return true;
  }

  // Study Todos
  async getTodosByUser(userId: string): Promise<StudyTodo[]> {
    return await db.select().from(studyTodos).where(eq(studyTodos.userId, userId));
  }
  async createTodo(insertTodo: InsertStudyTodo): Promise<StudyTodo> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const todo: StudyTodo = { ...insertTodo, description: insertTodo.description ?? null, dueDate: insertTodo.dueDate ?? null, subjectId: insertTodo.subjectId ?? null, priority: insertTodo.priority ?? null, isCompleted: insertTodo.isCompleted ?? 0, completedAt: null, id, createdAt };
    await db.insert(studyTodos).values(todo);
    return todo;
  }
  async updateTodo(id: string, data: Partial<StudyTodo>): Promise<StudyTodo | undefined> {
    await db.update(studyTodos).set(data).where(eq(studyTodos.id, id));
    const result = await db.select().from(studyTodos).where(eq(studyTodos.id, id));
    return result[0];
  }
  async deleteTodo(id: string): Promise<boolean> {
    await db.delete(studyTodos).where(eq(studyTodos.id, id));
    return true;
  }

  async deleteTodosBatch(ids: string[]): Promise<number> {
    if (ids.length === 0) return 0;
    await db.delete(studyTodos).where(inArray(studyTodos.id, ids));
    return ids.length;
  }

  // Study Records
  async getRecordsByUser(userId: string): Promise<StudyRecord[]> {
    return await db.select().from(studyRecords).where(eq(studyRecords.userId, userId));
  }
  async getRecordsByUserAndDate(userId: string, date: string): Promise<StudyRecord[]> {
    return await db.select().from(studyRecords).where(
      and(eq(studyRecords.userId, userId), eq(studyRecords.studyDate, date))
    );
  }
  async createRecord(insertRecord: InsertStudyRecord): Promise<StudyRecord> {
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const record: StudyRecord = { ...insertRecord, notes: insertRecord.notes ?? null, rating: insertRecord.rating ?? null, id, createdAt };
    await db.insert(studyRecords).values(record);
    return record;
  }
  async deleteRecord(id: string): Promise<boolean> {
    await db.delete(studyRecords).where(eq(studyRecords.id, id));
    return true;
  }

  async deleteRecordsBatch(ids: string[]): Promise<number> {
    if (ids.length === 0) return 0;
    await db.delete(studyRecords).where(inArray(studyRecords.id, ids));
    return ids.length;
  }

  // User Test Results
  async getUserTestResult(userId: string): Promise<UserTestResult | undefined> {
    const result = await db.select().from(userTestResults).where(eq(userTestResults.userId, userId));
    return result[0];
  }

  async upsertUserTestResult(data: InsertUserTestResult): Promise<UserTestResult> {
    const existing = await this.getUserTestResult(data.userId);
    
    if (existing) {
      const result = await db.update(userTestResults)
        .set({
          animalType1: data.animalType1 ?? null,
          animalType2: data.animalType2 ?? null,
          learningStyle: data.learningStyle ?? null,
          mbtiType: data.mbtiType ?? null,
          visualScore: data.visualScore ?? null,
          auditoryScore: data.auditoryScore ?? null,
          kinestheticScore: data.kinestheticScore ?? null,
          readingScore: data.readingScore ?? null,
          completedAt: data.completedAt,
        })
        .where(eq(userTestResults.userId, data.userId))
        .returning();
      return result[0];
    } else {
      const id = randomUUID();
      const now = new Date().toISOString();
      const testResult: UserTestResult = {
        id,
        userId: data.userId,
        animalType1: data.animalType1 ?? null,
        animalType2: data.animalType2 ?? null,
        learningStyle: data.learningStyle ?? null,
        mbtiType: data.mbtiType ?? null,
        visualScore: data.visualScore ?? null,
        auditoryScore: data.auditoryScore ?? null,
        kinestheticScore: data.kinestheticScore ?? null,
        readingScore: data.readingScore ?? null,
        completedAt: data.completedAt,
        createdAt: now,
      };
      await db.insert(userTestResults).values(testResult);
      return testResult;
    }
  }

  async deleteUserTestResult(userId: string): Promise<boolean> {
    await db.delete(userTestResults).where(eq(userTestResults.userId, userId));
    return true;
  }

  async getWeeklyContentsBySubject(subjectId: string): Promise<WeeklyContent[]> {
    return db.select().from(weeklyContents).where(eq(weeklyContents.subjectId, subjectId));
  }

  async getWeeklyContentsBySubjects(subjectIds: string[]): Promise<WeeklyContent[]> {
    if (subjectIds.length === 0) return [];
    return db.select().from(weeklyContents).where(inArray(weeklyContents.subjectId, subjectIds));
  }

  async getWeeklyContentById(id: string): Promise<WeeklyContent | undefined> {
    const result = await db.select().from(weeklyContents).where(eq(weeklyContents.id, id));
    return result[0];
  }

  async createWeeklyContent(insertContent: InsertWeeklyContent): Promise<WeeklyContent> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const content: WeeklyContent = {
      id,
      subjectId: insertContent.subjectId,
      semester: insertContent.semester,
      week: insertContent.week,
      weekLabel: insertContent.weekLabel ?? null,
      dateRange: insertContent.dateRange ?? null,
      title: insertContent.title,
      content: insertContent.content ?? null,
      objectives: insertContent.objectives ?? null,
      resources: insertContent.resources ?? null,
      createdAt: now,
    };
    await db.insert(weeklyContents).values(content);
    return content;
  }

  async updateWeeklyContent(id: string, data: Partial<WeeklyContent>): Promise<WeeklyContent | undefined> {
    const { subjectId, id: _, ...safeData } = data;
    const result = await db
      .update(weeklyContents)
      .set(safeData)
      .where(eq(weeklyContents.id, id))
      .returning();
    return result[0];
  }

  async deleteWeeklyContent(id: string): Promise<boolean> {
    await db.delete(weeklyContents).where(eq(weeklyContents.id, id));
    return true;
  }

  // Daily Plans
  async getDailyPlansByUser(userId: string): Promise<DailyPlan[]> {
    return db.select().from(dailyPlans).where(eq(dailyPlans.userId, userId));
  }

  async getDailyPlanByUserAndDate(userId: string, date: string): Promise<DailyPlan | undefined> {
    const result = await db.select().from(dailyPlans).where(
      and(eq(dailyPlans.userId, userId), eq(dailyPlans.planDate, date))
    );
    return result[0];
  }

  async createDailyPlan(insertPlan: InsertDailyPlan): Promise<DailyPlan> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const plan: DailyPlan = {
      id,
      userId: insertPlan.userId,
      planDate: insertPlan.planDate,
      top3Tasks: insertPlan.top3Tasks ?? null,
      bufferStart: insertPlan.bufferStart ?? null,
      bufferEnd: insertPlan.bufferEnd ?? null,
      bufferNote: insertPlan.bufferNote ?? null,
      createdAt: now,
    };
    await db.insert(dailyPlans).values(plan);
    return plan;
  }

  async updateDailyPlan(id: string, data: Partial<DailyPlan>): Promise<DailyPlan | undefined> {
    const result = await db.update(dailyPlans).set(data).where(eq(dailyPlans.id, id)).returning();
    return result[0];
  }

  async deleteDailyPlan(id: string): Promise<boolean> {
    await db.delete(dailyPlans).where(eq(dailyPlans.id, id));
    return true;
  }

  // Time Blocks
  async getTimeBlocksByUser(userId: string): Promise<TimeBlock[]> {
    return db.select().from(timeBlocks).where(eq(timeBlocks.userId, userId));
  }

  async getTimeBlocksByUserAndDate(userId: string, date: string): Promise<TimeBlock[]> {
    return db.select().from(timeBlocks).where(
      and(eq(timeBlocks.userId, userId), eq(timeBlocks.blockDate, date))
    );
  }

  async getTimeBlocksByUserAndDateRange(userId: string, startDate: string, endDate: string): Promise<TimeBlock[]> {
    return db.select().from(timeBlocks).where(
      and(
        eq(timeBlocks.userId, userId),
        gte(timeBlocks.blockDate, startDate),
        lte(timeBlocks.blockDate, endDate)
      )
    );
  }

  async getTimeBlockById(id: string): Promise<TimeBlock | undefined> {
    const result = await db.select().from(timeBlocks).where(eq(timeBlocks.id, id));
    return result[0];
  }

  async createTimeBlock(insertBlock: InsertTimeBlock): Promise<TimeBlock> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const block: TimeBlock = {
      id,
      userId: insertBlock.userId,
      dailyPlanId: insertBlock.dailyPlanId ?? null,
      subjectId: insertBlock.subjectId ?? null,
      blockDate: insertBlock.blockDate,
      startTime: insertBlock.startTime,
      endTime: insertBlock.endTime,
      title: insertBlock.title,
      mission: insertBlock.mission ?? null,
      isBuffer: insertBlock.isBuffer ?? 0,
      isCompleted: insertBlock.isCompleted ?? 0,
      actualStartTime: insertBlock.actualStartTime ?? null,
      actualEndTime: insertBlock.actualEndTime ?? null,
      completedAmount: insertBlock.completedAmount ?? null,
      difficulty: insertBlock.difficulty ?? null,
      focusLevel: insertBlock.focusLevel ?? null,
      distractions: insertBlock.distractions ?? null,
      nextSteps: insertBlock.nextSteps ?? null,
      completedAt: null,
      strategyType: insertBlock.strategyType ?? null,
      strategyLevel: insertBlock.strategyLevel ?? null,
      learningStyleType: insertBlock.learningStyleType ?? null,
      createdAt: now,
    };
    await db.insert(timeBlocks).values(block);
    return block;
  }

  async updateTimeBlock(id: string, data: Partial<TimeBlock>): Promise<TimeBlock | undefined> {
    const result = await db.update(timeBlocks).set(data).where(eq(timeBlocks.id, id)).returning();
    return result[0];
  }

  async deleteTimeBlock(id: string): Promise<boolean> {
    await db.delete(timeBlocks).where(eq(timeBlocks.id, id));
    return true;
  }

  // Reflections
  async getReflectionsByUser(userId: string): Promise<Reflection[]> {
    return db.select().from(reflections).where(eq(reflections.userId, userId));
  }

  async getReflectionByUserAndDate(userId: string, date: string, type: string): Promise<Reflection | undefined> {
    const result = await db.select().from(reflections).where(
      and(
        eq(reflections.userId, userId),
        eq(reflections.reflectionDate, date),
        eq(reflections.reflectionType, type)
      )
    );
    return result[0];
  }

  async createReflection(insertReflection: InsertReflection): Promise<Reflection> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const reflection: Reflection = {
      id,
      userId: insertReflection.userId,
      reflectionType: insertReflection.reflectionType,
      reflectionDate: insertReflection.reflectionDate,
      weekNumber: insertReflection.weekNumber ?? null,
      goodPoints: insertReflection.goodPoints ?? null,
      improvements: insertReflection.improvements ?? null,
      tomorrowChanges: insertReflection.tomorrowChanges ?? null,
      bestMethod: insertReflection.bestMethod ?? null,
      timeWasters: insertReflection.timeWasters ?? null,
      insights: insertReflection.insights ?? null,
      createdAt: now,
    };
    await db.insert(reflections).values(reflection);
    return reflection;
  }

  async updateReflection(id: string, data: Partial<Reflection>): Promise<Reflection | undefined> {
    const result = await db.update(reflections).set(data).where(eq(reflections.id, id)).returning();
    return result[0];
  }

  async deleteReflection(id: string): Promise<boolean> {
    await db.delete(reflections).where(eq(reflections.id, id));
    return true;
  }

  // Review Schedules
  async getReviewSchedulesByUser(userId: string): Promise<ReviewSchedule[]> {
    return db.select().from(reviewSchedules).where(eq(reviewSchedules.userId, userId));
  }

  async getReviewSchedulesByDate(userId: string, date: string): Promise<ReviewSchedule[]> {
    return db.select().from(reviewSchedules).where(
      and(eq(reviewSchedules.userId, userId), eq(reviewSchedules.scheduledDate, date))
    );
  }

  async createReviewSchedule(insertSchedule: InsertReviewSchedule): Promise<ReviewSchedule> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const schedule: ReviewSchedule = {
      id,
      userId: insertSchedule.userId,
      subjectId: insertSchedule.subjectId ?? null,
      originalDate: insertSchedule.originalDate,
      originalContent: insertSchedule.originalContent,
      reviewType: insertSchedule.reviewType,
      scheduledDate: insertSchedule.scheduledDate,
      reviewContent: insertSchedule.reviewContent ?? null,
      isCompleted: insertSchedule.isCompleted ?? 0,
      completedAt: null,
      createdAt: now,
    };
    await db.insert(reviewSchedules).values(schedule);
    return schedule;
  }

  async createBulkReviewSchedules(schedules: InsertReviewSchedule[]): Promise<ReviewSchedule[]> {
    const now = new Date().toISOString();
    const results: ReviewSchedule[] = [];
    
    for (const insertSchedule of schedules) {
      const id = randomUUID();
      const schedule: ReviewSchedule = {
        id,
        userId: insertSchedule.userId,
        subjectId: insertSchedule.subjectId ?? null,
        originalDate: insertSchedule.originalDate,
        originalContent: insertSchedule.originalContent,
        reviewType: insertSchedule.reviewType,
        scheduledDate: insertSchedule.scheduledDate,
        reviewContent: insertSchedule.reviewContent ?? null,
        isCompleted: insertSchedule.isCompleted ?? 0,
        completedAt: null,
        createdAt: now,
      };
      await db.insert(reviewSchedules).values(schedule);
      results.push(schedule);
    }
    
    return results;
  }

  async updateReviewSchedule(id: string, data: Partial<ReviewSchedule>): Promise<ReviewSchedule | undefined> {
    const result = await db.update(reviewSchedules).set(data).where(eq(reviewSchedules.id, id)).returning();
    return result[0];
  }

  async deleteReviewSchedule(id: string): Promise<boolean> {
    await db.delete(reviewSchedules).where(eq(reviewSchedules.id, id));
    return true;
  }

  // Monthly Plans
  async getMonthlyPlansByUser(userId: string): Promise<MonthlyPlan[]> {
    return await db.select().from(monthlyPlans).where(eq(monthlyPlans.userId, userId));
  }

  async getMonthlyPlanByUserAndMonth(userId: string, yearMonth: string): Promise<MonthlyPlan | undefined> {
    const result = await db.select().from(monthlyPlans)
      .where(and(eq(monthlyPlans.userId, userId), eq(monthlyPlans.yearMonth, yearMonth)));
    return result[0];
  }

  async createMonthlyPlan(insertPlan: InsertMonthlyPlan): Promise<MonthlyPlan> {
    const plan = {
      ...insertPlan,
      createdAt: new Date().toISOString(),
    };
    const result = await db.insert(monthlyPlans).values(plan).returning();
    return result[0];
  }

  async updateMonthlyPlan(id: string, data: Partial<MonthlyPlan>): Promise<MonthlyPlan | undefined> {
    const result = await db.update(monthlyPlans).set(data).where(eq(monthlyPlans.id, id)).returning();
    return result[0];
  }

  async deleteMonthlyPlan(id: string): Promise<boolean> {
    await db.delete(monthlyPlans).where(eq(monthlyPlans.id, id));
    return true;
  }

  async deleteMonthlyPlansByUser(userId: string): Promise<boolean> {
    await db.delete(monthlyPlans).where(eq(monthlyPlans.userId, userId));
    return true;
  }

  // Strategy Progress
  async getStrategyProgressByUser(userId: string): Promise<StrategyProgress | undefined> {
    const result = await db.select().from(strategyProgress).where(eq(strategyProgress.userId, userId));
    return result[0];
  }

  async createStrategyProgress(insertProgress: InsertStrategyProgress): Promise<StrategyProgress> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const progress: StrategyProgress = {
      id,
      userId: insertProgress.userId,
      learningStyle: insertProgress.learningStyle ?? null,
      distributedLevel: insertProgress.distributedLevel ?? 1,
      retrievalLevel: insertProgress.retrievalLevel ?? 1,
      elaborationLevel: insertProgress.elaborationLevel ?? 1,
      interleavedLevel: insertProgress.interleavedLevel ?? 1,
      concreteLevel: insertProgress.concreteLevel ?? 1,
      distributedPoints: insertProgress.distributedPoints ?? 0,
      retrievalPoints: insertProgress.retrievalPoints ?? 0,
      elaborationPoints: insertProgress.elaborationPoints ?? 0,
      interleavedPoints: insertProgress.interleavedPoints ?? 0,
      concretePoints: insertProgress.concretePoints ?? 0,
      totalCompletedBlocks: insertProgress.totalCompletedBlocks ?? 0,
      highFocusCompletedBlocks: insertProgress.highFocusCompletedBlocks ?? 0,
      consecutiveHighFocus: insertProgress.consecutiveHighFocus ?? 0,
      lastLevelUpDate: insertProgress.lastLevelUpDate ?? null,
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(strategyProgress).values(progress);
    return progress;
  }

  async updateStrategyProgress(userId: string, data: Partial<StrategyProgress>): Promise<StrategyProgress | undefined> {
    const updatedData = { ...data, updatedAt: new Date().toISOString() };
    await db.update(strategyProgress).set(updatedData).where(eq(strategyProgress.userId, userId));
    return await this.getStrategyProgressByUser(userId);
  }

  // Metacognition Checks
  async getMetacognitionChecksByUser(userId: string): Promise<MetacognitionCheck[]> {
    return await db.select().from(metacognitionChecks).where(eq(metacognitionChecks.userId, userId));
  }

  async getMetacognitionChecksBySubject(userId: string, subjectId: string): Promise<MetacognitionCheck[]> {
    return await db.select().from(metacognitionChecks).where(
      and(
        eq(metacognitionChecks.userId, userId),
        eq(metacognitionChecks.subjectId, subjectId)
      )
    );
  }

  async getMetacognitionCheckById(id: string): Promise<MetacognitionCheck | undefined> {
    const result = await db.select().from(metacognitionChecks).where(eq(metacognitionChecks.id, id));
    return result[0];
  }

  async createMetacognitionCheck(insertCheck: InsertMetacognitionCheck): Promise<MetacognitionCheck> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const check: MetacognitionCheck = {
      id,
      userId: insertCheck.userId,
      subjectId: insertCheck.subjectId ?? null,
      conceptName: insertCheck.conceptName,
      chapter: insertCheck.chapter ?? null,
      predictedScore: insertCheck.predictedScore,
      actualScore: insertCheck.actualScore ?? null,
      checkType: insertCheck.checkType,
      questionCount: insertCheck.questionCount ?? null,
      correctCount: insertCheck.correctCount ?? null,
      studyMethod: insertCheck.studyMethod ?? null,
      reflection: insertCheck.reflection ?? null,
      nextAction: insertCheck.nextAction ?? null,
      questions: (insertCheck.questions as MetacognitionQuestion[] | null) ?? null,
      isVerified: insertCheck.isVerified ?? 0,
      verifiedAt: null,
      createdAt: now,
    };
    await db.insert(metacognitionChecks).values(check);
    return check;
  }

  async updateMetacognitionCheck(id: string, data: Partial<MetacognitionCheck>): Promise<MetacognitionCheck | undefined> {
    await db.update(metacognitionChecks).set(data).where(eq(metacognitionChecks.id, id));
    return await this.getMetacognitionCheckById(id);
  }

  async deleteMetacognitionCheck(id: string): Promise<boolean> {
    await db.delete(metacognitionChecks).where(eq(metacognitionChecks.id, id));
    return true;
  }
}

export const storage = new DbStorage();
