export type CurriculumSubject = {
  id: string;
  name: string;
  category: string;
  color: string;
  icon: string;
  description: string;
  achievementStandards: string[];
  semesters: {
    semester: string;
    weeks: WeekContent[];
  }[];
};

export type WeekContent = {
  week: number;
  title: string;
  content: string;
  objectives: string;
  resources: string;
};

export const HIGH_SCHOOL_CURRICULUM: CurriculumSubject[] = [
  {
    id: "korean",
    name: "국어",
    category: "공통과목",
    color: "#ef4444",
    icon: "📚",
    description: "언어와 문학에 대한 이해와 표현 능력을 기르는 과목",
    achievementStandards: [
      "[10국어01-01] 언어의 본질과 기능을 이해한다.",
      "[10국어01-02] 다양한 유형의 담화와 글을 듣고 읽으며 의미를 파악한다.",
      "[10국어02-01] 설명 방법과 논증 방법을 사용하여 글을 쓴다.",
      "[10국어03-01] 문학의 본질과 기능을 이해한다.",
      "[10국어03-02] 다양한 갈래의 문학 작품을 읽고 감상한다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "언어의 본질", content: "언어의 정의와 특성, 언어와 사고의 관계를 학습합니다.", objectives: "언어의 본질적 특성 이해", resources: "교과서 1단원, 언어학 개론 자료" },
          { week: 2, title: "언어의 기능", content: "언어의 다양한 기능(정보 전달, 표현, 호소 등)을 탐구합니다.", objectives: "언어 기능별 특성 파악", resources: "교과서 1단원, 활동지" },
          { week: 3, title: "듣기의 원리", content: "듣기의 과정과 전략, 효과적인 청취 방법을 익힙니다.", objectives: "능동적 청취 능력 향상", resources: "교과서 2단원, 듣기 자료" },
          { week: 4, title: "읽기의 원리", content: "읽기의 과정과 전략, 독해력 향상 방법을 학습합니다.", objectives: "다양한 읽기 전략 습득", resources: "교과서 2단원, 지문 자료" },
          { week: 5, title: "설명하는 글쓰기", content: "설명문의 구조와 설명 방법(정의, 예시, 비교 등)을 익힙니다.", objectives: "효과적인 설명문 작성", resources: "교과서 3단원, 예시문" },
          { week: 6, title: "논증하는 글쓰기", content: "논증의 구조와 방법, 설득력 있는 글쓰기를 연습합니다.", objectives: "논리적 글쓰기 능력 배양", resources: "교과서 3단원, 논술 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리 노트, 기출문제" },
          { week: 8, title: "문학의 본질", content: "문학의 정의, 특성, 기능을 이해합니다.", objectives: "문학의 본질적 특성 파악", resources: "교과서 4단원, 문학 이론서" },
          { week: 9, title: "시의 이해", content: "시의 요소(운율, 심상, 비유)와 감상 방법을 학습합니다.", objectives: "시 작품 분석 능력 향상", resources: "교과서 4단원, 시 작품집" },
          { week: 10, title: "소설의 이해", content: "소설의 요소(인물, 사건, 배경)와 서술 방식을 탐구합니다.", objectives: "소설 작품 분석 능력 향상", resources: "교과서 5단원, 소설 작품" },
          { week: 11, title: "극문학의 이해", content: "희곡과 시나리오의 특성, 극적 요소를 이해합니다.", objectives: "극문학 감상 능력 배양", resources: "교과서 5단원, 희곡 작품" },
          { week: 12, title: "수필의 이해", content: "수필의 특성과 다양한 수필 작품을 감상합니다.", objectives: "수필 감상 및 작성 능력", resources: "교과서 5단원, 수필 작품집" },
          { week: 13, title: "문학과 삶", content: "문학이 삶에 미치는 영향과 문학의 사회적 역할을 탐구합니다.", objectives: "문학과 현실의 관계 이해", resources: "교과서 6단원, 토론 자료" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리 노트, 기출문제" },
          { week: 15, title: "창작 활동", content: "배운 내용을 바탕으로 창작 글쓰기를 실습합니다.", objectives: "창의적 글쓰기 능력 향상", resources: "창작 가이드, 피드백 체크리스트" },
          { week: 16, title: "1학기 마무리", content: "1학기 학습 내용을 되돌아보고 2학기를 준비합니다.", objectives: "학습 성찰 및 계획 수립", resources: "포트폴리오, 자기평가서" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "매체 언어의 이해", content: "매체의 특성과 매체 언어의 표현 방식을 학습합니다.", objectives: "매체 리터러시 기초 이해", resources: "교과서 7단원, 매체 자료" },
          { week: 2, title: "매체 자료 분석", content: "다양한 매체 자료를 비판적으로 분석하는 방법을 익힙니다.", objectives: "비판적 매체 분석 능력", resources: "교과서 7단원, 분석 활동지" },
          { week: 3, title: "토론과 토의", content: "토론과 토의의 절차와 방법, 효과적인 의사소통을 연습합니다.", objectives: "합리적 의사소통 능력 향상", resources: "교과서 8단원, 토론 주제 자료" },
          { week: 4, title: "발표와 연설", content: "효과적인 발표와 연설의 방법, 공적 말하기를 학습합니다.", objectives: "발표 능력 및 자신감 향상", resources: "교과서 8단원, 발표 평가표" },
          { week: 5, title: "고전 시가 감상", content: "한국 고전 시가(향가, 시조, 가사)를 이해하고 감상합니다.", objectives: "고전 시가의 특성 이해", resources: "교과서 9단원, 고전 작품집" },
          { week: 6, title: "고전 산문 감상", content: "한국 고전 산문(설화, 고전 소설)을 이해하고 감상합니다.", objectives: "고전 산문의 특성 이해", resources: "교과서 9단원, 고전 작품집" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리 노트, 기출문제" },
          { week: 8, title: "현대 시 감상", content: "현대시의 특징과 다양한 현대시 작품을 감상합니다.", objectives: "현대시 분석 능력 심화", resources: "교과서 10단원, 현대시 선집" },
          { week: 9, title: "현대 소설 감상", content: "현대 소설의 특징과 다양한 작품을 감상합니다.", objectives: "현대 소설 분석 능력 심화", resources: "교과서 10단원, 현대 소설집" },
          { week: 10, title: "비평과 감상문", content: "문학 작품에 대한 비평문과 감상문 작성법을 익힙니다.", objectives: "문학 비평 능력 향상", resources: "교과서 11단원, 비평문 예시" },
          { week: 11, title: "언어와 국어 생활", content: "올바른 국어 생활과 언어 예절을 탐구합니다.", objectives: "바람직한 언어 생활 실천", resources: "교과서 12단원, 국어 규범 자료" },
          { week: 12, title: "문법의 이해", content: "음운, 단어, 문장 등 국어 문법 체계를 학습합니다.", objectives: "국어 문법 체계 이해", resources: "교과서 12단원, 문법 학습지" },
          { week: 13, title: "통합 프로젝트", content: "언어와 문학을 통합한 창의적 프로젝트를 수행합니다.", objectives: "종합적 국어 능력 발휘", resources: "프로젝트 가이드, 발표 자료" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리 노트, 기출문제" },
          { week: 15, title: "독서 포트폴리오", content: "1년간 읽은 책을 정리하고 독서 포트폴리오를 완성합니다.", objectives: "독서 습관 정착", resources: "독서 기록장, 포트폴리오 양식" },
          { week: 16, title: "2학기 마무리", content: "1년간의 국어 학습을 되돌아보고 성장을 점검합니다.", objectives: "학습 성찰 및 성장 확인", resources: "자기평가서, 학습 성찰지" }
        ]
      }
    ]
  },
  {
    id: "math",
    name: "수학",
    category: "공통과목",
    color: "#3b82f6",
    icon: "📐",
    description: "수학적 사고력과 문제 해결 능력을 기르는 과목",
    achievementStandards: [
      "[10수학01-01] 다항식의 사칙연산을 수행할 수 있다.",
      "[10수학01-02] 인수분해를 이용하여 다항식을 간단히 할 수 있다.",
      "[10수학02-01] 복소수의 사칙연산을 수행할 수 있다.",
      "[10수학03-01] 이차방정식과 이차함수의 관계를 이해한다.",
      "[10수학04-01] 여러 가지 부등식을 풀 수 있다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "다항식의 연산 (1)", content: "다항식의 덧셈, 뺄셈, 곱셈의 기본 개념을 학습합니다.", objectives: "다항식의 기본 연산 이해", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "다항식의 연산 (2)", content: "다항식의 나눗셈과 조립제법을 학습합니다.", objectives: "조립제법 활용 능력", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "항등식과 나머지정리", content: "항등식의 성질과 나머지정리, 인수정리를 이해합니다.", objectives: "정리의 활용 능력 향상", resources: "교과서 1단원, 심화 문제" },
          { week: 4, title: "인수분해 (1)", content: "인수분해의 기본 공식과 방법을 학습합니다.", objectives: "기본 인수분해 능력 습득", resources: "교과서 2단원, 공식 정리표" },
          { week: 5, title: "인수분해 (2)", content: "복잡한 다항식의 인수분해 기법을 익힙니다.", objectives: "고급 인수분해 능력", resources: "교과서 2단원, 심화 문제" },
          { week: 6, title: "복소수의 뜻과 성질", content: "복소수의 정의, 허수단위, 켤레복소수를 학습합니다.", objectives: "복소수 개념 이해", resources: "교과서 3단원, 개념 정리" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "복소수의 사칙연산", content: "복소수의 덧셈, 뺄셈, 곱셈, 나눗셈을 연습합니다.", objectives: "복소수 연산 숙달", resources: "교과서 3단원, 연습문제" },
          { week: 9, title: "이차방정식 (1)", content: "이차방정식의 풀이법(인수분해, 근의 공식)을 학습합니다.", objectives: "이차방정식 풀이 능력", resources: "교과서 4단원, 문제집" },
          { week: 10, title: "이차방정식 (2)", content: "판별식과 근과 계수의 관계를 이해합니다.", objectives: "판별식 활용 능력", resources: "교과서 4단원, 심화 문제" },
          { week: 11, title: "이차함수의 그래프", content: "이차함수의 그래프와 성질, 평행이동을 학습합니다.", objectives: "이차함수 그래프 이해", resources: "교과서 5단원, 그래프 도구" },
          { week: 12, title: "이차방정식과 이차함수", content: "이차방정식과 이차함수의 관계를 탐구합니다.", objectives: "두 개념의 연결 이해", resources: "교과서 5단원, 통합 문제" },
          { week: 13, title: "이차함수의 최대·최소", content: "이차함수의 최댓값, 최솟값 문제를 해결합니다.", objectives: "실생활 문제 해결 능력", resources: "교과서 5단원, 응용 문제" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "심화 문제 풀이", content: "1학기 전범위 심화 문제를 풀어봅니다.", objectives: "문제 해결 능력 강화", resources: "심화 문제집, 해설지" },
          { week: 16, title: "1학기 마무리", content: "1학기 학습 내용을 정리하고 2학기를 준비합니다.", objectives: "학습 성찰 및 계획", resources: "오답 노트, 개념 정리" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "여러 가지 방정식 (1)", content: "삼차방정식과 사차방정식의 풀이법을 학습합니다.", objectives: "고차방정식 풀이 능력", resources: "교과서 6단원, 연습문제" },
          { week: 2, title: "여러 가지 방정식 (2)", content: "연립이차방정식과 연립일차방정식을 풀어봅니다.", objectives: "연립방정식 해결 능력", resources: "교과서 6단원, 문제집" },
          { week: 3, title: "일차부등식", content: "일차부등식의 성질과 풀이법을 학습합니다.", objectives: "일차부등식 풀이 능력", resources: "교과서 7단원, 개념 정리" },
          { week: 4, title: "이차부등식", content: "이차부등식과 이차함수의 관계를 이해하고 풀이합니다.", objectives: "이차부등식 풀이 능력", resources: "교과서 7단원, 그래프 활용" },
          { week: 5, title: "연립부등식", content: "연립일차부등식과 연립이차부등식을 풀어봅니다.", objectives: "연립부등식 해결 능력", resources: "교과서 7단원, 심화 문제" },
          { week: 6, title: "절댓값을 포함한 부등식", content: "절댓값이 포함된 방정식과 부등식을 풀이합니다.", objectives: "절댓값 부등식 풀이", resources: "교과서 7단원, 유형별 문제" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "평면좌표", content: "좌표평면에서의 점, 선분의 내분점과 외분점을 학습합니다.", objectives: "좌표 기하 기초 이해", resources: "교과서 8단원, 좌표 활용" },
          { week: 9, title: "직선의 방정식 (1)", content: "직선의 방정식의 여러 가지 형태를 학습합니다.", objectives: "직선의 방정식 이해", resources: "교과서 8단원, 연습문제" },
          { week: 10, title: "직선의 방정식 (2)", content: "두 직선의 위치 관계와 점과 직선 사이의 거리를 구합니다.", objectives: "직선 관계 분석 능력", resources: "교과서 8단원, 심화 문제" },
          { week: 11, title: "원의 방정식 (1)", content: "원의 방정식의 표준형과 일반형을 학습합니다.", objectives: "원의 방정식 이해", resources: "교과서 9단원, 개념 정리" },
          { week: 12, title: "원의 방정식 (2)", content: "원과 직선의 위치 관계, 접선의 방정식을 구합니다.", objectives: "원과 직선 관계 분석", resources: "교과서 9단원, 문제집" },
          { week: 13, title: "도형의 이동", content: "평행이동과 대칭이동을 이해하고 활용합니다.", objectives: "도형 이동 개념 이해", resources: "교과서 9단원, 변환 문제" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "종합 문제 풀이", content: "1년간 배운 내용을 종합한 문제를 풀어봅니다.", objectives: "통합적 문제 해결 능력", resources: "종합 문제집, 해설지" },
          { week: 16, title: "2학기 마무리", content: "1년간의 수학 학습을 돌아보고 2학년을 준비합니다.", objectives: "학습 성찰 및 계획", resources: "오답 노트, 학습 계획서" }
        ]
      }
    ]
  },
  {
    id: "english",
    name: "영어",
    category: "공통과목",
    color: "#10b981",
    icon: "🌍",
    description: "영어 의사소통 능력과 글로벌 역량을 기르는 과목",
    achievementStandards: [
      "[10영어01-01] 일상생활이나 친숙한 일반적 주제에 관한 말을 듣고 세부 정보를 파악할 수 있다.",
      "[10영어02-01] 일상생활이나 친숙한 일반적 주제에 관해 듣거나 읽고 세부 정보를 말할 수 있다.",
      "[10영어03-01] 비교적 다양한 주제에 관한 글을 읽고 세부 정보를 파악할 수 있다.",
      "[10영어04-01] 일상생활이나 친숙한 일반적 주제에 관해 듣거나 읽고 세부 정보를 기록할 수 있다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "New Beginnings", content: "학교생활과 새로운 시작에 관한 어휘와 표현을 학습합니다.", objectives: "자기소개 및 학교생활 표현 습득", resources: "교과서 Lesson 1, 단어장" },
          { week: 2, title: "현재시제 완벽 정리", content: "현재시제의 다양한 용법과 현재진행형을 복습합니다.", objectives: "현재시제 문법 마스터", resources: "문법 학습지, 연습문제" },
          { week: 3, title: "Dreams and Goals", content: "꿈과 목표에 관한 다양한 표현과 어휘를 학습합니다.", objectives: "미래 계획 표현 능력 향상", resources: "교과서 Lesson 2, 리딩 자료" },
          { week: 4, title: "과거시제와 과거진행", content: "과거시제와 과거진행형의 용법을 정리합니다.", objectives: "과거 사건 서술 능력 향상", resources: "문법 학습지, 작문 연습" },
          { week: 5, title: "Culture and Society", content: "다양한 문화와 사회에 관한 지문을 읽고 토론합니다.", objectives: "문화 이해력 및 토론 능력", resources: "교과서 Lesson 3, 토론 가이드" },
          { week: 6, title: "완료시제 기초", content: "현재완료시제의 개념과 용법을 학습합니다.", objectives: "현재완료 기본 이해", resources: "문법 학습지, 예문집" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "Technology and Life", content: "기술과 일상생활에 관한 어휘와 독해를 학습합니다.", objectives: "기술 관련 영어 표현 습득", resources: "교과서 Lesson 4, IT 어휘집" },
          { week: 9, title: "관계대명사", content: "관계대명사 who, which, that의 용법을 학습합니다.", objectives: "복문 구성 능력 향상", resources: "문법 학습지, 연습문제" },
          { week: 10, title: "Environment", content: "환경 문제와 관련된 어휘와 표현을 학습합니다.", objectives: "환경 관련 의견 표현 능력", resources: "교과서 Lesson 5, 환경 기사" },
          { week: 11, title: "조동사 정리", content: "can, may, must, should 등 조동사의 용법을 정리합니다.", objectives: "조동사 활용 능력 마스터", resources: "문법 학습지, 회화 연습" },
          { week: 12, title: "Essay Writing Basics", content: "영어 에세이의 기본 구조와 작성법을 익힙니다.", objectives: "단락 구성 및 에세이 작성", resources: "작문 가이드, 예시 에세이" },
          { week: 13, title: "Communication Skills", content: "효과적인 의사소통을 위한 표현과 전략을 학습합니다.", objectives: "실용 영어 회화 능력 향상", resources: "교과서 Lesson 6, 롤플레이 자료" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "영어 프레젠테이션", content: "영어로 발표하는 방법과 기술을 연습합니다.", objectives: "영어 발표 능력 향상", resources: "발표 가이드, PPT 템플릿" },
          { week: 16, title: "1학기 마무리", content: "1학기 학습 내용을 정리하고 성찰합니다.", objectives: "학습 성찰 및 계획 수립", resources: "포트폴리오, 자기평가서" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "Media and Information", content: "미디어와 정보에 관한 어휘와 독해를 학습합니다.", objectives: "미디어 리터러시 영어 표현", resources: "교과서 Lesson 7, 뉴스 기사" },
          { week: 2, title: "수동태", content: "능동태와 수동태의 전환 및 활용을 학습합니다.", objectives: "수동태 문장 구성 능력", resources: "문법 학습지, 변환 연습" },
          { week: 3, title: "Health and Wellness", content: "건강과 웰빙에 관한 표현과 어휘를 학습합니다.", objectives: "건강 관련 영어 표현 습득", resources: "교과서 Lesson 8, 헬스 어휘" },
          { week: 4, title: "to부정사와 동명사", content: "to부정사와 동명사의 용법과 차이를 학습합니다.", objectives: "준동사 활용 능력 향상", resources: "문법 학습지, 유형별 문제" },
          { week: 5, title: "Science and Discovery", content: "과학과 발견에 관한 지문을 읽고 토론합니다.", objectives: "과학 영어 독해력 향상", resources: "교과서 Lesson 9, 과학 기사" },
          { week: 6, title: "분사와 분사구문", content: "현재분사, 과거분사와 분사구문을 학습합니다.", objectives: "분사 활용 문장 구성", resources: "문법 학습지, 고급 문제" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "Arts and Entertainment", content: "예술과 엔터테인먼트에 관한 어휘와 표현을 학습합니다.", objectives: "문화 예술 관련 표현 습득", resources: "교과서 Lesson 10, 리뷰 작성" },
          { week: 9, title: "가정법 기초", content: "가정법 과거와 가정법 과거완료를 학습합니다.", objectives: "가정법 기본 이해 및 활용", resources: "문법 학습지, 예문 연습" },
          { week: 10, title: "Global Issues", content: "세계적 이슈에 관한 지문을 읽고 의견을 나눕니다.", objectives: "글로벌 이슈 영어 표현", resources: "교과서 Lesson 11, 토론 자료" },
          { week: 11, title: "비교급과 최상급", content: "형용사와 부사의 비교급, 최상급 표현을 정리합니다.", objectives: "비교 표현 마스터", resources: "문법 학습지, 비교 표현 연습" },
          { week: 12, title: "Reading Strategies", content: "다양한 독해 전략(스키밍, 스캐닝 등)을 연습합니다.", objectives: "효율적 독해 능력 향상", resources: "독해 전략 가이드, 지문" },
          { week: 13, title: "Writing Workshop", content: "다양한 글쓰기 유형을 연습하고 피드백을 받습니다.", objectives: "영어 작문 능력 향상", resources: "작문 템플릿, 피드백 체크리스트" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "영어 프로젝트", content: "1년간 배운 내용을 활용한 통합 프로젝트를 수행합니다.", objectives: "종합적 영어 활용 능력", resources: "프로젝트 가이드, 평가 기준" },
          { week: 16, title: "2학기 마무리", content: "1년간의 영어 학습을 돌아보고 2학년을 준비합니다.", objectives: "학습 성찰 및 계획 수립", resources: "포트폴리오, 학습 계획서" }
        ]
      }
    ]
  },
  {
    id: "korean-history",
    name: "한국사",
    category: "공통과목",
    color: "#8b5cf6",
    icon: "🏛️",
    description: "한국 역사에 대한 이해를 통해 정체성을 형성하는 과목",
    achievementStandards: [
      "[10한사01-01] 고대 국가의 지배 체제를 이해하고 변화 과정을 파악한다.",
      "[10한사02-01] 고려의 통치 체제와 국제 질서의 변동을 이해한다.",
      "[10한사03-01] 조선 시대 정치 운영과 세계관의 변화를 분석한다.",
      "[10한사04-01] 개항 이후 근대 국가 수립 운동을 탐구한다.",
      "[10한사05-01] 대한민국의 발전 과정을 이해하고 미래를 전망한다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "선사 시대와 국가의 형성", content: "구석기, 신석기, 청동기 시대와 고조선의 성립을 학습합니다.", objectives: "선사 시대의 특징 이해", resources: "교과서 1단원, 유물 사진" },
          { week: 2, title: "삼국의 성립과 발전", content: "고구려, 백제, 신라의 성립과 발전 과정을 탐구합니다.", objectives: "삼국의 특징 비교 분석", resources: "교과서 1단원, 지도 자료" },
          { week: 3, title: "삼국의 문화와 대외 교류", content: "삼국의 문화적 특징과 대외 관계를 이해합니다.", objectives: "삼국 문화의 특성 파악", resources: "교과서 1단원, 문화재 자료" },
          { week: 4, title: "남북국 시대", content: "통일신라와 발해의 성립과 발전을 학습합니다.", objectives: "남북국 시대의 특징 이해", resources: "교과서 2단원, 비교 학습지" },
          { week: 5, title: "고려의 성립과 통치 체제", content: "고려의 건국과 정치 제도를 탐구합니다.", objectives: "고려 정치 제도의 특징", resources: "교과서 2단원, 제도 정리표" },
          { week: 6, title: "고려의 대외 관계", content: "거란, 몽골과의 관계 및 대외 정책을 이해합니다.", objectives: "고려의 대외 관계 분석", resources: "교과서 2단원, 역사 지도" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "고려의 사회와 문화", content: "고려의 사회 구조와 문화적 특징을 학습합니다.", objectives: "고려 문화의 특성 이해", resources: "교과서 2단원, 문화재 사진" },
          { week: 9, title: "조선의 건국과 통치 체제", content: "조선의 건국 과정과 정치 제도를 탐구합니다.", objectives: "조선 정치 제도 이해", resources: "교과서 3단원, 제도 비교표" },
          { week: 10, title: "조선 전기의 대외 관계", content: "조선 전기의 외교 정책과 대외 관계를 이해합니다.", objectives: "조선의 외교 정책 분석", resources: "교과서 3단원, 외교 사료" },
          { week: 11, title: "양 난과 조선 후기 정치", content: "임진왜란, 병자호란과 조선 후기 정치 변화를 학습합니다.", objectives: "양 난의 영향 분석", resources: "교과서 3단원, 전쟁사 자료" },
          { week: 12, title: "조선 후기 사회 변동", content: "조선 후기 경제, 사회, 사상의 변화를 탐구합니다.", objectives: "조선 후기 변동 요인 파악", resources: "교과서 3단원, 사료 분석" },
          { week: 13, title: "조선의 문화와 과학", content: "조선의 유교 문화와 과학 기술 발전을 학습합니다.", objectives: "조선 문화의 특성 이해", resources: "교과서 3단원, 문화재 자료" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "역사 탐구 프로젝트", content: "선택한 시대에 대한 심화 탐구를 수행합니다.", objectives: "역사 탐구 능력 향상", resources: "탐구 가이드, 발표 자료" },
          { week: 16, title: "1학기 마무리", content: "1학기 학습 내용을 정리하고 성찰합니다.", objectives: "학습 성찰 및 계획", resources: "연표 정리, 자기평가서" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "외세의 침략과 개항", content: "개항의 배경과 과정, 불평등 조약을 학습합니다.", objectives: "개항기의 특징 이해", resources: "교과서 4단원, 조약 분석" },
          { week: 2, title: "개화 운동과 근대 개혁", content: "개화파의 활동과 갑신정변을 탐구합니다.", objectives: "근대 개혁의 특징 분석", resources: "교과서 4단원, 개혁안 비교" },
          { week: 3, title: "동학 농민 운동", content: "동학 농민 운동의 전개와 의의를 이해합니다.", objectives: "농민 운동의 역사적 의의", resources: "교과서 4단원, 사료 분석" },
          { week: 4, title: "대한제국과 국권 수호 운동", content: "대한제국의 성립과 국권 수호 운동을 학습합니다.", objectives: "국권 수호 운동 분석", resources: "교과서 4단원, 독립운동 자료" },
          { week: 5, title: "일제 강점기의 민족 운동", content: "3·1 운동과 다양한 민족 운동을 탐구합니다.", objectives: "민족 운동의 특징 이해", resources: "교과서 5단원, 운동사 자료" },
          { week: 6, title: "일제 강점기의 사회와 문화", content: "일제 강점기 사회 변화와 문화적 저항을 학습합니다.", objectives: "강점기 사회상 파악", resources: "교과서 5단원, 사진 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "광복과 대한민국 정부 수립", content: "광복 과정과 대한민국 정부 수립을 이해합니다.", objectives: "대한민국 건국 과정 이해", resources: "교과서 5단원, 정치사 자료" },
          { week: 9, title: "6·25 전쟁과 분단", content: "6·25 전쟁의 전개와 결과를 탐구합니다.", objectives: "전쟁의 영향 분석", resources: "교과서 5단원, 전쟁 자료" },
          { week: 10, title: "민주주의의 시련과 발전", content: "4·19 혁명부터 6월 민주 항쟁까지를 학습합니다.", objectives: "민주화 과정 이해", resources: "교과서 6단원, 민주화 운동사" },
          { week: 11, title: "경제 성장과 사회 변화", content: "경제 개발과 산업화, 사회 변화를 탐구합니다.", objectives: "현대 사회 변화 분석", resources: "교과서 6단원, 통계 자료" },
          { week: 12, title: "북한의 역사와 통일 노력", content: "북한의 역사와 남북 관계, 통일 정책을 이해합니다.", objectives: "통일 문제에 대한 이해", resources: "교과서 6단원, 통일 자료" },
          { week: 13, title: "세계 속의 대한민국", content: "대한민국의 국제적 위상과 역할을 탐구합니다.", objectives: "글로벌 시대의 한국 이해", resources: "교과서 6단원, 시사 자료" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "역사 프로젝트 발표", content: "현대사 관련 주제로 심화 탐구를 발표합니다.", objectives: "역사 탐구 능력 심화", resources: "발표 자료, 평가 기준" },
          { week: 16, title: "2학기 마무리", content: "1년간의 한국사 학습을 정리하고 성찰합니다.", objectives: "역사 의식 함양", resources: "종합 연표, 학습 성찰지" }
        ]
      }
    ]
  },
  {
    id: "integrated-social",
    name: "통합사회",
    category: "공통과목",
    color: "#f59e0b",
    icon: "🌏",
    description: "사회 현상에 대한 통합적 이해력을 기르는 과목",
    achievementStandards: [
      "[10통사01-01] 인간, 사회, 환경의 상호 관계를 통합적으로 이해한다.",
      "[10통사02-01] 자연환경과 인간 생활의 관계를 분석한다.",
      "[10통사03-01] 인권 보장과 헌법의 관계를 이해한다.",
      "[10통사04-01] 사회 정의와 불평등 문제를 탐구한다.",
      "[10통사05-01] 지속 가능한 발전의 의미와 실천 방안을 모색한다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "인간, 사회, 환경과 행복", content: "행복의 의미와 조건, 다양한 관점을 탐구합니다.", objectives: "행복에 대한 통합적 이해", resources: "교과서 1단원, 토론 자료" },
          { week: 2, title: "시간과 공간의 변화", content: "시대와 지역에 따른 삶의 방식 변화를 이해합니다.", objectives: "시공간적 관점의 중요성", resources: "교과서 1단원, 지도 자료" },
          { week: 3, title: "자연환경과 인간", content: "자연환경이 인간 생활에 미치는 영향을 탐구합니다.", objectives: "환경과 인간의 관계 이해", resources: "교과서 2단원, 기후 자료" },
          { week: 4, title: "인간과 자연의 관계", content: "환경 문제와 지속 가능한 발전을 모색합니다.", objectives: "환경 문제 해결 방안 탐색", resources: "교과서 2단원, 환경 보고서" },
          { week: 5, title: "생활 공간과 사회", content: "도시와 농촌, 생활 공간의 변화를 이해합니다.", objectives: "공간 변화의 특성 파악", resources: "교과서 2단원, 도시 사진" },
          { week: 6, title: "인권의 의미와 역사", content: "인권의 개념과 발전 과정을 학습합니다.", objectives: "인권의 역사적 발전 이해", resources: "교과서 3단원, 인권 선언문" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "헌법과 인권 보장", content: "헌법의 기본권과 인권 보장 제도를 이해합니다.", objectives: "헌법적 인권 보장 이해", resources: "교과서 3단원, 헌법 조문" },
          { week: 9, title: "인권 문제와 해결", content: "현대 사회의 인권 문제와 해결 방안을 탐구합니다.", objectives: "인권 문제 해결 능력", resources: "교과서 3단원, 사례 연구" },
          { week: 10, title: "시장 경제와 금융", content: "시장 경제의 원리와 금융 생활을 학습합니다.", objectives: "경제 원리의 기초 이해", resources: "교과서 4단원, 경제 뉴스" },
          { week: 11, title: "자산 관리와 금융 생활", content: "합리적인 자산 관리와 금융 상품을 이해합니다.", objectives: "금융 역량 기초 함양", resources: "교과서 4단원, 금융 가이드" },
          { week: 12, title: "사회 정의의 의미", content: "정의의 다양한 관점과 사회 정의를 탐구합니다.", objectives: "사회 정의 개념 이해", resources: "교과서 5단원, 철학 자료" },
          { week: 13, title: "불평등 문제와 해결", content: "사회적 불평등 문제와 해결 방안을 모색합니다.", objectives: "불평등 해소 방안 탐색", resources: "교과서 5단원, 통계 자료" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "사회 탐구 프로젝트", content: "사회 문제에 대한 통합적 탐구를 수행합니다.", objectives: "통합적 탐구 능력 향상", resources: "프로젝트 가이드, 발표 자료" },
          { week: 16, title: "1학기 마무리", content: "1학기 학습 내용을 정리하고 성찰합니다.", objectives: "학습 성찰 및 계획", resources: "자기평가서, 포트폴리오" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "문화의 이해", content: "문화의 의미와 특성, 문화 다양성을 학습합니다.", objectives: "문화 다양성 존중 자세", resources: "교과서 6단원, 문화 비교 자료" },
          { week: 2, title: "문화 변동과 다문화", content: "문화 변동과 다문화 사회를 이해합니다.", objectives: "다문화 시대의 이해", resources: "교과서 6단원, 다문화 사례" },
          { week: 3, title: "세계화와 평화", content: "세계화의 양상과 국제 평화를 탐구합니다.", objectives: "세계 시민 의식 함양", resources: "교과서 7단원, 국제 뉴스" },
          { week: 4, title: "국제 사회와 한반도", content: "국제 질서와 한반도 평화를 이해합니다.", objectives: "한반도 평화의 중요성", resources: "교과서 7단원, 통일 자료" },
          { week: 5, title: "지속 가능한 발전", content: "지속 가능한 발전의 개념과 목표를 학습합니다.", objectives: "지속 가능성의 중요성 인식", resources: "교과서 8단원, UN SDGs" },
          { week: 6, title: "환경 문제와 대응", content: "기후 변화와 환경 문제 대응 방안을 탐구합니다.", objectives: "환경 문제 해결 의지", resources: "교과서 8단원, 환경 보고서" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "미래 사회와 기술", content: "4차 산업혁명과 미래 사회 변화를 예측합니다.", objectives: "미래 사회 적응 준비", resources: "교과서 9단원, 기술 자료" },
          { week: 9, title: "인공지능과 사회 변화", content: "AI 시대의 사회 변화와 윤리 문제를 탐구합니다.", objectives: "기술 윤리 의식 함양", resources: "교과서 9단원, AI 사례" },
          { week: 10, title: "사회 참여와 시민", content: "시민 참여의 의미와 방법을 학습합니다.", objectives: "민주 시민 의식 함양", resources: "교과서 9단원, 참여 사례" },
          { week: 11, title: "공동체와 사회 통합", content: "공동체 의식과 사회 통합 방안을 탐구합니다.", objectives: "공동체 의식 함양", resources: "교과서 9단원, 공동체 활동" },
          { week: 12, title: "미래 세대를 위한 책임", content: "미래 세대에 대한 책임과 지속 가능한 삶을 모색합니다.", objectives: "세대 간 책임 인식", resources: "교과서 9단원, 미래 계획" },
          { week: 13, title: "통합 프로젝트", content: "사회 문제에 대한 통합적 해결 방안을 발표합니다.", objectives: "통합적 문제 해결 능력", resources: "프로젝트 자료, 발표 준비" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "시민 실천 활동", content: "배운 내용을 바탕으로 시민 실천 활동을 계획합니다.", objectives: "시민 실천 의지 함양", resources: "실천 계획서, 활동 가이드" },
          { week: 16, title: "2학기 마무리", content: "1년간의 통합사회 학습을 정리하고 성찰합니다.", objectives: "학습 성찰 및 성장 확인", resources: "포트폴리오, 자기평가서" }
        ]
      }
    ]
  },
  {
    id: "integrated-science",
    name: "통합과학",
    category: "공통과목",
    color: "#06b6d4",
    icon: "🔬",
    description: "자연 현상에 대한 통합적 이해력을 기르는 과목",
    achievementStandards: [
      "[10통과01-01] 물질의 기원과 우주의 형성 과정을 이해한다.",
      "[10통과02-01] 자연의 구성 물질과 화학 결합을 탐구한다.",
      "[10통과03-01] 역학적 시스템과 에너지 전환을 이해한다.",
      "[10통과04-01] 생명 시스템의 구성과 생명 현상을 탐구한다.",
      "[10통과05-01] 환경과 에너지 문제를 과학적으로 분석한다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "우주의 시작", content: "빅뱅 우주론과 우주의 형성 과정을 학습합니다.", objectives: "우주의 기원 이해", resources: "교과서 1단원, 우주 영상" },
          { week: 2, title: "원소의 생성", content: "별의 진화와 원소의 생성 과정을 탐구합니다.", objectives: "원소 생성 과정 이해", resources: "교과서 1단원, 별의 진화 자료" },
          { week: 3, title: "태양계와 지구", content: "태양계의 형성과 지구의 탄생을 학습합니다.", objectives: "지구 환경 형성 이해", resources: "교과서 1단원, 행성 자료" },
          { week: 4, title: "물질의 규칙성과 원소", content: "원소의 주기적 성질과 주기율표를 이해합니다.", objectives: "원소의 규칙성 파악", resources: "교과서 2단원, 주기율표" },
          { week: 5, title: "화학 결합", content: "이온 결합, 공유 결합의 원리를 학습합니다.", objectives: "화학 결합 원리 이해", resources: "교과서 2단원, 분자 모형" },
          { week: 6, title: "물질의 성질과 구조", content: "물질의 성질과 분자 구조의 관계를 탐구합니다.", objectives: "구조와 성질 관계 파악", resources: "교과서 2단원, 실험 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "신소재와 우리 생활", content: "신소재의 개발과 활용 사례를 학습합니다.", objectives: "신소재의 특성 이해", resources: "교과서 2단원, 신소재 자료" },
          { week: 9, title: "역학적 시스템", content: "힘과 운동, 중력의 개념을 학습합니다.", objectives: "역학 기본 개념 이해", resources: "교과서 3단원, 실험 동영상" },
          { week: 10, title: "에너지와 일", content: "일과 에너지의 관계, 에너지 보존을 이해합니다.", objectives: "에너지 보존 법칙 이해", resources: "교과서 3단원, 문제 풀이" },
          { week: 11, title: "열과 에너지", content: "열에너지와 열역학 기초를 학습합니다.", objectives: "열에너지의 특성 이해", resources: "교과서 3단원, 실험 자료" },
          { week: 12, title: "전기와 에너지", content: "전기 에너지의 생산과 이용을 탐구합니다.", objectives: "전기 에너지 이해", resources: "교과서 3단원, 발전소 자료" },
          { week: 13, title: "에너지 전환과 효율", content: "에너지 전환과 효율적 이용을 모색합니다.", objectives: "에너지 효율 인식", resources: "교과서 3단원, 효율 분석" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "과학 탐구 실험", content: "물질과 에너지 관련 탐구 실험을 수행합니다.", objectives: "과학적 탐구 능력 향상", resources: "실험 가이드, 보고서 양식" },
          { week: 16, title: "1학기 마무리", content: "1학기 학습 내용을 정리하고 성찰합니다.", objectives: "학습 성찰 및 계획", resources: "포트폴리오, 자기평가서" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "생명 시스템의 기본 단위", content: "세포의 구조와 기능을 학습합니다.", objectives: "세포 구조 이해", resources: "교과서 4단원, 현미경 관찰" },
          { week: 2, title: "물질대사와 에너지", content: "물질대사와 생명 활동 에너지를 탐구합니다.", objectives: "물질대사 과정 이해", resources: "교과서 4단원, 대사 과정 자료" },
          { week: 3, title: "유전자와 생명 현상", content: "DNA 구조와 유전자 발현을 학습합니다.", objectives: "유전 정보 전달 이해", resources: "교과서 4단원, DNA 모형" },
          { week: 4, title: "생명 다양성", content: "진화와 생물 다양성의 가치를 탐구합니다.", objectives: "생물 다양성 중요성 인식", resources: "교과서 4단원, 생태계 자료" },
          { week: 5, title: "지구 시스템", content: "지구 시스템의 구성과 상호 작용을 이해합니다.", objectives: "지구 시스템 이해", resources: "교과서 5단원, 지구 자료" },
          { week: 6, title: "생태계와 환경", content: "생태계의 구성과 물질 순환을 학습합니다.", objectives: "생태계 원리 이해", resources: "교과서 5단원, 생태계 모형" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 점검 및 정리", resources: "요점 정리, 기출문제" },
          { week: 8, title: "기후 변화와 환경 문제", content: "기후 변화의 원인과 영향을 분석합니다.", objectives: "기후 변화 문제 인식", resources: "교과서 5단원, 기후 데이터" },
          { week: 9, title: "에너지와 환경", content: "에너지 문제와 친환경 에너지를 탐구합니다.", objectives: "에너지 문제 해결 방안", resources: "교과서 5단원, 신재생 에너지" },
          { week: 10, title: "발전과 전기 에너지", content: "다양한 발전 방식과 전력 생산을 학습합니다.", objectives: "발전 원리 이해", resources: "교과서 5단원, 발전소 자료" },
          { week: 11, title: "핵과 태양 에너지", content: "핵에너지와 태양 에너지의 원리를 탐구합니다.", objectives: "에너지원 특성 비교", resources: "교과서 5단원, 에너지 비교" },
          { week: 12, title: "지속 가능한 발전", content: "과학 기술과 지속 가능한 발전을 모색합니다.", objectives: "지속 가능성 추구", resources: "교과서 5단원, SDGs 자료" },
          { week: 13, title: "통합 탐구 프로젝트", content: "과학적 문제에 대한 통합적 탐구를 수행합니다.", objectives: "통합적 과학 탐구 능력", resources: "프로젝트 가이드, 발표 준비" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" },
          { week: 15, title: "과학 발표회", content: "1년간 탐구한 내용을 발표하고 공유합니다.", objectives: "과학적 소통 능력 향상", resources: "발표 자료, 평가 기준" },
          { week: 16, title: "2학기 마무리", content: "1년간의 통합과학 학습을 정리하고 성찰합니다.", objectives: "과학적 소양 점검", resources: "포트폴리오, 자기평가서" }
        ]
      }
    ]
  },
  {
    id: "science-experiment",
    name: "과학탐구실험",
    category: "공통과목",
    color: "#14b8a6",
    icon: "🧪",
    description: "과학적 탐구 능력과 실험 설계 능력을 기르는 과목",
    achievementStandards: [
      "[10과탐01-01] 과학적 탐구의 본질과 방법을 이해한다.",
      "[10과탐02-01] 실험을 설계하고 수행할 수 있다.",
      "[10과탐03-01] 데이터를 분석하고 과학적으로 해석한다.",
      "[10과탐04-01] 탐구 결과를 발표하고 소통한다."
    ],
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "과학 탐구의 본질", content: "과학적 탐구의 특성과 방법을 학습합니다.", objectives: "과학적 탐구 이해", resources: "교과서 1단원, 탐구 사례" },
          { week: 2, title: "탐구 설계하기", content: "가설 설정과 실험 설계 방법을 익힙니다.", objectives: "실험 설계 능력 향상", resources: "실험 설계 가이드" },
          { week: 3, title: "실험 기구 다루기", content: "기본 실험 기구의 사용법을 연습합니다.", objectives: "실험 기구 사용 숙달", resources: "실험실 안전 수칙" },
          { week: 4, title: "측정과 데이터 수집", content: "정확한 측정과 데이터 수집 방법을 학습합니다.", objectives: "정밀한 측정 능력", resources: "측정 도구 사용법" },
          { week: 5, title: "물질 탐구 실험", content: "물질의 성질을 탐구하는 실험을 수행합니다.", objectives: "물질 탐구 능력", resources: "실험 재료, 보고서 양식" },
          { week: 6, title: "화학 반응 실험", content: "화학 반응을 관찰하고 분석하는 실험을 합니다.", objectives: "화학 반응 탐구 능력", resources: "실험 약품, 안전 장비" },
          { week: 7, title: "중간평가 및 정리", content: "1~6주차 실험 내용을 정리하고 평가합니다.", objectives: "실험 능력 점검", resources: "평가 기준, 자기 점검표" },
          { week: 8, title: "열과 에너지 실험", content: "열에너지 관련 실험을 설계하고 수행합니다.", objectives: "열에너지 탐구 능력", resources: "온도계, 열량계" },
          { week: 9, title: "운동과 힘 실험", content: "힘과 운동 관련 실험을 수행합니다.", objectives: "역학 실험 능력", resources: "운동 측정 장치" },
          { week: 10, title: "전기와 자기 실험", content: "전기와 자기 관련 기초 실험을 합니다.", objectives: "전기 실험 능력", resources: "전기 회로 실험 도구" },
          { week: 11, title: "데이터 분석 방법", content: "실험 데이터를 분석하고 해석하는 방법을 학습합니다.", objectives: "데이터 분석 능력", resources: "그래프 작성 도구" },
          { week: 12, title: "탐구 보고서 작성", content: "탐구 보고서 작성법과 발표 방법을 익힙니다.", objectives: "과학적 글쓰기 능력", resources: "보고서 템플릿" },
          { week: 13, title: "자유 탐구 프로젝트", content: "자유 주제로 탐구 프로젝트를 수행합니다.", objectives: "창의적 탐구 능력", resources: "프로젝트 가이드" },
          { week: 14, title: "기말평가 및 발표", content: "탐구 결과를 발표하고 평가합니다.", objectives: "발표 및 소통 능력", resources: "발표 자료, 평가 기준" },
          { week: 15, title: "실험 정리 및 반성", content: "1학기 실험을 정리하고 개선점을 찾습니다.", objectives: "반성적 사고 능력", resources: "실험 일지, 개선 계획" },
          { week: 16, title: "1학기 마무리", content: "1학기 탐구 활동을 정리하고 성찰합니다.", objectives: "탐구 역량 점검", resources: "포트폴리오, 자기평가서" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "생명과학 탐구 기초", content: "생명과학 실험의 기초와 현미경 사용법을 학습합니다.", objectives: "생명 탐구 기초", resources: "현미경, 관찰 일지" },
          { week: 2, title: "세포 관찰 실험", content: "다양한 세포를 관찰하고 비교하는 실험을 합니다.", objectives: "세포 관찰 능력", resources: "프레파라트, 염색 시약" },
          { week: 3, title: "생명 현상 탐구", content: "광합성, 호흡 등 생명 현상을 탐구합니다.", objectives: "생명 현상 이해", resources: "실험 재료, 측정 도구" },
          { week: 4, title: "지구과학 탐구 기초", content: "지구과학 탐구 방법과 도구 사용법을 학습합니다.", objectives: "지구과학 탐구 능력", resources: "지질 도구, 암석 표본" },
          { week: 5, title: "암석과 광물 실험", content: "암석과 광물의 특성을 관찰하고 분류합니다.", objectives: "암석 분류 능력", resources: "암석 표본, 분류표" },
          { week: 6, title: "대기와 날씨 탐구", content: "날씨 요소를 측정하고 분석하는 실험을 합니다.", objectives: "기상 관측 능력", resources: "기상 측정 도구" },
          { week: 7, title: "중간평가 및 정리", content: "1~6주차 실험 내용을 정리하고 평가합니다.", objectives: "실험 능력 점검", resources: "평가 기준, 자기 점검표" },
          { week: 8, title: "환경 탐구 실험", content: "환경 오염과 생태계 관련 실험을 수행합니다.", objectives: "환경 탐구 능력", resources: "환경 측정 도구" },
          { week: 9, title: "융합 탐구 설계", content: "여러 분야를 융합한 탐구 주제를 설계합니다.", objectives: "융합적 사고 능력", resources: "융합 탐구 가이드" },
          { week: 10, title: "융합 탐구 수행 (1)", content: "융합 탐구 프로젝트를 수행합니다.", objectives: "융합 탐구 실행", resources: "필요 실험 재료" },
          { week: 11, title: "융합 탐구 수행 (2)", content: "융합 탐구 결과를 분석하고 정리합니다.", objectives: "탐구 결과 분석", resources: "분석 도구, 보고서 양식" },
          { week: 12, title: "과학 커뮤니케이션", content: "탐구 결과를 효과적으로 전달하는 방법을 학습합니다.", objectives: "과학 소통 능력", resources: "발표 기술 자료" },
          { week: 13, title: "탐구 발표회 준비", content: "탐구 발표회를 위한 자료를 준비합니다.", objectives: "발표 준비 능력", resources: "발표 자료 템플릿" },
          { week: 14, title: "기말 탐구 발표회", content: "탐구 결과를 발표하고 질의응답을 합니다.", objectives: "발표 및 토론 능력", resources: "발표 자료, 평가표" },
          { week: 15, title: "과학 탐구 윤리", content: "과학 탐구의 윤리와 책임을 토론합니다.", objectives: "과학 윤리 인식", resources: "토론 자료, 사례 연구" },
          { week: 16, title: "2학기 마무리", content: "1년간의 탐구 활동을 정리하고 성찰합니다.", objectives: "탐구 역량 종합 점검", resources: "포트폴리오, 자기평가서" }
        ]
      }
    ]
  }
];

export function searchCurriculum(query: string): CurriculumSubject[] {
  const lowerQuery = query.toLowerCase();
  return HIGH_SCHOOL_CURRICULUM.filter(
    subject => 
      subject.name.toLowerCase().includes(lowerQuery) ||
      subject.description.toLowerCase().includes(lowerQuery) ||
      subject.achievementStandards.some(std => std.toLowerCase().includes(lowerQuery))
  );
}

export function getCurriculumByName(name: string): CurriculumSubject | undefined {
  return HIGH_SCHOOL_CURRICULUM.find(
    subject => subject.name === name
  );
}
