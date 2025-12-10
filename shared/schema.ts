import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// 학생 테이블
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  studentNumber: text("student_number").notNull().unique(),
  className: text("class_name"),
  animalType1: text("animal_type_1"),
  animalType2: text("animal_type_2"),
  learningStyle: text("learning_style"),
  mbti: text("mbti"),
  animalType1Notes: text("animal_type_1_notes"),
  animalType2Notes: text("animal_type_2_notes"),
  learningStyleNotes: text("learning_style_notes"),
  mbtiNotes: text("mbti_notes"),
  group1: integer("group_1"),
  group2: integer("group_2"),
  testLink1: text("test_link_1"),
  testLink2: text("test_link_2"),
  learningTestLink: text("learning_test_link"),
  mbtiTestLink: text("mbti_test_link"),
});

// 동물 유형 테스트1 결과
export const animalTest1Results = pgTable("animal_test1_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  animalType: text("animal_type").notNull(),
  answers: jsonb("answers").notNull(),
  completedAt: text("completed_at").notNull(),
});

// 동물 유형 테스트2 결과
export const animalTest2Results = pgTable("animal_test2_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  animalType: text("animal_type").notNull(),
  answers: jsonb("answers").notNull(),
  completedAt: text("completed_at").notNull(),
});

// 학습법 분석 테스트 결과
export const learningStyleResults = pgTable("learning_style_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  learningStyle: text("learning_style").notNull(),
  answers: jsonb("answers").notNull(),
  scores: jsonb("scores").notNull(),
  strategyScores: jsonb("strategy_scores"),
  completedAt: text("completed_at").notNull(),
});

// MBTI 테스트 결과
export const mbtiTestResults = pgTable("mbti_test_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  mbtiType: text("mbti_type").notNull(),
  answers: jsonb("answers").notNull(),
  scores: jsonb("scores").notNull(),
  completedAt: text("completed_at").notNull(),
});

// 모둠 정보
export const groups = pgTable("groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  className: text("class_name").notNull(),
  testType: text("test_type").notNull(), // "test1" or "test2"
  groupNumber: integer("group_number").notNull(),
  compatibilityScore: numeric("compatibility_score"),
  memberDetails: jsonb("member_details"), // 각 모둠원별 상세 점수
  createdAt: text("created_at").notNull(),
});

// 모둠 활동 기록
export const groupActivities = pgTable("group_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupType: integer("group_type").notNull(), // 1 for group1, 2 for group2
  groupNumber: integer("group_number").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  activityDate: text("activity_date").notNull(),
  createdAt: text("created_at").notNull(),
});

// 모둠 활동 평가 (학생별)
export const activityEvaluations = pgTable("activity_evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  activityId: varchar("activity_id").notNull(),
  studentId: varchar("student_id").notNull(),
  score: integer("score"), // 점수 (선택 사항)
  comment: text("comment"), // 평가 코멘트
  evaluatedAt: text("evaluated_at").notNull(),
});

// 캘린더 태스크
export const calendarTasks = pgTable("calendar_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date").notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  category: text("category").default("기타"),
  color: text("color").default("#3b82f6"),
  isAllDay: integer("is_all_day").default(1),
  isRecurring: integer("is_recurring").default(0),
  recurringRule: text("recurring_rule"),
  recurringEndDate: text("recurring_end_date"),
  createdAt: text("created_at").notNull(),
  source: text("source").default("manual"),
  googleEventId: text("google_event_id"),
  isDday: integer("is_dday").default(0),
  scope: text("scope").default("personal"),
  groupId: text("group_id"),
});

// Google 연동 토큰
export const googleTokens = pgTable("google_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  expiryDate: text("expiry_date").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// 사용자 테이블 (Google 로그인)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  googleId: text("google_id").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  picture: text("picture"),
  createdAt: text("created_at").notNull(),
  lastLoginAt: text("last_login_at").notNull(),
});

// 사용자 설정 테이블
export const userSettings = pgTable("user_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  schoolLevel: text("school_level").default("high"),
  grade: integer("grade").default(1),
  schoolRegion: text("school_region"),
  schoolName: text("school_name"),
  className: text("class_name"),
  notificationEnabled: integer("notification_enabled").default(1),
  notificationLeadTime: integer("notification_lead_time").default(10),
  notificationSound: integer("notification_sound").default(1),
  updatedAt: text("updated_at").notNull(),
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({ id: true });
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettings.$inferSelect;

// 학사일정 테이블
export const academicEvents = pgTable("academic_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  eventType: text("event_type").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  description: text("description"),
  scope: text("scope").default("personal"),
  groupId: text("group_id"),
  createdAt: text("created_at").notNull(),
});

export const insertAcademicEventSchema = createInsertSchema(academicEvents).omit({ id: true, createdAt: true });
export type InsertAcademicEvent = z.infer<typeof insertAcademicEventSchema>;
export type AcademicEvent = typeof academicEvents.$inferSelect;

// 과목 테이블
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  color: text("color").default("#3b82f6"),
  icon: text("icon"),
  publisher: text("publisher"),
  author: text("author"),
  textbookName: text("textbook_name"),
  createdAt: text("created_at").notNull(),
});

// 시간표 테이블
export const timetable = pgTable("timetable", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id").notNull(),
  dayOfWeek: integer("day_of_week").notNull(),
  period: integer("period").default(1),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  room: text("room"),
  createdAt: text("created_at").notNull(),
});

// 할일 목록 테이블
export const studyTodos = pgTable("study_todos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id"),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date"),
  priority: text("priority").default("medium"),
  isCompleted: integer("is_completed").default(0),
  completedAt: text("completed_at"),
  createdAt: text("created_at").notNull(),
});

// 학습 기록 테이블
export const studyRecords = pgTable("study_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id").notNull(),
  studyDate: text("study_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  duration: integer("duration").notNull(),
  notes: text("notes"),
  rating: integer("rating"),
  createdAt: text("created_at").notNull(),
});

// 사용자 통합 테스트 결과 테이블
export const userTestResults = pgTable("user_test_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  animalType1: text("animal_type_1"),
  animalType2: text("animal_type_2"),
  learningStyle: text("learning_style"),
  mbtiType: text("mbti_type"),
  visualScore: integer("visual_score"),
  auditoryScore: integer("auditory_score"),
  kinestheticScore: integer("kinesthetic_score"),
  readingScore: integer("reading_score"),
  completedAt: text("completed_at").notNull(),
  createdAt: text("created_at").notNull(),
});

