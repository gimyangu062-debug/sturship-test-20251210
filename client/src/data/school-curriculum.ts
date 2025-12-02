export type SchoolSubject = {
  id: string;
  name: string;
  category: string;
  color: string;
};

export const ELEMENTARY_SUBJECTS: { [grade: number]: SchoolSubject[] } = {
  1: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "integrated1", name: "바른 생활", category: "통합", color: "#10b981" },
    { id: "integrated2", name: "슬기로운 생활", category: "통합", color: "#f59e0b" },
    { id: "integrated3", name: "즐거운 생활", category: "통합", color: "#8b5cf6" },
  ],
  2: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "integrated1", name: "바른 생활", category: "통합", color: "#10b981" },
    { id: "integrated2", name: "슬기로운 생활", category: "통합", color: "#f59e0b" },
    { id: "integrated3", name: "즐거운 생활", category: "통합", color: "#8b5cf6" },
  ],
  3: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
  ],
  4: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
  ],
  5: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
    { id: "practical", name: "실과", category: "기타", color: "#6366f1" },
  ],
  6: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
    { id: "practical", name: "실과", category: "기타", color: "#6366f1" },
  ],
};

export const MIDDLE_SCHOOL_SUBJECTS: { [grade: number]: SchoolSubject[] } = {
  1: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "history", name: "역사", category: "사회", color: "#059669" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "tech_home", name: "기술·가정", category: "기타", color: "#6366f1" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
    { id: "info", name: "정보", category: "기타", color: "#a855f7" },
  ],
  2: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "history", name: "역사", category: "사회", color: "#059669" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "tech_home", name: "기술·가정", category: "기타", color: "#6366f1" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
    { id: "info", name: "정보", category: "기타", color: "#a855f7" },
  ],
  3: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "social", name: "사회", category: "사회", color: "#10b981" },
    { id: "history", name: "역사", category: "사회", color: "#059669" },
    { id: "science", name: "과학", category: "과학", color: "#f59e0b" },
    { id: "tech_home", name: "기술·가정", category: "기타", color: "#6366f1" },
    { id: "moral", name: "도덕", category: "기타", color: "#ec4899" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
    { id: "info", name: "정보", category: "기타", color: "#a855f7" },
  ],
};

export const HIGH_SCHOOL_SUBJECTS: { [grade: number]: SchoolSubject[] } = {
  1: [
    { id: "korean", name: "국어", category: "기본", color: "#ef4444" },
    { id: "math", name: "수학", category: "기본", color: "#3b82f6" },
    { id: "english", name: "영어", category: "외국어", color: "#8b5cf6" },
    { id: "korean_history", name: "한국사", category: "사회", color: "#10b981" },
    { id: "integrated_social", name: "통합사회", category: "사회", color: "#059669" },
    { id: "integrated_science", name: "통합과학", category: "과학", color: "#f59e0b" },
    { id: "science_lab", name: "과학탐구실험", category: "과학", color: "#eab308" },
    { id: "tech_home", name: "기술·가정", category: "기타", color: "#6366f1" },
    { id: "music", name: "음악", category: "예술", color: "#06b6d4" },
    { id: "art", name: "미술", category: "예술", color: "#84cc16" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
    { id: "info", name: "정보", category: "기타", color: "#a855f7" },
  ],
  2: [
    { id: "korean_literature", name: "문학", category: "국어", color: "#ef4444" },
    { id: "korean_language", name: "언어와 매체", category: "국어", color: "#dc2626" },
    { id: "math1", name: "수학Ⅰ", category: "수학", color: "#3b82f6" },
    { id: "math2", name: "수학Ⅱ", category: "수학", color: "#2563eb" },
    { id: "english1", name: "영어Ⅰ", category: "영어", color: "#8b5cf6" },
    { id: "english_reading", name: "영어 독해와 작문", category: "영어", color: "#7c3aed" },
    { id: "korean_history", name: "한국사", category: "사회", color: "#10b981" },
    { id: "world_history", name: "세계사", category: "사회", color: "#059669" },
    { id: "east_asian_history", name: "동아시아사", category: "사회", color: "#047857" },
    { id: "ethics", name: "생활과 윤리", category: "사회", color: "#ec4899" },
    { id: "physics1", name: "물리학Ⅰ", category: "과학", color: "#f59e0b" },
    { id: "chemistry1", name: "화학Ⅰ", category: "과학", color: "#eab308" },
    { id: "biology1", name: "생명과학Ⅰ", category: "과학", color: "#84cc16" },
    { id: "earth_science1", name: "지구과학Ⅰ", category: "과학", color: "#22c55e" },
    { id: "pe", name: "체육", category: "체육", color: "#f97316" },
  ],
  3: [
    { id: "reading_writing", name: "독서", category: "국어", color: "#ef4444" },
    { id: "speech_writing", name: "화법과 작문", category: "국어", color: "#dc2626" },
    { id: "calculus", name: "미적분", category: "수학", color: "#3b82f6" },
    { id: "prob_statistics", name: "확률과 통계", category: "수학", color: "#2563eb" },
    { id: "geometry", name: "기하", category: "수학", color: "#1d4ed8" },
    { id: "english2", name: "영어Ⅱ", category: "영어", color: "#8b5cf6" },
    { id: "english_conversation", name: "영어회화", category: "영어", color: "#7c3aed" },
    { id: "korean_geography", name: "한국지리", category: "사회", color: "#10b981" },
    { id: "world_geography", name: "세계지리", category: "사회", color: "#059669" },
    { id: "politics_law", name: "정치와 법", category: "사회", color: "#047857" },
    { id: "economics", name: "경제", category: "사회", color: "#065f46" },
    { id: "society_culture", name: "사회·문화", category: "사회", color: "#0d9488" },
    { id: "physics2", name: "물리학Ⅱ", category: "과학", color: "#f59e0b" },
    { id: "chemistry2", name: "화학Ⅱ", category: "과학", color: "#eab308" },
    { id: "biology2", name: "생명과학Ⅱ", category: "과학", color: "#84cc16" },
    { id: "earth_science2", name: "지구과학Ⅱ", category: "과학", color: "#22c55e" },
  ],
};

export function getSubjectsBySchoolLevel(
  schoolLevel: "elementary" | "middle" | "high",
  grade: number
): SchoolSubject[] {
  switch (schoolLevel) {
    case "elementary":
      return ELEMENTARY_SUBJECTS[grade] || ELEMENTARY_SUBJECTS[1];
    case "middle":
      return MIDDLE_SCHOOL_SUBJECTS[grade] || MIDDLE_SCHOOL_SUBJECTS[1];
    case "high":
      return HIGH_SCHOOL_SUBJECTS[grade] || HIGH_SCHOOL_SUBJECTS[1];
    default:
      return HIGH_SCHOOL_SUBJECTS[1];
  }
}

export function getGradeOptions(schoolLevel: "elementary" | "middle" | "high"): number[] {
  switch (schoolLevel) {
    case "elementary":
      return [1, 2, 3, 4, 5, 6];
    case "middle":
      return [1, 2, 3];
    case "high":
      return [1, 2, 3];
    default:
      return [1, 2, 3];
  }
}
