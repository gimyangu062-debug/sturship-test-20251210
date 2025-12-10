export type SchoolLevel = "elementary" | "middle" | "high";

export type CurriculumSubject = {
  id: string;
  name: string;
  category: "required" | "elective";
  color: string;
};

export const ELEMENTARY_SUBJECTS: Record<string, CurriculumSubject[]> = {
  "1": [
    { id: "korean-e1", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-e1", name: "수학", category: "required", color: "#3b82f6" },
    { id: "integrated-life-e1", name: "바른생활", category: "required", color: "#10b981" },
    { id: "integrated-wisdom-e1", name: "슬기로운생활", category: "required", color: "#f59e0b" },
    { id: "integrated-joy-e1", name: "즐거운생활", category: "required", color: "#8b5cf6" },
  ],
  "2": [
    { id: "korean-e2", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-e2", name: "수학", category: "required", color: "#3b82f6" },
    { id: "integrated-life-e2", name: "바른생활", category: "required", color: "#10b981" },
    { id: "integrated-wisdom-e2", name: "슬기로운생활", category: "required", color: "#f59e0b" },
    { id: "integrated-joy-e2", name: "즐거운생활", category: "required", color: "#8b5cf6" },
  ],
  "3": [
    { id: "korean-e3", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-e3", name: "수학", category: "required", color: "#3b82f6" },
    { id: "social-e3", name: "사회", category: "required", color: "#f59e0b" },
    { id: "science-e3", name: "과학", category: "required", color: "#10b981" },
    { id: "english-e3", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "music-e3", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-e3", name: "미술", category: "required", color: "#14b8a6" },
    { id: "pe-e3", name: "체육", category: "required", color: "#f97316" },
    { id: "moral-e3", name: "도덕", category: "required", color: "#6366f1" },
  ],
  "4": [
    { id: "korean-e4", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-e4", name: "수학", category: "required", color: "#3b82f6" },
    { id: "social-e4", name: "사회", category: "required", color: "#f59e0b" },
    { id: "science-e4", name: "과학", category: "required", color: "#10b981" },
    { id: "english-e4", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "music-e4", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-e4", name: "미술", category: "required", color: "#14b8a6" },
    { id: "pe-e4", name: "체육", category: "required", color: "#f97316" },
    { id: "moral-e4", name: "도덕", category: "required", color: "#6366f1" },
  ],
  "5": [
    { id: "korean-e5", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-e5", name: "수학", category: "required", color: "#3b82f6" },
    { id: "social-e5", name: "사회", category: "required", color: "#f59e0b" },
    { id: "science-e5", name: "과학", category: "required", color: "#10b981" },
    { id: "english-e5", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "music-e5", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-e5", name: "미술", category: "required", color: "#14b8a6" },
    { id: "pe-e5", name: "체육", category: "required", color: "#f97316" },
    { id: "moral-e5", name: "도덕", category: "required", color: "#6366f1" },
    { id: "practical-e5", name: "실과", category: "required", color: "#0ea5e9" },
  ],
  "6": [
    { id: "korean-e6", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-e6", name: "수학", category: "required", color: "#3b82f6" },
    { id: "social-e6", name: "사회", category: "required", color: "#f59e0b" },
    { id: "science-e6", name: "과학", category: "required", color: "#10b981" },
    { id: "english-e6", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "music-e6", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-e6", name: "미술", category: "required", color: "#14b8a6" },
    { id: "pe-e6", name: "체육", category: "required", color: "#f97316" },
    { id: "moral-e6", name: "도덕", category: "required", color: "#6366f1" },
    { id: "practical-e6", name: "실과", category: "required", color: "#0ea5e9" },
  ],
};

export const MIDDLE_SUBJECTS: Record<string, CurriculumSubject[]> = {
  "1": [
    { id: "korean-m1", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-m1", name: "수학", category: "required", color: "#3b82f6" },
    { id: "english-m1", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "social-m1", name: "사회", category: "required", color: "#f59e0b" },
    { id: "history-m1", name: "역사", category: "required", color: "#a855f7" },
    { id: "science-m1", name: "과학", category: "required", color: "#10b981" },
    { id: "tech-home-m1", name: "기술가정", category: "required", color: "#0ea5e9" },
    { id: "info-m1", name: "정보", category: "required", color: "#06b6d4" },
    { id: "pe-m1", name: "체육", category: "required", color: "#f97316" },
    { id: "music-m1", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-m1", name: "미술", category: "required", color: "#14b8a6" },
    { id: "moral-m1", name: "도덕", category: "required", color: "#6366f1" },
    { id: "chinese-m1", name: "한문", category: "elective", color: "#84cc16" },
    { id: "japanese-m1", name: "일본어", category: "elective", color: "#eab308" },
    { id: "chinese-lang-m1", name: "중국어", category: "elective", color: "#dc2626" },
    { id: "environment-m1", name: "환경", category: "elective", color: "#22c55e" },
    { id: "career-m1", name: "진로와직업", category: "elective", color: "#a3e635" },
  ],
  "2": [
    { id: "korean-m2", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-m2", name: "수학", category: "required", color: "#3b82f6" },
    { id: "english-m2", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "social-m2", name: "사회", category: "required", color: "#f59e0b" },
    { id: "history-m2", name: "역사", category: "required", color: "#a855f7" },
    { id: "science-m2", name: "과학", category: "required", color: "#10b981" },
    { id: "tech-home-m2", name: "기술가정", category: "required", color: "#0ea5e9" },
    { id: "info-m2", name: "정보", category: "required", color: "#06b6d4" },
    { id: "pe-m2", name: "체육", category: "required", color: "#f97316" },
    { id: "music-m2", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-m2", name: "미술", category: "required", color: "#14b8a6" },
    { id: "moral-m2", name: "도덕", category: "required", color: "#6366f1" },
    { id: "chinese-m2", name: "한문", category: "elective", color: "#84cc16" },
    { id: "japanese-m2", name: "일본어", category: "elective", color: "#eab308" },
    { id: "chinese-lang-m2", name: "중국어", category: "elective", color: "#dc2626" },
    { id: "environment-m2", name: "환경", category: "elective", color: "#22c55e" },
    { id: "career-m2", name: "진로와직업", category: "elective", color: "#a3e635" },
  ],
  "3": [
    { id: "korean-m3", name: "국어", category: "required", color: "#ef4444" },
    { id: "math-m3", name: "수학", category: "required", color: "#3b82f6" },
    { id: "english-m3", name: "영어", category: "required", color: "#8b5cf6" },
    { id: "social-m3", name: "사회", category: "required", color: "#f59e0b" },
    { id: "history-m3", name: "역사", category: "required", color: "#a855f7" },
    { id: "science-m3", name: "과학", category: "required", color: "#10b981" },
    { id: "tech-home-m3", name: "기술가정", category: "required", color: "#0ea5e9" },
    { id: "info-m3", name: "정보", category: "required", color: "#06b6d4" },
    { id: "pe-m3", name: "체육", category: "required", color: "#f97316" },
    { id: "music-m3", name: "음악", category: "required", color: "#ec4899" },
    { id: "art-m3", name: "미술", category: "required", color: "#14b8a6" },
    { id: "moral-m3", name: "도덕", category: "required", color: "#6366f1" },
    { id: "chinese-m3", name: "한문", category: "elective", color: "#84cc16" },
    { id: "japanese-m3", name: "일본어", category: "elective", color: "#eab308" },
    { id: "chinese-lang-m3", name: "중국어", category: "elective", color: "#dc2626" },
    { id: "environment-m3", name: "환경", category: "elective", color: "#22c55e" },
    { id: "career-m3", name: "진로와직업", category: "elective", color: "#a3e635" },
  ],
};

export const HIGH_SUBJECTS: Record<string, CurriculumSubject[]> = {
  "1": [
    { id: "korean1-h1", name: "공통국어1", category: "required", color: "#ef4444" },
    { id: "korean2-h1", name: "공통국어2", category: "required", color: "#dc2626" },
    { id: "math1-h1", name: "공통수학1", category: "required", color: "#3b82f6" },
    { id: "math2-h1", name: "공통수학2", category: "required", color: "#2563eb" },
    { id: "english1-h1", name: "공통영어1", category: "required", color: "#8b5cf6" },
    { id: "english2-h1", name: "공통영어2", category: "required", color: "#7c3aed" },
    { id: "korean-history1-h1", name: "한국사1", category: "required", color: "#f59e0b" },
    { id: "korean-history2-h1", name: "한국사2", category: "required", color: "#d97706" },
    { id: "integrated-social1-h1", name: "통합사회1", category: "required", color: "#a855f7" },
    { id: "integrated-social2-h1", name: "통합사회2", category: "required", color: "#9333ea" },
    { id: "integrated-science1-h1", name: "통합과학1", category: "required", color: "#10b981" },
    { id: "integrated-science2-h1", name: "통합과학2", category: "required", color: "#059669" },
    { id: "science-lab1-h1", name: "과학탐구실험1", category: "required", color: "#14b8a6" },
    { id: "science-lab2-h1", name: "과학탐구실험2", category: "required", color: "#0d9488" },
    { id: "pe-h1", name: "체육", category: "required", color: "#f97316" },
    { id: "music-h1", name: "음악", category: "elective", color: "#ec4899" },
    { id: "art-h1", name: "미술", category: "elective", color: "#06b6d4" },
    { id: "info-h1", name: "정보", category: "required", color: "#0ea5e9" },
    { id: "tech-home-h1", name: "기술가정", category: "elective", color: "#84cc16" },
    { id: "second-lang-h1", name: "제2외국어", category: "elective", color: "#eab308" },
    { id: "chinese-h1", name: "한문", category: "elective", color: "#a3e635" },
    { id: "career-h1", name: "진로와직업", category: "elective", color: "#22c55e" },
  ],
  "2": [
    { id: "korean-lit-h2", name: "문학", category: "required", color: "#ef4444" },
    { id: "lang-media-h2", name: "언어와매체", category: "elective", color: "#dc2626" },
    { id: "math1-h2", name: "수학I", category: "required", color: "#3b82f6" },
    { id: "math2-h2", name: "수학II", category: "required", color: "#2563eb" },
    { id: "calculus-h2", name: "미적분", category: "elective", color: "#1d4ed8" },
    { id: "prob-stat-h2", name: "확률과통계", category: "elective", color: "#1e40af" },
    { id: "english1-h2", name: "영어I", category: "required", color: "#8b5cf6" },
    { id: "english2-h2", name: "영어II", category: "elective", color: "#7c3aed" },
    { id: "english-reading-h2", name: "영어독해와작문", category: "elective", color: "#6d28d9" },
    { id: "korean-history-h2", name: "한국사", category: "required", color: "#f59e0b" },
    { id: "korean-geography-h2", name: "한국지리", category: "elective", color: "#d97706" },
    { id: "world-geography-h2", name: "세계지리", category: "elective", color: "#b45309" },
    { id: "world-history-h2", name: "세계사", category: "elective", color: "#a855f7" },
    { id: "east-asia-history-h2", name: "동아시아사", category: "elective", color: "#9333ea" },
    { id: "ethics-h2", name: "생활과윤리", category: "elective", color: "#7e22ce" },
    { id: "philosophy-h2", name: "윤리와사상", category: "elective", color: "#6b21a8" },
    { id: "politics-law-h2", name: "정치와법", category: "elective", color: "#581c87" },
    { id: "economics-h2", name: "경제", category: "elective", color: "#4c1d95" },
    { id: "society-culture-h2", name: "사회문화", category: "elective", color: "#5b21b6" },
    { id: "physics1-h2", name: "물리학I", category: "elective", color: "#10b981" },
    { id: "chemistry1-h2", name: "화학I", category: "elective", color: "#059669" },
    { id: "biology1-h2", name: "생명과학I", category: "elective", color: "#047857" },
    { id: "earth-science1-h2", name: "지구과학I", category: "elective", color: "#065f46" },
    { id: "pe-h2", name: "체육", category: "required", color: "#f97316" },
    { id: "music-h2", name: "음악", category: "elective", color: "#ec4899" },
    { id: "art-h2", name: "미술", category: "elective", color: "#06b6d4" },
  ],
  "3": [
    { id: "korean-speech-h3", name: "화법과작문", category: "elective", color: "#ef4444" },
    { id: "korean-lit-h3", name: "문학", category: "elective", color: "#dc2626" },
    { id: "calculus-h3", name: "미적분", category: "elective", color: "#3b82f6" },
    { id: "geometry-h3", name: "기하", category: "elective", color: "#2563eb" },
    { id: "advanced-math-h3", name: "고급수학", category: "elective", color: "#1d4ed8" },
    { id: "english-conv-h3", name: "영어회화", category: "elective", color: "#8b5cf6" },
    { id: "english-writing-h3", name: "영어작문", category: "elective", color: "#7c3aed" },
    { id: "physics2-h3", name: "물리학II", category: "elective", color: "#10b981" },
    { id: "chemistry2-h3", name: "화학II", category: "elective", color: "#059669" },
    { id: "biology2-h3", name: "생명과학II", category: "elective", color: "#047857" },
    { id: "earth-science2-h3", name: "지구과학II", category: "elective", color: "#065f46" },
    { id: "korean-history2-h3", name: "한국사", category: "required", color: "#f59e0b" },
    { id: "world-history-h3", name: "세계사", category: "elective", color: "#a855f7" },
    { id: "ethics-h3", name: "생활과윤리", category: "elective", color: "#7e22ce" },
    { id: "economics-h3", name: "경제", category: "elective", color: "#4c1d95" },
    { id: "society-culture-h3", name: "사회문화", category: "elective", color: "#5b21b6" },
    { id: "career-h3", name: "진로와직업", category: "elective", color: "#a3e635" },
    { id: "pe-h3", name: "체육", category: "elective", color: "#f97316" },
  ],
};

export function getCurriculumSubjects(schoolLevel: SchoolLevel, grade: number): CurriculumSubject[] {
  const gradeStr = String(grade);
  
  switch (schoolLevel) {
    case "elementary":
      return ELEMENTARY_SUBJECTS[gradeStr] || [];
    case "middle":
      return MIDDLE_SUBJECTS[gradeStr] || [];
    case "high":
      return HIGH_SUBJECTS[gradeStr] || [];
    default:
      return [];
  }
}

export function searchCurriculumSubjects(
  schoolLevel: SchoolLevel, 
  grade: number, 
  query: string
): CurriculumSubject[] {
  const subjects = getCurriculumSubjects(schoolLevel, grade);
  if (!query.trim()) return subjects;
  
  const lowerQuery = query.toLowerCase();
  return subjects.filter(s => 
    s.name.toLowerCase().includes(lowerQuery) ||
    s.id.toLowerCase().includes(lowerQuery)
  );
}

export function getAllSubjectNames(): string[] {
  const names = new Set<string>();
  
  Object.values(ELEMENTARY_SUBJECTS).forEach(subjects => 
    subjects.forEach(s => names.add(s.name))
  );
  Object.values(MIDDLE_SUBJECTS).forEach(subjects => 
    subjects.forEach(s => names.add(s.name))
  );
  Object.values(HIGH_SUBJECTS).forEach(subjects => 
    subjects.forEach(s => names.add(s.name))
  );
  
  return Array.from(names).sort();
}