// 주차별 학습 내용 테이블
export const weeklyContents = pgTable("weekly_contents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").notNull(),
  semester: text("semester").notNull(),
  week: integer("week").notNull(),
  weekLabel: text("week_label"),
  dateRange: text("date_range"),
  title: text("title").notNull(),
  content: text("content"),
  objectives: text("objectives"),
  resources: text("resources"),
  createdAt: text("created_at").notNull(),
});

// 일일 계획 테이블
export const dailyPlans = pgTable("daily_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  planDate: text("plan_date").notNull(),
  top3Tasks: jsonb("top3_tasks"),
  bufferStart: text("buffer_start"),
  bufferEnd: text("buffer_end"),
  bufferNote: text("buffer_note"),
  createdAt: text("created_at").notNull(),
});

// 시간 블록 테이블 (구체적인 학습 활동)
export const timeBlocks = pgTable("time_blocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  dailyPlanId: varchar("daily_plan_id"),
  subjectId: varchar("subject_id"),
  blockDate: text("block_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  title: text("title").notNull(),
  mission: text("mission"),
  isBuffer: integer("is_buffer").default(0),
  isCompleted: integer("is_completed").default(0),
  actualStartTime: text("actual_start_time"),
  actualEndTime: text("actual_end_time"),
  completedAmount: text("completed_amount"),
  difficulty: text("difficulty"),
  focusLevel: integer("focus_level"),
  distractions: text("distractions"),
  nextSteps: text("next_steps"),
  completedAt: text("completed_at"),
  strategyType: text("strategy_type"),
  strategyLevel: integer("strategy_level"),
  learningStyleType: text("learning_style_type"),
  createdAt: text("created_at").notNull(),
});

// 학습 회고 테이블 (일일/주간)
export const reflections = pgTable("reflections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  reflectionType: text("reflection_type").notNull(),
  reflectionDate: text("reflection_date").notNull(),
  weekNumber: integer("week_number"),
  goodPoints: text("good_points"),
  improvements: text("improvements"),
  tomorrowChanges: text("tomorrow_changes"),
  bestMethod: text("best_method"),
  timeWasters: text("time_wasters"),
  insights: text("insights"),
  createdAt: text("created_at").notNull(),
});

// 분산 복습 예약 테이블
export const reviewSchedules = pgTable("review_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id"),
  originalDate: text("original_date").notNull(),
  originalContent: text("original_content").notNull(),
  reviewType: text("review_type").notNull(),
  scheduledDate: text("scheduled_date").notNull(),
  reviewContent: text("review_content"),
  isCompleted: integer("is_completed").default(0),
  completedAt: text("completed_at"),
  createdAt: text("created_at").notNull(),
});

// 월간 계획 테이블
export const monthlyPlans = pgTable("monthly_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  yearMonth: text("year_month").notNull(), // "2025-03" 형식
  goals: jsonb("goals"), // 월간 목표 배열
  focusAreas: jsonb("focus_areas"), // 집중 영역
  examSchedule: jsonb("exam_schedule"), // 시험 일정
  weeklyFocus: jsonb("weekly_focus"), // 주차별 중점 사항
  notes: text("notes"), // 메모
  createdAt: text("created_at").notNull(),
});

// 메타인지 체크 테이블
// 메타인지 확인 문제 타입
export type MetacognitionQuestion = {
  difficulty: "상" | "중" | "하";
  prompt: string;
  format: "short-answer" | "multiple-choice";
  options?: string[];
  answerKey: string;
  explanation?: string;
};

export const metacognitionChecks = pgTable("metacognition_checks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id"),
  conceptName: text("concept_name").notNull(),
  chapter: text("chapter"),
  predictedScore: integer("predicted_score").notNull(), // 1-5 (자신감 예측)
  actualScore: integer("actual_score"), // 1-5 (실제 테스트 결과)
  checkType: text("check_type").notNull(), // "self-check", "quiz", "practice", "exam"
  questionCount: integer("question_count"), // 문제 수
  correctCount: integer("correct_count"), // 맞은 개수
  studyMethod: text("study_method"), // 사용한 학습 방법
  reflection: text("reflection"), // 학습 후 성찰
  nextAction: text("next_action"), // 다음 액션 플랜
  questions: jsonb("questions").$type<MetacognitionQuestion[]>(), // 상/중/하 확인 문제
  isVerified: integer("is_verified").default(0), // 실제 확인 완료 여부
  verifiedAt: text("verified_at"),
  createdAt: text("created_at").notNull(),
});

// 학습 전략 진행도 테이블
export const strategyProgress = pgTable("strategy_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  learningStyle: text("learning_style"), // Visual, Auditory, Kinesthetic, ReadingWriting
  // 5가지 학습 전략별 레벨 (1-5)
  distributedLevel: integer("distributed_level").default(1), // 분산학습
  retrievalLevel: integer("retrieval_level").default(1), // 인출연습
  elaborationLevel: integer("elaboration_level").default(1), // 정교화
  interleavedLevel: integer("interleaved_level").default(1), // 교차학습
  concreteLevel: integer("concrete_level").default(1), // 구체적 예시
  // 레벨업을 위한 포인트 추적
  distributedPoints: integer("distributed_points").default(0),
  retrievalPoints: integer("retrieval_points").default(0),
  elaborationPoints: integer("elaboration_points").default(0),
  interleavedPoints: integer("interleaved_points").default(0),
  concretePoints: integer("concrete_points").default(0),
  // 전체 완료 블록 수 및 고집중 완료 수
  totalCompletedBlocks: integer("total_completed_blocks").default(0),
  highFocusCompletedBlocks: integer("high_focus_completed_blocks").default(0),
  consecutiveHighFocus: integer("consecutive_high_focus").default(0),
  lastLevelUpDate: text("last_level_up_date"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// Insert Schemas
export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  testLink1: true,
  testLink2: true,
  learningTestLink: true,
  mbtiTestLink: true,
  group1: true,
  group2: true,
});

export const insertAnimalTest1ResultSchema = createInsertSchema(animalTest1Results).omit({
  id: true,
  completedAt: true,
});

export const insertAnimalTest2ResultSchema = createInsertSchema(animalTest2Results).omit({
  id: true,
  completedAt: true,
});

export const insertLearningStyleResultSchema = createInsertSchema(learningStyleResults).omit({
  id: true,
  completedAt: true,
});

