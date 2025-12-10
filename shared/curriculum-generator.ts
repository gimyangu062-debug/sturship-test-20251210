import type { SchoolLevel } from "./curriculum";

export type WeeklyContent = {
  week: number;
  title: string;
  content: string;
  objectives: string;
  resources: string;
};

export type SemesterContent = {
  semester: string;
  weeks: WeeklyContent[];
};

export type SubjectCurriculumContent = {
  subjectId: string;
  subjectName: string;
  semesters: SemesterContent[];
};

type SubjectBlueprint = {
  semester1Units: string[];
  semester2Units: string[];
  skillFocus: string[];
  resourceTypes: string[];
};

const SUBJECT_BLUEPRINTS: Record<string, SubjectBlueprint> = {
  "국어": {
    semester1Units: ["언어와 표현", "읽기의 기초", "문장 쓰기", "말하기와 듣기", "문학 감상", "글의 구조"],
    semester2Units: ["어휘와 문법", "설명문 읽기", "논술의 기초", "토론과 발표", "고전 문학", "창작 활동"],
    skillFocus: ["읽기 능력", "쓰기 능력", "말하기 능력", "문법 이해", "문학 감상력", "비판적 사고"],
    resourceTypes: ["교과서", "활동지", "문학 작품", "독서 자료", "발표 자료", "글쓰기 양식"]
  },
  "수학": {
    semester1Units: ["수와 연산", "도형의 기초", "측정", "규칙성", "문제 해결", "수학적 추론"],
    semester2Units: ["분수와 소수", "도형의 성질", "자료와 통계", "함수의 기초", "응용 문제", "수학 탐구"],
    skillFocus: ["연산 능력", "도형 이해", "문제 해결력", "논리적 사고", "수학적 표현", "창의적 사고"],
    resourceTypes: ["교과서", "연습문제", "문제집", "조작 활동 자료", "수학 게임", "탐구 활동지"]
  },
  "영어": {
    semester1Units: ["인사와 소개", "일상생활", "가족과 친구", "학교생활", "취미와 여가", "문법 기초"],
    semester2Units: ["여행과 교통", "음식과 건강", "문화와 축제", "환경과 자연", "꿈과 진로", "종합 활용"],
    skillFocus: ["듣기 능력", "말하기 능력", "읽기 능력", "쓰기 능력", "어휘력", "문법 이해"],
    resourceTypes: ["교과서", "어휘 카드", "대화문 자료", "듣기 자료", "역할극 자료", "문법 정리"]
  },
  "사회": {
    semester1Units: ["우리 지역", "지리와 환경", "경제 생활", "정치와 민주주의", "문화와 다양성", "역사의 이해"],
    semester2Units: ["세계 지리", "경제 발전", "시민 참여", "인권과 법", "환경 문제", "미래 사회"],
    skillFocus: ["지리적 이해", "역사적 사고", "경제적 사고", "시민 의식", "비판적 분석", "사회 참여"],
    resourceTypes: ["교과서", "지도 자료", "뉴스 기사", "통계 자료", "현장 학습 자료", "토론 주제"]
  },
  "과학": {
    semester1Units: ["생물의 세계", "물질의 성질", "힘과 운동", "지구와 우주", "과학적 탐구", "실험과 관찰"],
    semester2Units: ["생태계", "화학 반응", "에너지와 전기", "날씨와 기후", "과학과 기술", "환경과 과학"],
    skillFocus: ["관찰 능력", "실험 능력", "과학적 사고", "탐구 능력", "자료 분석", "과학적 의사소통"],
    resourceTypes: ["교과서", "실험 도구", "관찰 일지", "탐구 보고서", "과학 영상", "실험 가이드"]
  },
  "역사": {
    semester1Units: ["선사 시대", "고대 문명", "중세 사회", "근대의 시작", "역사 자료 분석", "역사적 사고"],
    semester2Units: ["근현대사", "민족 운동", "세계화 시대", "한국 현대사", "역사 비평", "역사와 현재"],
    skillFocus: ["역사적 사고", "자료 분석", "시대 이해", "인과 관계 파악", "비판적 해석", "역사 서술"],
    resourceTypes: ["교과서", "역사 자료", "사진 자료", "지도", "연표", "다큐멘터리"]
  },
  "도덕": {
    semester1Units: ["자아 존중", "타인 존중", "사회 정의", "생명 존중", "환경 윤리", "도덕적 판단"],
    semester2Units: ["인간관계", "공동체 의식", "민주 시민", "평화와 통일", "세계 시민", "도덕적 실천"],
    skillFocus: ["도덕적 사고", "윤리적 판단", "자기 성찰", "공감 능력", "도덕적 실천", "시민 의식"],
    resourceTypes: ["교과서", "토론 자료", "사례 분석", "윤리 딜레마", "활동지", "성찰 일지"]
  },
  "음악": {
    semester1Units: ["음악의 기초", "가창 활동", "기악 연주", "음악 감상", "창작 활동", "음악과 생활"],
    semester2Units: ["세계 음악", "한국 전통 음악", "현대 음악", "앙상블", "음악 창작", "음악 발표"],
    skillFocus: ["음악적 표현", "연주 능력", "감상 능력", "창작 능력", "협동 능력", "음악적 감성"],
    resourceTypes: ["교과서", "악기", "악보", "음악 감상 자료", "창작 도구", "공연 영상"]
  },
  "미술": {
    semester1Units: ["미술의 기초", "표현 기법", "색채와 조형", "감상과 비평", "디자인", "미술과 생활"],
    semester2Units: ["세계 미술", "한국 전통 미술", "현대 미술", "영상 미술", "미술 창작", "미술 전시"],
    skillFocus: ["표현 능력", "감상 능력", "창의적 사고", "조형 능력", "비평 능력", "미적 감성"],
    resourceTypes: ["교과서", "미술 도구", "작품 자료", "감상 자료", "디자인 도구", "전시 가이드"]
  },
  "체육": {
    semester1Units: ["건강 체력", "육상 활동", "구기 운동", "표현 활동", "안전 생활", "스포츠 정신"],
    semester2Units: ["체력 단련", "개인 운동", "단체 운동", "레저 스포츠", "응급 처치", "스포츠 문화"],
    skillFocus: ["기초 체력", "운동 기능", "경기 기술", "협동심", "스포츠맨십", "건강 관리"],
    resourceTypes: ["교과서", "운동 기구", "경기 규칙", "동영상 자료", "체력 측정 도구", "안전 가이드"]
  },
  "기술가정": {
    semester1Units: ["기술의 세계", "제품 설계", "가정생활", "영양과 식생활", "의생활", "기술과 발명"],
    semester2Units: ["기술과 미래", "로봇과 자동화", "주거와 생활", "가족과 관계", "소비와 경제", "진로 탐색"],
    skillFocus: ["실천 능력", "문제 해결", "창의적 설계", "생활 기술", "의사 결정", "진로 개발"],
    resourceTypes: ["교과서", "실습 도구", "설계 프로그램", "조리 실습", "제작 재료", "진로 자료"]
  },
  "정보": {
    semester1Units: ["컴퓨터 기초", "정보 윤리", "알고리즘", "프로그래밍 기초", "자료 구조", "문제 해결"],
    semester2Units: ["프로그래밍 심화", "데이터 분석", "인공지능", "정보 보안", "소프트웨어 개발", "컴퓨팅 사고"],
    skillFocus: ["컴퓨팅 사고", "프로그래밍", "문제 해결", "논리적 사고", "정보 활용", "창의적 설계"],
    resourceTypes: ["교과서", "컴퓨터", "프로그래밍 도구", "온라인 학습", "코딩 교재", "프로젝트 가이드"]
  },
  "한문": {
    semester1Units: ["한자의 기초", "한자어 이해", "한문 문장", "고전 읽기", "한자 문화", "서예 활동"],
    semester2Units: ["한자 활용", "한문 독해", "한시 감상", "선현의 가르침", "한자 성어", "한문과 생활"],
    skillFocus: ["한자 이해", "독해 능력", "문화 이해", "표현 능력", "서예 능력", "인문학적 소양"],
    resourceTypes: ["교과서", "한자 카드", "서예 도구", "고전 자료", "한시 자료", "활동지"]
  },
  "실과": {
    semester1Units: ["생활 기술", "목공 활동", "바느질", "요리 실습", "식물 기르기", "기술과 생활"],
    semester2Units: ["컴퓨터 활용", "로봇 기초", "친환경 생활", "경제 생활", "진로 탐색", "발명과 창작"],
    skillFocus: ["실천 능력", "문제 해결", "창의적 사고", "기술 활용", "생활 기술", "진로 개발"],
    resourceTypes: ["교과서", "실습 도구", "조리 도구", "재봉 도구", "컴퓨터", "로봇 키트"]
  }
};

