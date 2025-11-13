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
  mbti: text("mbti"),
  group1: integer("group_1"),
  group2: integer("group_2"),
  testLink1: text("test_link_1").notNull(),
  testLink2: text("test_link_2").notNull(),
  learningTestLink: text("learning_test_link").notNull(),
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
  mbtiTestLink: true,
  animalType1: true,
  animalType2: true,
  learningStyle: true,
  mbti: true,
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
export type MbtiTestResult = typeof mbtiTestResults.$inferSelect;
export type InsertMbtiTestResult = z.infer<typeof insertMbtiTestResultSchema>;
export type GroupActivity = typeof groupActivities.$inferSelect;
export type InsertGroupActivity = z.infer<typeof insertGroupActivitySchema>;
export type ActivityEvaluation = typeof activityEvaluations.$inferSelect;
export type InsertActivityEvaluation = z.infer<typeof insertActivityEvaluationSchema>;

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
] as const;

// MBTI 테스트 질문 (각 차원당 5문항, 총 20문항)
export const mbtiQuestions = [
  // E vs I (외향 vs 내향)
  { id: 1, question: "새로운 사람을 만날 때 나는", options: [{ text: "먼저 다가가서 말을 건다", type: "E" }, { text: "상대방이 먼저 말을 걸 때까지 기다린다", type: "I" }] },
  { id: 2, question: "주말에 나는", options: [{ text: "친구들과 함께 시간을 보내는 것을 좋아한다", type: "E" }, { text: "혼자만의 시간을 갖는 것을 좋아한다", type: "I" }] },
  { id: 3, question: "수업 시간에 발표할 때 나는", options: [{ text: "자신 있게 많은 사람 앞에서 말한다", type: "E" }, { text: "긴장되고 소수의 사람 앞에서 말하는 게 편하다", type: "I" }] },
  { id: 4, question: "에너지를 얻는 방법은", options: [{ text: "친구들과 어울리면 에너지가 생긴다", type: "E" }, { text: "혼자 있는 시간이 필요하다", type: "I" }] },
  { id: 5, question: "그룹 프로젝트에서 나는", options: [{ text: "적극적으로 의견을 말하고 주도한다", type: "E" }, { text: "조용히 듣고 필요할 때만 말한다", type: "I" }] },
  
  // S vs N (감각 vs 직관)
  { id: 6, question: "새로운 것을 배울 때 나는", options: [{ text: "구체적인 예시와 사실이 중요하다", type: "S" }, { text: "전체적인 개념과 의미가 중요하다", type: "N" }] },
  { id: 7, question: "이야기를 할 때 나는", options: [{ text: "세부적이고 정확하게 설명한다", type: "S" }, { text: "큰 그림과 요점 위주로 말한다", type: "N" }] },
  { id: 8, question: "문제를 풀 때 나는", options: [{ text: "경험하고 배운 방법대로 푼다", type: "S" }, { text: "새로운 방법을 시도해본다", type: "N" }] },
  { id: 9, question: "책을 읽을 때 나는", options: [{ text: "현실적이고 실용적인 내용을 좋아한다", type: "S" }, { text: "상상력을 자극하는 내용을 좋아한다", type: "N" }] },
  { id: 10, question: "미래에 대해 생각할 때", options: [{ text: "현재의 사실을 바탕으로 계획한다", type: "S" }, { text: "여러 가능성을 상상한다", type: "N" }] },
  
  // T vs F (사고 vs 감정)
  { id: 11, question: "친구가 고민을 말할 때 나는", options: [{ text: "문제를 분석하고 해결 방법을 제시한다", type: "T" }, { text: "공감하고 위로해준다", type: "F" }] },
  { id: 12, question: "결정을 내릴 때 나는", options: [{ text: "논리적으로 생각하고 판단한다", type: "T" }, { text: "사람들의 감정을 먼저 고려한다", type: "F" }] },
  { id: 13, question: "의견이 다를 때 나는", options: [{ text: "객관적인 근거로 설득한다", type: "T" }, { text: "상대방의 기분을 배려한다", type: "F" }] },
  { id: 14, question: "칭찬을 받을 때", options: [{ text: "무엇을 잘했는지 구체적으로 듣고 싶다", type: "T" }, { text: "진심 어린 칭찬 자체가 중요하다", type: "F" }] },
  { id: 15, question: "팀에서 갈등이 생겼을 때", options: [{ text: "공정하게 규칙대로 해결한다", type: "T" }, { text: "모두의 마음이 상하지 않게 해결한다", type: "F" }] },
  
  // J vs P (판단 vs 인식)
  { id: 16, question: "숙제나 과제를 할 때 나는", options: [{ text: "미리 계획을 세워서 한다", type: "J" }, { text: "그때그때 하고 싶을 때 한다", type: "P" }] },
  { id: 17, question: "방학 계획을 세울 때", options: [{ text: "상세한 일정표를 만든다", type: "J" }, { text: "대략적인 계획만 세운다", type: "P" }] },
  { id: 18, question: "내 책상은", options: [{ text: "항상 정리정돈 되어있다", type: "J" }, { text: "필요한 것만 있으면 된다", type: "P" }] },
  { id: 19, question: "여행을 갈 때 나는", options: [{ text: "미리 모든 것을 예약하고 계획한다", type: "J" }, { text: "가서 즉흥적으로 결정한다", type: "P" }] },
  { id: 20, question: "마감 기한이 있을 때", options: [{ text: "여유 있게 미리 끝낸다", type: "J" }, { text: "마감 직전에 집중해서 한다", type: "P" }] },
] as const;

