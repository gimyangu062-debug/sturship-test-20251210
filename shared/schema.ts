import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// 학생 테이블
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  studentNumber: text("student_number").notNull().unique(),
  animalType1: text("animal_type_1"),
  animalType2: text("animal_type_2"),
  learningStyle: text("learning_style"),
  group1: integer("group_1"),
  group2: integer("group_2"),
  testLink1: text("test_link_1").notNull(),
  testLink2: text("test_link_2").notNull(),
  learningTestLink: text("learning_test_link").notNull(),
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
  completedAt: text("completed_at").notNull(),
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

// Insert Schemas
export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  testLink1: true,
  testLink2: true,
  learningTestLink: true,
  animalType1: true,
  animalType2: true,
  learningStyle: true,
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

export const insertGroupActivitySchema = createInsertSchema(groupActivities).omit({
  id: true,
  createdAt: true,
});

export const insertActivityEvaluationSchema = createInsertSchema(activityEvaluations).omit({
  id: true,
  evaluatedAt: true,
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
export type GroupActivity = typeof groupActivities.$inferSelect;
export type InsertGroupActivity = z.infer<typeof insertGroupActivitySchema>;
export type ActivityEvaluation = typeof activityEvaluations.$inferSelect;
export type InsertActivityEvaluation = z.infer<typeof insertActivityEvaluationSchema>;

// 동물 유형 정의 (테스트1)
export const animalTypes = [
  { id: "lion", name: "사자", emoji: "🦁", description: "리더십이 강하고 결단력이 있어요" },
  { id: "dolphin", name: "돌고래", emoji: "🐬", description: "사교적이고 친구들과 함께하는 것을 좋아해요" },
  { id: "owl", name: "올빼미", emoji: "🦉", description: "신중하고 분석적이며 계획적이에요" },
  { id: "elephant", name: "코끼리", emoji: "🐘", description: "차분하고 배려심이 많아요" },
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
    warning: "다들 나같지는 않아요"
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
    warning: "내 고민도 말해봐요"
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
    warning: "다른 사람들에 대해서 조금만 봐주세요"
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
    warning: "때론 일탈해도 됩니다. 할말 해도 되요"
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
    warning: "약자를 배려해주세요"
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
    warning: "규칙을 준수해 주세요"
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
    warning: "농담을 해봅시다. 때론 놀아요"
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
    warning: "휴식이 필요해요"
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
    warning: "공부도 좀 합시다"
  },
] as const;

// 학습 스타일 정의
export const learningStyles = [
  { id: "visual", name: "시각형", emoji: "👁️", description: "그림, 도표, 영상으로 학습하는 것을 선호해요" },
  { id: "auditory", name: "청각형", emoji: "👂", description: "듣고 말하며 학습하는 것을 선호해요" },
  { id: "kinesthetic", name: "실천형", emoji: "✋", description: "직접 해보고 경험하며 학습하는 것을 선호해요" },
  { id: "reading", name: "읽기/쓰기형", emoji: "📚", description: "읽고 쓰며 학습하는 것을 선호해요" },
] as const;