const DEFAULT_BLUEPRINT: SubjectBlueprint = {
  semester1Units: ["기초 개념", "핵심 내용", "심화 학습", "응용 활동", "종합 정리", "평가와 성찰"],
  semester2Units: ["개념 확장", "실전 연습", "탐구 활동", "프로젝트", "종합 활용", "발표와 공유"],
  skillFocus: ["기초 이해", "응용 능력", "분석 능력", "표현 능력", "협동 능력", "창의적 사고"],
  resourceTypes: ["교과서", "활동지", "참고 자료", "멀티미디어", "프로젝트 자료", "평가 도구"]
};

function getBlueprint(subjectName: string): SubjectBlueprint {
  const normalizedName = subjectName.replace(/[0-9]/g, "").replace(/공통/g, "").replace(/통합/g, "").trim();
  
  for (const [key, blueprint] of Object.entries(SUBJECT_BLUEPRINTS)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return blueprint;
    }
  }
  
  if (normalizedName.includes("물리")) return SUBJECT_BLUEPRINTS["과학"];
  if (normalizedName.includes("화학")) return SUBJECT_BLUEPRINTS["과학"];
  if (normalizedName.includes("생명")) return SUBJECT_BLUEPRINTS["과학"];
  if (normalizedName.includes("지구")) return SUBJECT_BLUEPRINTS["과학"];
  if (normalizedName.includes("지리")) return SUBJECT_BLUEPRINTS["사회"];
  if (normalizedName.includes("윤리")) return SUBJECT_BLUEPRINTS["도덕"];
  if (normalizedName.includes("경제")) return SUBJECT_BLUEPRINTS["사회"];
  if (normalizedName.includes("정치")) return SUBJECT_BLUEPRINTS["사회"];
  if (normalizedName.includes("미적분")) return SUBJECT_BLUEPRINTS["수학"];
  if (normalizedName.includes("확률")) return SUBJECT_BLUEPRINTS["수학"];
  if (normalizedName.includes("기하")) return SUBJECT_BLUEPRINTS["수학"];
  if (normalizedName.includes("문학")) return SUBJECT_BLUEPRINTS["국어"];
  if (normalizedName.includes("화법")) return SUBJECT_BLUEPRINTS["국어"];
  if (normalizedName.includes("언어")) return SUBJECT_BLUEPRINTS["국어"];
  if (normalizedName.includes("독해")) return SUBJECT_BLUEPRINTS["영어"];
  if (normalizedName.includes("회화")) return SUBJECT_BLUEPRINTS["영어"];
  if (normalizedName.includes("작문")) return SUBJECT_BLUEPRINTS["영어"];
  
  return DEFAULT_BLUEPRINT;
}