// MBTI 16가지 유형 정의
export const mbtiTypes = [
  { 
    id: "INTJ", 
    name: "전략가", 
    description: "상상력이 풍부하고 전략적인 사고를 하는 유형",
    strengths: "독립적, 창의적, 분석적",
    weaknesses: "지나치게 비판적, 감정 표현 서툼"
  },
  { 
    id: "INTP", 
    name: "논리술사", 
    description: "새로운 지식을 끊임없이 탐구하는 혁신가",
    strengths: "논리적, 창의적, 열린 마음",
    weaknesses: "소통 어려움, 현실성 부족"
  },
  { 
    id: "ENTJ", 
    name: "통솔자", 
    description: "대담하고 상상력이 풍부한 강력한 리더",
    strengths: "리더십, 전략적, 자신감",
    weaknesses: "완고함, 참을성 부족"
  },
  { 
    id: "ENTP", 
    name: "변론가", 
    description: "똑똑하고 호기심 많은 사색가",
    strengths: "재치있음, 호기심, 에너지",
    weaknesses: "논쟁적, 집중력 부족"
  },
  { 
    id: "INFJ", 
    name: "옹호자", 
    description: "고요하고 신비로운 이상주의자",
    strengths: "통찰력, 이타적, 창의적",
    weaknesses: "완벽주의, 번아웃"
  },
  { 
    id: "INFP", 
    name: "중재자", 
    description: "항상 선을 행할 준비가 되어있는 부드러운 이상주의자",
    strengths: "창의적, 개방적, 이상주의",
    weaknesses: "지나치게 이상적, 자기비판적"
  },
  { 
    id: "ENFJ", 
    name: "선도자", 
    description: "카리스마 있고 영감을 주는 지도자",
    strengths: "카리스마, 이타적, 리더십",
    weaknesses: "지나친 희생, 지나치게 이상적"
  },
  { 
    id: "ENFP", 
    name: "활동가", 
    description: "열정적이고 창의적인 사교적 자유로운 영혼",
    strengths: "열정적, 창의적, 사교적",
    weaknesses: "집중 어려움, 스트레스에 약함"
  },
  { 
    id: "ISTJ", 
    name: "현실주의자", 
    description: "사실을 중시하고 신뢰할 수 있는 현실주의자",
    strengths: "책임감, 꼼꼼함, 충실함",
    weaknesses: "융통성 부족, 감정 표현 서툼"
  },
  { 
    id: "ISFJ", 
    name: "수호자", 
    description: "헌신적이고 따뜻한 수호자",
    strengths: "헌신적, 관찰력, 실용적",
    weaknesses: "자기주장 약함, 변화 거부"
  },
  { 
    id: "ESTJ", 
    name: "경영자", 
    description: "훌륭한 경영능력을 가진 관리자",
    strengths: "조직력, 책임감, 실용적",
    weaknesses: "융통성 부족, 감정 무시"
  },
  { 
    id: "ESFJ", 
    name: "집정관", 
    description: "배려심 많고 사교적이며 인기 있는 유형",
    strengths: "사교적, 충성심, 실용적",
    weaknesses: "비판에 민감, 변화 어려움"
  },
  { 
    id: "ISTP", 
    name: "거장", 
    description: "대담하고 실용적인 실험가",
    strengths: "논리적, 실용적, 유연함",
    weaknesses: "무뚝뚝함, 위험 추구"
  },
  { 
    id: "ISFP", 
    name: "모험가", 
    description: "유연하고 매력적인 예술가",
    strengths: "예술적, 호기심, 유연함",
    weaknesses: "스트레스에 약함, 장기계획 어려움"
  },
  { 
    id: "ESTP", 
    name: "사업가", 
    description: "똑똑하고 에너지 넘치는 지각있는 유형",
    strengths: "에너지 넘침, 사교적, 행동력",
    weaknesses: "충동적, 무모함"
  },
  { 
    id: "ESFP", 
    name: "연예인", 
    description: "즉흥적이고 열정적이며 사교적인 유형",
    strengths: "낙천적, 사교적, 관대함",
    weaknesses: "집중 어려움, 계획성 부족"
  },
] as const;