export const insertMbtiTestResultSchema = createInsertSchema(mbtiTestResults).omit({
  id: true,
  completedAt: true,
});

export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  createdAt: true,
});

export const insertGroupActivitySchema = createInsertSchema(groupActivities).omit({
  id: true,
  createdAt: true,
});

export const insertActivityEvaluationSchema = createInsertSchema(activityEvaluations).omit({
  id: true,
  evaluatedAt: true,
});

export const insertCalendarTaskSchema = createInsertSchema(calendarTasks).omit({
  id: true,
  createdAt: true,
  source: true,
  googleEventId: true,
});

export const insertGoogleTokenSchema = createInsertSchema(googleTokens).omit({
  id: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});

export const insertTimetableSchema = createInsertSchema(timetable).omit({
  id: true,
  createdAt: true,
});

export const insertStudyTodoSchema = createInsertSchema(studyTodos).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertStudyRecordSchema = createInsertSchema(studyRecords).omit({
  id: true,
  createdAt: true,
});

export const insertUserTestResultSchema = createInsertSchema(userTestResults).omit({
  id: true,
  createdAt: true,
});

export const insertWeeklyContentSchema = createInsertSchema(weeklyContents).omit({
  id: true,
  createdAt: true,
});

export const updateWeeklyContentSchema = insertWeeklyContentSchema.omit({ subjectId: true }).partial();

export const insertDailyPlanSchema = createInsertSchema(dailyPlans).omit({
  id: true,
  createdAt: true,
});