function generateWeeklyContent(
  subjectName: string,
  units: string[],
  skillFocus: string[],
  resourceTypes: string[],
  semester: number,
  gradeLevel: string
): WeeklyContent[] {
  const weeks: WeeklyContent[] = [];
  const semesterLabel = semester === 1 ? "1학기" : "2학기";
  
  const weekPhases = [
    { phase: "도입", suffix: "개념 소개" },
    { phase: "이해", suffix: "기초 학습" },
    { phase: "탐구", suffix: "심화 탐구" },
    { phase: "적용", suffix: "활용 연습" },
    { phase: "확장", suffix: "개념 확장" },
    { phase: "심화", suffix: "심화 학습" },
    { phase: "정리", suffix: "중간 정리" },
    { phase: "응용", suffix: "응용 활동" },
    { phase: "프로젝트", suffix: "프로젝트 활동" },
    { phase: "발표", suffix: "발표와 토론" },
    { phase: "종합", suffix: "종합 연습" },
    { phase: "평가대비", suffix: "평가 대비" },
    { phase: "마무리", suffix: "학기 마무리" },
    { phase: "성찰", suffix: "학습 성찰" }
  ];
  
  for (let week = 1; week <= 14; week++) {
    const unitIndex = Math.floor((week - 1) / 3) % units.length;
    const unit = units[unitIndex] || units[0];
    const phaseInfo = weekPhases[week - 1];
    const skill = skillFocus[(week - 1) % skillFocus.length];
    const resource = resourceTypes[(week - 1) % resourceTypes.length];
    
    let title = "";
    let content = "";
    let objectives = "";
    let resources = "";
    
    if (week === 7) {
      title = "중간 정리 및 평가 대비";
      content = `1~6주차에 학습한 ${subjectName} 내용을 종합적으로 복습하고 정리합니다.`;
      objectives = "학습 내용 점검 및 평가 대비";
      resources = "요점 정리 자료, 기출문제, 복습 활동지";
    } else if (week === 12) {
      title = "기말 정리 및 평가 대비";
      content = `8~11주차에 학습한 ${subjectName} 내용을 종합적으로 복습하고 평가를 대비합니다.`;
      objectives = "학습 내용 종합 및 평가 대비";
      resources = "요점 정리 자료, 기출문제, 종합 문제집";
    } else if (week === 13) {
      title = `${subjectName} 프로젝트 활동`;
      content = `${semesterLabel} 학습 내용을 바탕으로 프로젝트를 수행하고 결과물을 제작합니다.`;
      objectives = "종합적 활용 능력 및 창의적 표현";
      resources = "프로젝트 가이드, 발표 자료, 창작 도구";
    } else if (week === 14) {
      title = `${semesterLabel} 학습 마무리`;
      content = `${semesterLabel} ${subjectName} 학습을 성찰하고 다음 학기를 준비합니다.`;
      objectives = "학습 성찰 및 자기 평가";
      resources = "성찰 일지, 포트폴리오, 다음 학기 안내";
    } else {
      title = `${unit} - ${phaseInfo.suffix}`;
      content = `${gradeLevel} ${subjectName}의 '${unit}' 단원에서 ${phaseInfo.phase} 단계 학습을 진행합니다.`;
      objectives = `${skill} 향상 및 ${unit} 이해`;
      resources = `${resource}, ${subjectName} ${unitIndex + 1}단원 자료`;
    }
    
    weeks.push({
      week,
      title,
      content,
      objectives,
      resources
    });
  }
  
  return weeks;
}