export const insertTimeBlockSchema = createInsertSchema(timeBlocks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertReflectionSchema = createInsertSchema(reflections).omit({
  id: true,
  createdAt: true,
});

export const insertReviewScheduleSchema = createInsertSchema(reviewSchedules).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertMonthlyPlanSchema = createInsertSchema(monthlyPlans).omit({
  id: true,
  createdAt: true,
});

export const insertStrategyProgressSchema = createInsertSchema(strategyProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMetacognitionCheckSchema = createInsertSchema(metacognitionChecks).omit({
  id: true,
  createdAt: true,
  verifiedAt: true,
});

// Types
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type AnimalTest1Result = typeof animalTest1Results.$inferSelect;
export type InsertAnimalTest1Result = z.infer<typeof insertAnimalTest1ResultSchema>;
export type AnimalTest2Result = typeof animalTest2Results.$inferSelect;
export type InsertAnimalTest2Result = z.infer<typeof insertAnimalTest2ResultSchema>;
export type LearningStyleResult = typeof learningStyleResults.$inferSelect;
export type InsertLearningStyleResult = z.infer<typeof insertLearningStyleResultSchema>;
export type MbtiTestResult = typeof mbtiTestResults.$inferSelect;
export type InsertMbtiTestResult = z.infer<typeof insertMbtiTestResultSchema>;
export type Group = typeof groups.$inferSelect;
export type InsertGroup = z.infer<typeof insertGroupSchema>;
export type GroupActivity = typeof groupActivities.$inferSelect;
export type InsertGroupActivity = z.infer<typeof insertGroupActivitySchema>;
export type ActivityEvaluation = typeof activityEvaluations.$inferSelect;
export type InsertActivityEvaluation = z.infer<typeof insertActivityEvaluationSchema>;
export type CalendarTask = typeof calendarTasks.$inferSelect;
export type InsertCalendarTask = z.infer<typeof insertCalendarTaskSchema>;
export type GoogleToken = typeof googleTokens.$inferSelect;
export type InsertGoogleToken = z.infer<typeof insertGoogleTokenSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Timetable = typeof timetable.$inferSelect;
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
export type StudyTodo = typeof studyTodos.$inferSelect;
export type InsertStudyTodo = z.infer<typeof insertStudyTodoSchema>;
export type StudyRecord = typeof studyRecords.$inferSelect;
export type InsertStudyRecord = z.infer<typeof insertStudyRecordSchema>;
export type UserTestResult = typeof userTestResults.$inferSelect;
export type InsertUserTestResult = z.infer<typeof insertUserTestResultSchema>;
export type WeeklyContent = typeof weeklyContents.$inferSelect;
export type InsertWeeklyContent = z.infer<typeof insertWeeklyContentSchema>;
export type UpdateWeeklyContent = z.infer<typeof updateWeeklyContentSchema>;
export type DailyPlan = typeof dailyPlans.$inferSelect;
export type InsertDailyPlan = z.infer<typeof insertDailyPlanSchema>;
export type TimeBlock = typeof timeBlocks.$inferSelect;
export type InsertTimeBlock = z.infer<typeof insertTimeBlockSchema>;
export type Reflection = typeof reflections.$inferSelect;
export type InsertReflection = z.infer<typeof insertReflectionSchema>;
export type ReviewSchedule = typeof reviewSchedules.$inferSelect;
export type InsertReviewSchedule = z.infer<typeof insertReviewScheduleSchema>;
export type MonthlyPlan = typeof monthlyPlans.$inferSelect;
export type InsertMonthlyPlan = z.infer<typeof insertMonthlyPlanSchema>;
export type StrategyProgress = typeof strategyProgress.$inferSelect;
export type InsertStrategyProgress = z.infer<typeof insertStrategyProgressSchema>;
export type MetacognitionCheck = typeof metacognitionChecks.$inferSelect;
export type InsertMetacognitionCheck = z.infer<typeof insertMetacognitionCheckSchema>;

// 동물 유형 정의 (테스트1)
export const animalTypes = [
  { 
    id: "lion", 
    name: "사자", 
    emoji: "🦁", 
    description: "리더십이 강하고 결단력이 있어요",
    goodWith: ["owl", "dolphin"],
    avoidWith: ["lion"],
  },
  { 
    id: "dolphin", 
    name: "돌고래", 
    emoji: "🐬", 
    description: "사교적이고 친구들과 함께하는 것을 좋아해요",
    goodWith: ["elephant", "lion"],
    avoidWith: ["owl"],
  },
  { 
    id: "owl", 
    name: "올빼미", 
    emoji: "🦉", 
    description: "신중하고 분석적이며 계획적이에요",
    goodWith: ["lion", "elephant"],
    avoidWith: ["dolphin"],
  },
  { 
    id: "elephant", 
    name: "코끼리", 
    emoji: "🐘", 
    description: "차분하고 배려심이 많아요",
    goodWith: ["dolphin", "owl"],
    avoidWith: ["elephant"],
  },
] as const;

// 동물 유형 정의 (테스트2 - 9가지 유형)
export const animalTypes2 = [
  { 
    id: "tiger", 
    name: "호랑이", 
    emoji: "🐯", 
    type: "보스형",
    profession: "도전전문가",
    description: "솔직함, 추진력, 주도적, 자신감, 결단력",
    features: ["추진력 있는", "주도적인", "도전적인", "결단력 있는", "통솔력 있는", "카리스마 있는"],
    jobs: "대통령, CEO",
    warning: "다들 나같지는 않아요",
    goodWith: ["owl2", "deer"],
    avoidWith: ["tiger", "eagle"],
    teamGuidelines: [
      "호랑이끼리, 호랑이–공작새: 말투를 조금만 부드럽게, 통보보다 설명하기",
      "호랑이–사슴/강아지: '빨리해'보다는 '어려운 점 있어?'라고 속도 조절"
    ],
    personalTips: [
      "결정은 빠르게 하되, 일방적 통보가 되지 않도록 의견을 먼저 듣기",
      "실수나 오해가 생겼을 때 먼저 풀어주기"
    ],
  },
  { 
    id: "elephant2", 
    name: "코끼리", 
    emoji: "🐘", 
    type: "화합가형",
    profession: "조정전문가",
    description: "이해심, 수용적, 포용력, 조화력, 푸근함",
    features: ["평화로운", "여유로운", "안정적인", "주변에 공평한", "인내심 강한", "갈등을 조정하는"],
    jobs: "외교관, 상담가",
    warning: "내 고민도 말해봐요",
    goodWith: ["dog", "deer"],
    avoidWith: ["elephant2", "peacock"],
    teamGuidelines: [
      "코끼리–원숭이: 즉흥 아이디어를 무시하지 말고, 언제까지 어떻게 할지 같이 정하기",
      "코끼리–독수리/호랑이: 사람도 중요하지만, 마감과 목표도 함께 점검하기"
    ],
    personalTips: [
      "갈등을 무조건 피하려 하지 말고, 필요할 때는 방향을 분명히 정해주기"
    ],
  },
  { 
    id: "cow", 
    name: "소", 
    emoji: "🐮", 
    type: "개혁가형",
    profession: "개혁전문가",
    description: "원칙적, 도덕성, 책임감, 청결, 완벽주의",
    features: ["규칙 잘지키는", "모범적인", "정확한", "책임감 있는", "의무를 다하는", "기본에 충실한"],
    jobs: "공무원, 개혁가",
    warning: "다른 사람들에 대해서 조금만 봐주세요",
    goodWith: ["deer", "owl2"],
    avoidWith: ["cow", "monkey"],
    teamGuidelines: [
      "소–원숭이/공작새: 규칙이 필요한 이유를 설명하고, 어느 정도 유연성도 허용하기",
      "소–호랑이: 빠른 결정이 필요한 일과 검토가 필요한 일을 미리 구분해 두기"
    ],
    personalTips: [
      "완벽주의에 매이지 말고, 80%라도 먼저 해보는 태도 갖기",
      "기준을 절대화하지 말고, 다른 사람의 기준도 존중하기"
    ],
  },
  { 
    id: "dog", 
    name: "강아지", 
    emoji: "🐶", 
    type: "협력가형",
    profession: "봉사전문가",
    description: "이타심, 친절함, 상냥함, 배려심, 봉사심",
    features: ["정이 많은", "관계 지향적인", "칭찬을 잘하는", "배려심 있는", "도움을 잘 주는", "친절한"],
    jobs: "교사, 봉사자",
    warning: "때론 일탈해도 됩니다. 할말 해도 되요",
    goodWith: ["elephant2", "peacock"],
    avoidWith: ["owl2", "tiger"],
    teamGuidelines: [
      "강아지–독수리/호랑이: 힘들어도 '괜찮아'할 수 있으니 표정을 보고 한 번 더 물어보기",
      "강아지–공작새/원숭이: 분위기만 좋고 마감이 밀리지 않게 중간 점검하기"
    ],
    personalTips: [
      "부탁을 다 떠안지 말고, 힘들면 '지금은 어렵다'고 말하는 연습하기",
      "자신의 의견도 한 번은 분명하게 말해보기"
    ],
  },
  { 
    id: "eagle", 
    name: "독수리", 
    emoji: "🦅", 
    type: "성취가형",
    profession: "성공전문가",
    description: "효율 및 능률적, 전략적, 성공지향, 임기응변",
    features: ["성공을 중시하는", "목표 지향적", "기회를 놓치지 않는", "효율적인", "설득력 있는", "경쟁을 즐기는"],
    jobs: "리더",
    warning: "약자를 배려해주세요",
    goodWith: ["monkey", "peacock"],
    avoidWith: ["tiger", "cow"],
    teamGuidelines: [
      "독수리–사람중심형(강아지/코끼리): 점수뿐 아니라 팀 분위기도 목표로 설정하기",
      "독수리–원숭이/공작새: 아이디어를 바로 자르지 말고, 실현 가능한 안을 함께 고르기"
    ],
    personalTips: [
      "성과만 보다가 사람 마음을 놓치지 않기",
      "피드백할 때 노력 인정 + 개선점 제시를 함께 하기"
    ],
  },
  { 
    id: "peacock", 
    name: "공작새", 
    emoji: "🦚", 
    type: "예술가형",
    profession: "창조전문가",
    description: "창조적, 독특함, 개성, 우아함, 세련미",
    features: ["특별함을 가진", "창조력 있는", "자유로운", "자연스러운", "개성 있는", "감성적인"],
    jobs: "연예인, 예술가",
    warning: "규칙을 준수해 주세요",
    goodWith: ["dog", "eagle"],
    avoidWith: ["elephant2", "deer"],
    teamGuidelines: [
      "공작새–소/독수리: 서로를 무시한다고 느끼지 않도록 존중 표현을 의식적으로 하기",
      "공작새–사슴: 공적인 자리에서는 감정 표현 강도를 조금 줄이기"
    ],
    personalTips: [
      "아이디어만 내고 책임은 회피하지 않기",
      "비판을 '나에 대한 공격'이 아니라 아이디어를 발전시키는 과정으로 받아들이기"
    ],
  },
  { 
    id: "owl2", 
    name: "부엉이", 
    emoji: "🦉", 
    type: "탐구가형",
    profession: "연구전문가",
    description: "논리적, 이성적, 통찰력, 분석력, 현명함",
    features: ["통찰력 있는", "분석적인", "집중력 있는", "수집·정리 잘하는", "독립적인", "꾸준히 관찰하는"],
    jobs: "교수, 학자",
    warning: "농담을 해봅시다. 때론 놀아요",
    goodWith: ["tiger", "cow"],
    avoidWith: ["dog", "monkey"],
    teamGuidelines: [
      "부엉이–호랑이/독수리: 분석만 하다 결정이 늦어지지 않게, 기한을 정하고 결론 내기",
      "부엉이–원숭이/공작새: 엉뚱한 아이디어도 먼저 듣고 장점/위험을 함께 분석해 보기"
    ],
    personalTips: [
      "과도한 비판이 사람을 위축시킬 수 있음을 기억하기",
      "완벽한 정보만 기다리지 말고 일정 수준에서 시작해 보기"
    ],
  },
  { 
    id: "deer", 
    name: "사슴", 
    emoji: "🦌", 
    type: "모범생형",
    profession: "노력전문가",
    description: "헌신적, 신중함, 성실함, 준비성, 안전성",
    features: ["신중한", "안전을 중시하는", "거듭 확인하는", "절제·조절하는", "성실한", "신뢰받는"],
    jobs: "회사원",
    warning: "휴식이 필요해요",
    goodWith: ["cow", "elephant2"],
    avoidWith: ["peacock", "monkey"],
    teamGuidelines: [
      "사슴–호랑이/독수리: 강한 압박보다는 구체적인 도움과 지지를 함께 주기",
      "사슴–원숭이: 사슴은 계획, 원숭이는 분위기와 실행을 맡는 등 역할을 명확히 나누기"
    ],
    personalTips: [
      "작은 실수에도 과도하게 걱정하지 말기",
      "불편할 때 초기에 부드럽게 표현하는 연습하기"
    ],
  },
  { 
    id: "monkey", 
    name: "원숭이", 
    emoji: "🐵", 
    type: "모험가형",
    profession: "모험전문가",
    description: "새로움, 재미, 신속함, 다재다능, 쾌활함",
    features: ["재미있는", "활발한", "호기심 강한", "창의적인", "유쾌한", "다재다능한"],
    jobs: "모험가",
    warning: "공부도 좀 합시다",
    goodWith: ["eagle", "tiger"],
    avoidWith: ["cow", "deer", "owl2"],
    teamGuidelines: [
      "원숭이–소/부엉이: 최소한 마감 시간과 할 일을 함께 정해 놓기",
      "원숭이–사슴/코끼리: 장난과 농담의 강도를 조절하고, 불편해 보이면 즉시 멈추기"
    ],
    personalTips: [
      "재미만 추구하다 중요한 일을 미루지 않기",
      "아이디어 중 하나는 끝까지 책임져 보는 경험 쌓기"
    ],
  },
] as const;

// 학습 스타일 정의
export const learningStyles = [
  { id: "visual", name: "시각형", emoji: "👁️", description: "그림, 도표, 영상으로 학습하는 것을 선호해요" },
  { id: "auditory", name: "청각형", emoji: "👂", description: "듣고 말하며 학습하는 것을 선호해요" },
  { id: "kinesthetic", name: "실천형", emoji: "✋", description: "직접 해보고 경험하며 학습하는 것을 선호해요" },
  { id: "reading", name: "읽기/쓰기형", emoji: "📚", description: "읽고 쓰며 학습하는 것을 선호해요" },
  { id: "unknown", name: "미결정", emoji: "❓", description: "충분한 학습 습관이 형성되지 않아 스타일을 파악하기 어려워요" },
] as const;

// MBTI 테스트 질문 (각 차원당 3문항, 총 12문항 - 5단계 척도)
export const mbtiQuestions = [
  // E vs I (외향 vs 내향)
  { id: 1, axis: "EI", leftType: "E", rightType: "I", question: "새로운 사람을 만날 때 나는", leftText: "먼저 다가가서 말을 건다", rightText: "상대방이 먼저 말을 걸 때까지 기다린다" },
  { id: 2, axis: "EI", leftType: "E", rightType: "I", question: "주말에 나는", leftText: "친구들과 함께 시간을 보내는 것을 좋아한다", rightText: "혼자만의 시간을 갖는 것을 좋아한다" },
  { id: 3, axis: "EI", leftType: "E", rightType: "I", question: "그룹 프로젝트에서 나는", leftText: "적극적으로 의견을 말하고 주도한다", rightText: "조용히 듣고 필요할 때만 말한다" },
  
  // S vs N (감각 vs 직관)
  { id: 4, axis: "SN", leftType: "S", rightType: "N", question: "새로운 것을 배울 때 나는", leftText: "구체적인 예시와 사실이 중요하다", rightText: "전체적인 개념과 의미가 중요하다" },
  { id: 5, axis: "SN", leftType: "S", rightType: "N", question: "문제를 풀 때 나는", leftText: "경험하고 배운 방법대로 푼다", rightText: "새로운 방법을 시도해본다" },
  { id: 6, axis: "SN", leftType: "S", rightType: "N", question: "미래에 대해 생각할 때", leftText: "현재의 사실을 바탕으로 계획한다", rightText: "여러 가능성을 상상한다" },
  
  // T vs F (사고 vs 감정)
  { id: 7, axis: "TF", leftType: "T", rightType: "F", question: "친구가 고민을 말할 때 나는", leftText: "문제를 분석하고 해결 방법을 제시한다", rightText: "공감하고 위로해준다" },
  { id: 8, axis: "TF", leftType: "T", rightType: "F", question: "결정을 내릴 때 나는", leftText: "논리적으로 생각하고 판단한다", rightText: "사람들의 감정을 먼저 고려한다" },
  { id: 9, axis: "TF", leftType: "T", rightType: "F", question: "팀에서 갈등이 생겼을 때", leftText: "공정하게 규칙대로 해결한다", rightText: "모두의 마음이 상하지 않게 해결한다" },
  
  // J vs P (판단 vs 인식)
  { id: 10, axis: "JP", leftType: "J", rightType: "P", question: "숙제나 과제를 할 때 나는", leftText: "미리 계획을 세워서 한다", rightText: "그때그때 하고 싶을 때 한다" },
  { id: 11, axis: "JP", leftType: "J", rightType: "P", question: "여행을 갈 때 나는", leftText: "미리 모든 것을 예약하고 계획한다", rightText: "가서 즉흥적으로 결정한다" },
  { id: 12, axis: "JP", leftType: "J", rightType: "P", question: "마감 기한이 있을 때", leftText: "여유 있게 미리 끝낸다", rightText: "마감 직전에 집중해서 한다" },
] as const;

// 5단계 척도 라벨
export const mbtiScaleLabels = [
  { value: 1, label: "매우 왼쪽" },
  { value: 2, label: "약간 왼쪽" },
  { value: 3, label: "중립" },
  { value: 4, label: "약간 오른쪽" },
  { value: 5, label: "매우 오른쪽" },
] as const;

// 동물 유형 테스트 1 질문 (5문항)
export const animalTest1Questions = [
  {
    id: 1,
    question: "친구들과 놀 때 나는?",
    options: [
      { value: "lion", label: "내가 게임이나 놀이를 정하고 주도해요" },
      { value: "dolphin", label: "친구들과 함께 즐겁게 놀아요" },
      { value: "owl", label: "어떤 놀이를 할지 신중하게 생각해요" },
      { value: "elephant", label: "친구들이 하자는 대로 따라가요" },
    ],
  },
  {
    id: 2,
    question: "새로운 것을 배울 때 나는?",
    options: [
      { value: "lion", label: "빨리 배워서 다른 사람에게 알려주고 싶어요" },
      { value: "dolphin", label: "친구들과 함께 배우면 더 재미있어요" },
      { value: "owl", label: "차근차근 완벽하게 이해하고 싶어요" },
      { value: "elephant", label: "천천히 내 속도에 맞춰 배워요" },
    ],
  },
  {
    id: 3,
    question: "문제가 생겼을 때 나는?",
    options: [
      { value: "lion", label: "빠르게 결정하고 해결해요" },
      { value: "dolphin", label: "친구들과 이야기하며 해결 방법을 찾아요" },
      { value: "owl", label: "여러 가지 방법을 생각해본 후 결정해요" },
      { value: "elephant", label: "시간을 두고 천천히 생각해요" },
    ],
  },
  {
    id: 4,
    question: "팀 프로젝트를 할 때 나는?",
    options: [
      { value: "lion", label: "리더가 되어 팀을 이끌고 싶어요" },
      { value: "dolphin", label: "팀원들과 소통하며 함께 만들어가요" },
      { value: "owl", label: "계획을 세우고 체계적으로 진행해요" },
      { value: "elephant", label: "맡은 역할을 성실하게 수행해요" },
    ],
  },
  {
    id: 5,
    question: "친구가 고민을 얘기할 때 나는?",
    options: [
      { value: "lion", label: "해결 방법을 바로 제시해요" },
      { value: "dolphin", label: "공감하며 함께 이야기를 나눠요" },
      { value: "owl", label: "상황을 분석하고 조언을 해줘요" },
      { value: "elephant", label: "조용히 들어주고 위로해줘요" },
    ],
  },
] as const;

// 학습 스타일 테스트 질문 (6문항 - VARK 기본)
export const learningStyleQuestions = [
  {
    id: 1,
    question: "새로운 내용을 공부할 때 가장 좋은 방법은?",
    options: [
      { value: "visual", label: "그림, 도표, 영상을 보면서 공부해요" },
      { value: "auditory", label: "설명을 듣거나 소리 내어 읽으면서 공부해요" },
      { value: "kinesthetic", label: "직접 해보면서 공부해요" },
      { value: "reading", label: "책이나 자료를 읽으면서 공부해요" },
    ],
  },
  {
    id: 2,
    question: "수업 시간에 가장 집중이 잘 될 때는?",
    options: [
      { value: "visual", label: "선생님이 칠판에 그림이나 표를 그릴 때" },
      { value: "auditory", label: "선생님의 설명을 들을 때" },
      { value: "kinesthetic", label: "직접 실험이나 활동을 할 때" },
      { value: "reading", label: "교과서나 프린트를 읽을 때" },
    ],
  },
  {
    id: 3,
    question: "중요한 내용을 기억하기 위해 나는?",
    options: [
      { value: "visual", label: "형광펜으로 표시하거나 그림을 그려요" },
      { value: "auditory", label: "소리 내어 읽거나 녹음해서 들어요" },
      { value: "kinesthetic", label: "직접 써보거나 몸으로 표현해요" },
      { value: "reading", label: "여러 번 읽고 요약해요" },
    ],
  },
  {
    id: 4,
    question: "시험 공부를 할 때 나는?",
    options: [
      { value: "visual", label: "마인드맵이나 도표를 만들어요" },
      { value: "auditory", label: "친구들과 서로 설명해줘요" },
      { value: "kinesthetic", label: "문제를 직접 풀면서 공부해요" },
      { value: "reading", label: "노트를 정리하고 반복해서 읽어요" },
    ],
  },
  {
    id: 5,
    question: "가장 재미있는 수업 방식은?",
    options: [
      { value: "visual", label: "영상이나 사진 자료를 보는 수업" },
      { value: "auditory", label: "토론하거나 발표하는 수업" },
      { value: "kinesthetic", label: "실험이나 만들기 활동 수업" },
      { value: "reading", label: "책이나 자료를 읽고 분석하는 수업" },
    ],
  },
  {
    id: 6,
    question: "복습을 할 때 나는?",
    options: [
      { value: "visual", label: "그림이나 표를 다시 그려봐요" },
      { value: "auditory", label: "누군가에게 설명하듯이 말해봐요" },
      { value: "kinesthetic", label: "문제를 다시 풀어봐요" },
      { value: "reading", label: "노트를 다시 읽어봐요" },
    ],
  },
] as const;

// MBTI 16가지 유형 정의
export const mbtiTypes = [
  { 
    id: "ISTJ", 
    name: "청렴 실무형", 
    description: "사실을 중시하고 신뢰할 수 있는 현실주의자",
    strengths: "책임감, 꼼꼼함, 충실함",
    weaknesses: "융통성 부족, 감정 표현 서툼",
    goodWith: ["ESTJ", "ISFJ", "INTJ", "ISTP"],
    avoidWith: ["ENFP", "ENTP", "ESFP"],
    teamGuidelines: [
      "N/F형과는 근거와 이유를 함께 설명해 주기",
      "E형과는 신중함이 '느림'이 아니라는 점을 이해하기"
    ],
    personalTips: [
      "규칙과 원칙을 사람 비판으로 연결하지 않기",
      "완벽하지 않아도 일단 진행해 보는 경험 쌓기"
    ],
  },
  { 
    id: "ISFJ", 
    name: "배려 실무형", 
    description: "헌신적이고 따뜻한 수호자",
    strengths: "헌신적, 관찰력, 실용적",
    weaknesses: "자기주장 약함, 변화 거부",
    goodWith: ["ESFJ", "ISTJ", "ISFP"],
    avoidWith: ["ENTP", "ESTP", "ENTJ"],
    teamGuidelines: [
      "T형과는 비판이 공격이 아니라는 점을 설명하고 표현을 부드럽게 하기",
      "E형과는 속으로만 참지 말고 의견을 꺼낼 기회를 주기"
    ],
    personalTips: [
      "부탁을 모두 떠안지 말고 거절 연습하기",
      "불편한 점을 초기에 부드럽게 표현하기"
    ],
  },
  { 
    id: "INFJ", 
    name: "통찰 조정형", 
    description: "고요하고 신비로운 이상주의자",
    strengths: "통찰력, 이타적, 창의적",
    weaknesses: "완벽주의, 번아웃",
    goodWith: ["ENFP", "ENFJ", "INFP", "INTJ"],
    avoidWith: ["ESTP", "ESTJ", "ESFP"],
    teamGuidelines: [
      "T,J형과는 '왜 중요한지(가치)'를 공유해 주면 동기 상승",
      "E형과는 혼자 생각 정리할 시간도 필요하다는 점 이해하기"
    ],
    personalTips: [
      "머릿속 계획만 하다 실행이 늦어지지 않도록 주의",
      "공감을 못 받았다고 너무 빨리 실망하지 않기"
    ],
  },
  { 
    id: "INTJ", 
    name: "전략 설계형", 
    description: "상상력이 풍부하고 전략적인 사고를 하는 유형",
    strengths: "독립적, 창의적, 분석적",
    weaknesses: "지나치게 비판적, 감정 표현 서툼",
    goodWith: ["ENFP", "ENTP", "ISTJ", "INTP"],
    avoidWith: ["ESFP", "ENFP", "ESFJ"],
    teamGuidelines: [
      "F형의 감정도 중요한 데이터임을 인정하는 말 한 줄",
      "E형과는 계획뿐 아니라 진행 상황도 공유하기"
    ],
    personalTips: [
      "'내가 가장 논리적이다'라는 태도를 줄이고, 피드백을 부드럽게 하기",
      "칭찬과 인정 + 개선점을 함께 전하는 연습하기"
    ],
  },
  { 
    id: "ISTP", 
    name: "문제 해결형", 
    description: "대담하고 실용적인 실험가",
    strengths: "논리적, 실용적, 유연함",
    weaknesses: "무뚝뚝함, 위험 추구",
    goodWith: ["ESTP", "ISTJ", "INTP"],
    avoidWith: ["ENFJ", "ESFJ", "INFJ", "INFP"],
    teamGuidelines: [
      "F형과는 문제 해결 전에 감정 인정 멘트를 한 줄이라도 넣기",
      "J형과는 마감과 계획 준수에 대해 미리 합의하기"
    ],
    personalTips: [
      "무덤덤함이 '관심 없음'으로 보일 수 있음을 기억하기",
      "말 없이 혼자 처리하지 말고 진행 상황을 공유하기"
    ],
  },
  { 
    id: "ISFP", 
    name: "온화 예술형", 
    description: "유연하고 매력적인 예술가",
    strengths: "예술적, 호기심, 유연함",
    weaknesses: "스트레스에 약함, 장기계획 어려움",
    goodWith: ["ESFP", "ISFJ", "INFP", "ENFP"],
    avoidWith: ["ENTJ", "ESTJ", "INTJ"],
    teamGuidelines: [
      "J/T형과는 자유와 감각을 인정하되 최소 할 일 목록은 합의하기",
      "I형과는 조용하다고 의견이 없는 건 아니라는 점을 기억하기"
    ],
    personalTips: [
      "갈등을 피하다가 본인만 손해 보는 패턴 주의",
      "나에게 편한 방식과 싫은 방식을 최소한 한 번은 말해주기"
    ],
  },
  { 
    id: "INFP", 
    name: "이상주의 공감형", 
    description: "항상 선을 행할 준비가 되어있는 부드러운 이상주의자",
    strengths: "창의적, 개방적, 이상주의",
    weaknesses: "지나치게 이상적, 자기비판적",
    goodWith: ["ENFP", "INFJ", "ENFJ", "INTP"],
    avoidWith: ["ESTJ", "ISTJ", "ESTP"],
    teamGuidelines: [
      "J/T형과는 '왜 이 일이 의미 있는지'를 설명해 주기",
      "E형과는 생각 정리 시간을 조금 주고 재촉은 줄이기"
    ],
    personalTips: [
      "이상과 현실 사이에서 회피·미루기가 생기지 않도록 주의",
      "비판을 '나에 대한 거부'가 아니라 작업 개선 과정으로 보기"
    ],
  },
  { 
    id: "INTP", 
    name: "논리 탐구형", 
    description: "새로운 지식을 끊임없이 탐구하는 혁신가",
    strengths: "논리적, 창의적, 열린 마음",
    weaknesses: "소통 어려움, 현실성 부족",
    goodWith: ["ENTP", "INTJ", "INFP", "INFJ"],
    avoidWith: ["ESFJ", "ENFJ", "ESTJ"],
    teamGuidelines: [
      "F형과는 논리 토론 전에 감정 존중 표현을 해주기",
      "J형과는 결과물 마감 시점을 명확히 정해 주기"
    ],
    personalTips: [
      "생각만 많고 결과물은 늦어지는 패턴을 줄이기",
      "모든 것을 논리 싸움으로 만들지 말고, 그냥 넘어가는 연습도 하기"
    ],
  },
  { 
    id: "ESTP", 
    name: "현실 행동형", 
    description: "똑똑하고 에너지 넘치는 지각있는 유형",
    strengths: "에너지 넘침, 사교적, 행동력",
    weaknesses: "충동적, 무모함",
    goodWith: ["ISTP", "ESFP", "ENTJ"],
    avoidWith: ["INFJ", "INFP", "ISFJ"],
    teamGuidelines: [
      "F/N형과는 직설과 농담의 강도를 조절하기",
      "J형과는 막판에 계획을 뒤집지 말고 미리 조율하기"
    ],
    personalTips: [
      "단기 행동에는 강하지만 장기 계획·마감 관리는 약할 수 있음을 자각하기",
      "책임 범위를 고려해 과제를 선택하고, 끝까지 완수하는 경험을 쌓기"
    ],
  },
  { 
    id: "ESFP", 
    name: "분위기 메이커형", 
    description: "즉흥적이고 열정적이며 사교적인 유형",
    strengths: "낙천적, 사교적, 관대함",
    weaknesses: "집중 어려움, 계획성 부족",
    goodWith: ["ISFP", "ESFJ", "ENFP", "ESTP"],
    avoidWith: ["INTJ", "ISTJ", "INTP"],
    teamGuidelines: [
      "J/T형과는 즐거운 분위기도 팀 성과에 도움이 된다는 점을 이해하기",
      "I형과는 혼자 쉬는 시간도 존중해 주기"
    ],
    personalTips: [
      "분위기는 좋지만 결과물이 부족한 상황을 피하기",
      "중요한 약속과 시간을 메모하고 지키는 습관 들이기"
    ],
  },
  { 
    id: "ENFP", 
    name: "아이디어 촉진형", 
    description: "열정적이고 창의적인 사교적 자유로운 영혼",
    strengths: "열정적, 창의적, 사교적",
    weaknesses: "집중 어려움, 스트레스에 약함",
    goodWith: ["INFJ", "INTJ", "INFP", "ENFJ"],
    avoidWith: ["ISTJ", "ESTJ", "ISTP"],
    teamGuidelines: [
      "J형과는 아이디어를 선택·집중하는 과정이 필요함을 인정하기",
      "S형과는 추상적인 이야기뿐 아니라 구체적 계획도 함께 세우기"
    ],
    personalTips: [
      "새로운 것만 찾다 기존 과제를 마무리하지 못하는 일 피하기",
      "비판에 과도하게 방어적이 되지 말고 한 번 더 듣고 정리해 보기"
    ],
  },
  { 
    id: "ENTP", 
    name: "논쟁 아이디어형", 
    description: "똑똑하고 호기심 많은 사색가",
    strengths: "재치있음, 호기심, 에너지",
    weaknesses: "논쟁적, 집중력 부족",
    goodWith: ["INTJ", "INTP", "ENFP", "ENTP"],
    avoidWith: ["ISFJ", "ESFJ", "ISFP", "INFP"],
    teamGuidelines: [
      "F형과는 논쟁을 게임처럼 끌고 가지 말고 감정 한계를 존중하기",
      "J형과는 한 번 결정된 계획은 자주 뒤집지 않기"
    ],
    personalTips: [
      "논쟁에서 이기는 것보다 팀에 도움이 되는 방향을 기준으로 말 고르기",
      "상대가 토론을 힘들어할 때는 멈추는 센스 갖기"
    ],
  },
  { 
    id: "ESTJ", 
    name: "관리·조직형", 
    description: "훌륭한 경영능력을 가진 관리자",
    strengths: "조직력, 책임감, 실용적",
    weaknesses: "융통성 부족, 감정 무시",
    goodWith: ["ISTJ", "ESFJ", "ENTJ"],
    avoidWith: ["INFP", "ISFP", "ENFP", "ENTP"],
    teamGuidelines: [
      "F형과는 결과뿐 아니라 과정의 감정도 인정하는 말을 곁들이기",
      "P형과는 일정 유연성을 허용하되 최소 기준은 분명히 합의하기"
    ],
    personalTips: [
      "내 방식이 가장 효율적이라는 생각이 독재처럼 보일 수 있음을 기억하기",
      "공개적인 자리에서 꾸짖기보다 1:1로 피드백하기"
    ],
  },
  { 
    id: "ESFJ", 
    name: "사교 조정형", 
    description: "배려심 많고 사교적이며 인기 있는 유형",
    strengths: "사교적, 충성심, 실용적",
    weaknesses: "비판에 민감, 변화 어려움",
    goodWith: ["ISFJ", "ESFP", "ENFJ", "ESTJ"],
    avoidWith: ["INTP", "INTJ", "ISTP"],
    teamGuidelines: [
      "T/N형과는 감정 표현만이 아니라 논리 설명도 요청하기",
      "I형과는 너무 자주 끌어내지 말고 혼자 있는 시간도 인정하기"
    ],
    personalTips: [
      "모두의 비위를 맞추려다 자신의 부담만 커지지 않도록 주의",
      "싫은 것은 싫다고 말하는 연습하기"
    ],
  },
  { 
    id: "ENFJ", 
    name: "리더형 조정자", 
    description: "카리스마 있고 영감을 주는 지도자",
    strengths: "카리스마, 이타적, 리더십",
    weaknesses: "지나친 희생, 지나치게 이상적",
    goodWith: ["INFP", "INFJ", "ENFP", "ESFJ"],
    avoidWith: ["ISTP", "INTP", "ESTP"],
    teamGuidelines: [
      "T형을 '공감 부족'으로 단정하지 말고 스타일 차이로 이해하기",
      "P형과는 느슨함을 존중하되 마감과 목표는 분명히 요청하기"
    ],
    personalTips: [
      "타인의 문제를 너무 대신 짊어지지 않도록 경계하기",
      "사람을 바꾸려 하기보다 구조와 규칙을 바꾸는 방법도 고려하기"
    ],
  },
  { 
    id: "ENTJ", 
    name: "비전 추진형", 
    description: "대담하고 상상력이 풍부한 강력한 리더",
    strengths: "리더십, 전략적, 자신감",
    weaknesses: "완고함, 참을성 부족",
    goodWith: ["INTJ", "ENTP", "ESTJ", "ESTP"],
    avoidWith: ["ISFP", "INFP", "ISFJ", "ESFP"],
    teamGuidelines: [
      "F형과는 지시 전에 왜 중요한지 설명하고 공감을 표현하기",
      "P형과는 자율성을 주되 결과와 마감은 분명히 설정하기"
    ],
    personalTips: [
      "효율을 위해 사람을 도구처럼 대하지 않도록 주의하기",
      "본인도 틀릴 수 있다는 전제를 마음속에 두고 의견을 듣기"
    ],
  },
] as const;