export function generateSubjectCurriculum(
  subjectId: string,
  subjectName: string,
  schoolLevel: SchoolLevel,
  grade: number
): SubjectCurriculumContent {
  const blueprint = getBlueprint(subjectName);
  
  let gradeLevel = "";
  switch (schoolLevel) {
    case "elementary":
      gradeLevel = `초등학교 ${grade}학년`;
      break;
    case "middle":
      gradeLevel = `중학교 ${grade}학년`;
      break;
    case "high":
      gradeLevel = `고등학교 ${grade}학년`;
      break;
  }
  
  const semester1Content = generateWeeklyContent(
    subjectName,
    blueprint.semester1Units,
    blueprint.skillFocus,
    blueprint.resourceTypes,
    1,
    gradeLevel
  );
  
  const semester2Content = generateWeeklyContent(
    subjectName,
    blueprint.semester2Units,
    blueprint.skillFocus,
    blueprint.resourceTypes,
    2,
    gradeLevel
  );
  
  return {
    subjectId,
    subjectName,
    semesters: [
      { semester: "2025-1", weeks: semester1Content },
      { semester: "2025-2", weeks: semester2Content }
    ]
  };
}

export function generateAllCurriculumContent(
  schoolLevel: SchoolLevel,
  grade: number,
  subjects: Array<{ id: string; name: string }>
): SubjectCurriculumContent[] {
  return subjects.map(subject => 
    generateSubjectCurriculum(subject.id, subject.name, schoolLevel, grade)
  );
}
