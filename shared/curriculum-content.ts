import type { SchoolLevel } from "./curriculum";
export type { SchoolLevel } from "./curriculum";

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

export type GradeCurriculumContent = {
  level: SchoolLevel;
  grade: number;
  subjects: SubjectCurriculumContent[];
};

const ELEMENTARY_3_CONTENT: SubjectCurriculumContent[] = [
  {
    subjectId: "elem-3-korean",
    subjectName: "국어",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "재미있는 말놀이", content: "말놀이를 통해 국어에 대한 흥미를 높입니다.", objectives: "언어 표현의 재미 느끼기", resources: "교과서 1단원, 말놀이 자료" },
          { week: 2, title: "문장 만들기", content: "주어와 서술어가 있는 문장을 만들어 봅니다.", objectives: "기본 문장 구조 이해", resources: "교과서 1단원, 활동지" },
          { week: 3, title: "글을 읽고 생각 나누기", content: "글을 읽고 느낀 점을 친구와 나눕니다.", objectives: "읽기 후 활동 능력 향상", resources: "교과서 2단원, 독서 감상문" },
          { week: 4, title: "인물의 마음 알기", content: "이야기 속 인물의 마음을 짐작해 봅니다.", objectives: "공감 능력 기르기", resources: "교과서 2단원, 인물 카드" },
          { week: 5, title: "내 생각 쓰기", content: "자신의 생각을 글로 표현해 봅니다.", objectives: "의견 글쓰기 기초", resources: "교과서 3단원, 글쓰기 양식" },
          { week: 6, title: "바르게 읽기", content: "문장 부호에 맞게 바르게 읽습니다.", objectives: "유창한 낭독 능력", resources: "교과서 3단원, 낭독 자료" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "이야기 꾸미기", content: "그림을 보고 이야기를 만들어 봅니다.", objectives: "상상력과 표현력 향상", resources: "교과서 4단원, 그림 자료" },
          { week: 9, title: "띄어쓰기와 맞춤법", content: "기본적인 띄어쓰기와 맞춤법을 익힙니다.", objectives: "정확한 글쓰기", resources: "교과서 4단원, 맞춤법 학습지" },
          { week: 10, title: "시 읽기", content: "시를 읽고 느낌을 이야기합니다.", objectives: "시의 리듬감 느끼기", resources: "교과서 5단원, 동시집" },
          { week: 11, title: "경험을 글로 쓰기", content: "겪은 일을 순서대로 글로 씁니다.", objectives: "경험 글쓰기 능력", resources: "교과서 5단원, 일기 양식" },
          { week: 12, title: "책 소개하기", content: "읽은 책을 친구에게 소개합니다.", objectives: "발표 능력 향상", resources: "교과서 6단원, 책 소개 카드" },
          { week: 13, title: "마무리 활동", content: "1학기 학습 내용을 정리합니다.", objectives: "학습 내용 종합", resources: "정리 노트, 퀴즈" },
          { week: 14, title: "발표회", content: "1학기 학습 결과를 발표합니다.", objectives: "성취감 경험", resources: "발표 자료, 평가표" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "글의 짜임 알기", content: "글의 처음, 가운데, 끝 구조를 이해합니다.", objectives: "글의 구조 파악", resources: "교과서 7단원, 구조도" },
          { week: 2, title: "설명하는 글 읽기", content: "설명하는 글의 특징을 알아봅니다.", objectives: "설명문 이해", resources: "교과서 7단원, 설명문 예시" },
          { week: 3, title: "질문하며 읽기", content: "글을 읽으며 궁금한 점을 찾아봅니다.", objectives: "능동적 읽기 태도", resources: "교과서 8단원, 질문 카드" },
          { week: 4, title: "이야기의 흐름", content: "이야기의 시작, 전개, 결말을 파악합니다.", objectives: "서사 구조 이해", resources: "교과서 8단원, 이야기 지도" },
          { week: 5, title: "대화하기", content: "상황에 맞는 대화 방법을 익힙니다.", objectives: "의사소통 능력", resources: "교과서 9단원, 역할극 자료" },
          { week: 6, title: "편지 쓰기", content: "마음을 담아 편지를 씁니다.", objectives: "편지 형식 익히기", resources: "교과서 9단원, 편지지" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "옛이야기 읽기", content: "옛이야기를 읽고 교훈을 찾아봅니다.", objectives: "전통 문학 이해", resources: "교과서 10단원, 옛이야기책" },
          { week: 9, title: "사전 찾기", content: "국어사전 사용법을 익힙니다.", objectives: "사전 활용 능력", resources: "교과서 10단원, 국어사전" },
          { week: 10, title: "만화 읽기", content: "만화를 읽고 내용을 파악합니다.", objectives: "다양한 읽기 자료 경험", resources: "교과서 11단원, 학습 만화" },
          { week: 11, title: "감사하는 마음 전하기", content: "감사의 마음을 글로 표현합니다.", objectives: "감정 표현 능력", resources: "교과서 11단원, 감사 카드" },
          { week: 12, title: "책 만들기", content: "직접 책을 만들어 봅니다.", objectives: "창작 경험", resources: "교과서 12단원, 북아트 재료" },
          { week: 13, title: "마무리 활동", content: "2학기 학습 내용을 정리합니다.", objectives: "학습 내용 종합", resources: "정리 노트, 퀴즈" },
          { week: 14, title: "작품 전시회", content: "1년간 쓴 글을 전시합니다.", objectives: "성취감 경험", resources: "전시 자료, 포트폴리오" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-3-math",
    subjectName: "수학",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "세 자리 수의 덧셈", content: "받아올림이 있는 세 자리 수의 덧셈을 학습합니다.", objectives: "세 자리 수 덧셈 능력", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "세 자리 수의 뺄셈", content: "받아내림이 있는 세 자리 수의 뺄셈을 학습합니다.", objectives: "세 자리 수 뺄셈 능력", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "평면도형", content: "선분, 반직선, 직선의 개념을 익힙니다.", objectives: "기본 도형 개념 이해", resources: "교과서 2단원, 도형 카드" },
          { week: 4, title: "각", content: "각의 개념과 직각을 이해합니다.", objectives: "각의 개념 습득", resources: "교과서 2단원, 각도기" },
          { week: 5, title: "나눗셈 (1)", content: "나눗셈의 개념과 기본 원리를 학습합니다.", objectives: "나눗셈 개념 이해", resources: "교과서 3단원, 조작 활동 자료" },
          { week: 6, title: "나눗셈 (2)", content: "나머지가 있는 나눗셈을 연습합니다.", objectives: "나머지 있는 나눗셈", resources: "교과서 3단원, 연습문제" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "곱셈 (1)", content: "두 자리 수 × 한 자리 수 곱셈을 학습합니다.", objectives: "곱셈 능력 향상", resources: "교과서 4단원, 구구단표" },
          { week: 9, title: "곱셈 (2)", content: "세 자리 수 × 한 자리 수 곱셈을 연습합니다.", objectives: "곱셈 숙달", resources: "교과서 4단원, 문제집" },
          { week: 10, title: "길이와 시간", content: "mm, km 단위와 시간 계산을 익힙니다.", objectives: "길이와 시간 단위 이해", resources: "교과서 5단원, 측정 도구" },
          { week: 11, title: "분수", content: "분수의 개념과 크기 비교를 학습합니다.", objectives: "분수 개념 이해", resources: "교과서 6단원, 분수 모형" },
          { week: 12, title: "분수의 덧셈과 뺄셈", content: "분모가 같은 분수의 덧셈과 뺄셈을 연습합니다.", objectives: "분수 연산 기초", resources: "교과서 6단원, 연습문제" },
          { week: 13, title: "마무리 활동", content: "1학기 전 단원을 복습합니다.", objectives: "학습 내용 종합", resources: "종합 문제, 오답 정리" },
          { week: 14, title: "수학 놀이", content: "수학 게임을 통해 학습 내용을 적용합니다.", objectives: "수학적 흥미 유지", resources: "수학 게임 자료" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "곱셈 (3)", content: "두 자리 수 × 두 자리 수 곱셈을 학습합니다.", objectives: "두 자리 곱셈 능력", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "나눗셈 (3)", content: "두 자리 수 ÷ 한 자리 수 나눗셈을 연습합니다.", objectives: "나눗셈 숙달", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "원", content: "원의 중심, 반지름, 지름을 이해합니다.", objectives: "원의 개념 이해", resources: "교과서 2단원, 컴퍼스" },
          { week: 4, title: "들이와 무게", content: "L, mL, kg, g 단위를 익힙니다.", objectives: "들이와 무게 단위 이해", resources: "교과서 3단원, 저울, 계량컵" },
          { week: 5, title: "자료 정리", content: "그림그래프와 막대그래프를 학습합니다.", objectives: "그래프 읽기와 그리기", resources: "교과서 4단원, 그래프 용지" },
          { week: 6, title: "소수", content: "소수 한 자리의 개념을 이해합니다.", objectives: "소수 개념 습득", resources: "교과서 5단원, 소수 모형" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "분수와 소수", content: "분수와 소수의 관계를 탐구합니다.", objectives: "분수-소수 변환 이해", resources: "교과서 5단원, 비교 활동지" },
          { week: 9, title: "곱셈과 나눗셈 문장제", content: "실생활 문제를 곱셈, 나눗셈으로 해결합니다.", objectives: "문제 해결 능력", resources: "교과서 6단원, 문장제 문제" },
          { week: 10, title: "규칙 찾기", content: "수와 도형의 규칙을 찾아봅니다.", objectives: "규칙성 발견 능력", resources: "교과서 7단원, 패턴 자료" },
          { week: 11, title: "복합 문제 풀이", content: "여러 연산이 포함된 문제를 풉니다.", objectives: "복합 연산 능력", resources: "교과서 8단원, 종합 문제" },
          { week: 12, title: "마무리 활동", content: "2학기 전 단원을 복습합니다.", objectives: "학습 내용 종합", resources: "종합 문제, 오답 정리" },
          { week: 13, title: "수학 프로젝트", content: "배운 내용으로 프로젝트를 수행합니다.", objectives: "수학적 탐구 경험", resources: "프로젝트 가이드" },
          { week: 14, title: "수학 발표회", content: "수학 학습 결과를 발표합니다.", objectives: "성취감 경험", resources: "발표 자료" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-3-social",
    subjectName: "사회",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "우리 고장의 모습", content: "우리 고장의 위치와 특징을 알아봅니다.", objectives: "지역 이해하기", resources: "교과서 1단원, 지도" },
          { week: 2, title: "지도 읽기", content: "지도의 기호와 방위를 학습합니다.", objectives: "지도 읽기 능력", resources: "교과서 1단원, 지도 기호표" },
          { week: 3, title: "우리 고장의 옛날 모습", content: "고장의 역사와 변화를 탐구합니다.", objectives: "역사적 변화 이해", resources: "교과서 2단원, 옛 사진 자료" },
          { week: 4, title: "우리 고장의 문화유산", content: "고장의 문화유산을 조사합니다.", objectives: "문화유산 가치 인식", resources: "교과서 2단원, 현장 학습 자료" },
          { week: 5, title: "교통과 통신", content: "고장의 교통과 통신 수단을 알아봅니다.", objectives: "교통통신 발달 이해", resources: "교과서 3단원, 사진 자료" },
          { week: 6, title: "고장 사람들이 하는 일", content: "다양한 직업과 경제활동을 탐구합니다.", objectives: "경제활동 이해", resources: "교과서 3단원, 직업 카드" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료, 퀴즈" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-3-science",
    subjectName: "과학",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "과학자처럼 탐구하기", content: "관찰, 측정, 분류 등 탐구 방법을 익힙니다.", objectives: "과학적 탐구 태도", resources: "교과서 1단원, 탐구 도구" },
          { week: 2, title: "물질의 성질", content: "여러 가지 물질의 성질을 비교합니다.", objectives: "물질 분류 능력", resources: "교과서 2단원, 물질 샘플" },
          { week: 3, title: "자석의 이용", content: "자석의 성질과 활용을 탐구합니다.", objectives: "자석 개념 이해", resources: "교과서 3단원, 자석, 나침반" },
          { week: 4, title: "동물의 한살이", content: "동물의 성장 과정을 관찰합니다.", objectives: "생물 성장 이해", resources: "교과서 4단원, 관찰 일지" },
          { week: 5, title: "지표의 변화", content: "흙, 돌, 모래의 특징을 알아봅니다.", objectives: "지질 개념 기초", resources: "교과서 5단원, 토양 샘플" },
          { week: 6, title: "지층과 화석", content: "지층의 형성과 화석을 탐구합니다.", objectives: "지구과학 기초", resources: "교과서 5단원, 화석 모형" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료, 실험 정리" }
        ]
      }
    ]
  }
];

const MIDDLE_1_CONTENT: SubjectCurriculumContent[] = [
  {
    subjectId: "middle-1-korean",
    subjectName: "국어",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "언어와 국어", content: "언어의 특성과 국어의 가치를 이해합니다.", objectives: "언어와 국어 개념 이해", resources: "교과서 1단원, 언어 자료" },
          { week: 2, title: "음운과 음절", content: "국어의 음운 체계와 음절 구조를 학습합니다.", objectives: "음운론 기초 이해", resources: "교과서 1단원, 발음 연습자료" },
          { week: 3, title: "읽기의 목적과 방법", content: "다양한 읽기 목적에 맞는 방법을 익힙니다.", objectives: "읽기 전략 습득", resources: "교과서 2단원, 다양한 글" },
          { week: 4, title: "사실과 의견 구별하기", content: "글에서 사실과 의견을 구별합니다.", objectives: "비판적 읽기 능력", resources: "교과서 2단원, 뉴스 기사" },
          { week: 5, title: "설명하는 글쓰기", content: "정보 전달을 위한 설명문을 작성합니다.", objectives: "설명문 작성 능력", resources: "교과서 3단원, 예시문" },
          { week: 6, title: "문학의 이해", content: "문학의 개념과 특성을 탐구합니다.", objectives: "문학 기초 개념", resources: "교과서 4단원, 문학 이론서" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "시 읽기와 감상", content: "시의 요소와 감상법을 익힙니다.", objectives: "시 감상 능력", resources: "교과서 4단원, 시 작품집" },
          { week: 9, title: "소설 읽기와 감상", content: "소설의 구성 요소를 파악하며 읽습니다.", objectives: "소설 분석 능력", resources: "교과서 5단원, 소설 작품" },
          { week: 10, title: "토의하기", content: "협력적 의사소통 방법을 연습합니다.", objectives: "토의 능력 향상", resources: "교과서 6단원, 토의 주제" },
          { week: 11, title: "발표하기", content: "효과적인 발표 방법을 익힙니다.", objectives: "발표 능력 향상", resources: "교과서 6단원, 발표 평가표" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "독서 활동", content: "자유 독서 및 독서 토론을 진행합니다.", objectives: "독서 습관 형성", resources: "권장 도서 목록" },
          { week: 14, title: "1학기 마무리", content: "학습 성찰 및 포트폴리오 정리를 합니다.", objectives: "학습 성찰", resources: "포트폴리오 양식" }
        ]
      }
    ]
  },
  {
    subjectId: "middle-1-math",
    subjectName: "수학",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "소인수분해", content: "소수와 합성수, 소인수분해를 학습합니다.", objectives: "소인수분해 능력", resources: "교과서 1단원, 개념 정리" },
          { week: 2, title: "최대공약수와 최소공배수", content: "공약수, 공배수의 개념을 이해합니다.", objectives: "약수와 배수 활용", resources: "교과서 1단원, 연습문제" },
          { week: 3, title: "정수와 유리수", content: "정수와 유리수의 개념을 학습합니다.", objectives: "수 체계 확장 이해", resources: "교과서 2단원, 수직선" },
          { week: 4, title: "정수와 유리수의 계산", content: "정수와 유리수의 사칙연산을 연습합니다.", objectives: "유리수 연산 능력", resources: "교과서 2단원, 문제집" },
          { week: 5, title: "문자와 식", content: "문자를 사용한 식의 표현을 익힙니다.", objectives: "대수적 표현 이해", resources: "교과서 3단원, 개념 정리" },
          { week: 6, title: "일차식의 계산", content: "일차식의 덧셈, 뺄셈, 곱셈을 학습합니다.", objectives: "일차식 연산 능력", resources: "교과서 3단원, 연습문제" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "일차방정식", content: "일차방정식의 풀이법을 학습합니다.", objectives: "방정식 풀이 능력", resources: "교과서 4단원, 문제집" },
          { week: 9, title: "일차방정식의 활용", content: "일차방정식을 활용한 문장제를 풉니다.", objectives: "문제 해결 능력", resources: "교과서 4단원, 문장제" },
          { week: 10, title: "좌표평면과 그래프", content: "좌표평면과 순서쌍을 이해합니다.", objectives: "좌표 개념 이해", resources: "교과서 5단원, 좌표 용지" },
          { week: 11, title: "정비례와 반비례", content: "정비례, 반비례 관계를 탐구합니다.", objectives: "함수적 사고 기초", resources: "교과서 5단원, 그래프 활동" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "심화 문제 풀이", content: "응용 문제와 심화 문제를 풀어봅니다.", objectives: "문제 해결력 강화", resources: "심화 문제집" },
          { week: 14, title: "1학기 마무리", content: "오답 정리 및 개념 재정리를 합니다.", objectives: "학습 성찰", resources: "오답 노트" }
        ]
      }
    ]
  },
  {
    subjectId: "middle-1-english",
    subjectName: "영어",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "인사와 소개", content: "영어로 인사하고 자기소개를 합니다.", objectives: "기본 인사 표현 습득", resources: "교과서 1과, 대화문" },
          { week: 2, title: "가족과 친구", content: "가족과 친구를 소개하는 표현을 배웁니다.", objectives: "인물 소개 표현", resources: "교과서 2과, 어휘 카드" },
          { week: 3, title: "일상생활", content: "일상을 묘사하는 표현을 익힙니다.", objectives: "현재시제 활용", resources: "교과서 3과, 일과표" },
          { week: 4, title: "학교생활", content: "학교생활과 관련된 어휘와 표현을 학습합니다.", objectives: "학교 관련 어휘 습득", resources: "교과서 4과, 학교 지도" },
          { week: 5, title: "취미와 여가", content: "취미를 묻고 답하는 표현을 배웁니다.", objectives: "취미 관련 표현", resources: "교과서 5과, 취미 카드" },
          { week: 6, title: "쇼핑", content: "물건 사기와 가격 묻기를 연습합니다.", objectives: "쇼핑 상황 대화", resources: "교과서 6과, 역할극 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6과 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료, 기출문제" },
          { week: 8, title: "길 묻기", content: "길을 묻고 안내하는 표현을 배웁니다.", objectives: "길안내 표현", resources: "교과서 7과, 지도 활동" },
          { week: 9, title: "음식", content: "음식 주문과 식사 관련 표현을 익힙니다.", objectives: "식당 상황 대화", resources: "교과서 8과, 메뉴판" },
          { week: 10, title: "건강", content: "건강과 병원 관련 표현을 학습합니다.", objectives: "건강 관련 어휘", resources: "교과서 9과, 신체 어휘" },
          { week: 11, title: "계획과 미래", content: "미래 계획을 말하는 표현을 배웁니다.", objectives: "미래시제 기초", resources: "교과서 10과, 계획표" },
          { week: 12, title: "기말고사 대비", content: "7~11과 내용을 복습합니다.", objectives: "학습 내용 종합", resources: "복습 자료, 기출문제" },
          { week: 13, title: "영어 프로젝트", content: "영어로 발표 프로젝트를 수행합니다.", objectives: "영어 발표 경험", resources: "프로젝트 가이드" },
          { week: 14, title: "1학기 마무리", content: "1학기 영어 학습을 정리합니다.", objectives: "학습 성찰", resources: "단어장, 문법 정리" }
        ]
      }
    ]
  }
];

const HIGH_1_CONTENT: SubjectCurriculumContent[] = [
  {
    subjectId: "high-1-korean",
    subjectName: "국어",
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
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리 노트, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-math",
    subjectName: "수학",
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
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용 총정리 및 시험 대비 학습을 합니다.", objectives: "학습 내용 종합 정리", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-english",
    subjectName: "영어",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "High School Life", content: "고등학교 생활과 관련된 어휘와 표현을 학습합니다.", objectives: "고등학교 관련 어휘 습득", resources: "교과서 1과, 어휘 목록" },
          { week: 2, title: "현재시제와 과거시제", content: "현재시제와 과거시제의 용법을 복습합니다.", objectives: "시제 활용 능력 향상", resources: "교과서 1과, 문법 정리" },
          { week: 3, title: "Dreams and Goals", content: "꿈과 목표에 관한 글을 읽고 토론합니다.", objectives: "읽기와 토론 능력", resources: "교과서 2과, 토론 자료" },
          { week: 4, title: "현재완료시제", content: "현재완료시제의 의미와 용법을 학습합니다.", objectives: "현재완료 이해", resources: "교과서 2과, 문법 연습" },
          { week: 5, title: "Technology in Daily Life", content: "일상생활 속 기술에 관한 글을 읽습니다.", objectives: "기술 관련 어휘 습득", resources: "교과서 3과, 지문 분석" },
          { week: 6, title: "관계대명사", content: "관계대명사 who, which, that을 학습합니다.", objectives: "관계대명사 활용", resources: "교과서 3과, 문법 정리" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "Culture and Society", content: "다양한 문화와 사회에 관한 글을 읽습니다.", objectives: "문화 이해력 향상", resources: "교과서 4과, 문화 자료" },
          { week: 9, title: "분사구문", content: "분사구문의 형성과 용법을 학습합니다.", objectives: "분사구문 이해", resources: "교과서 4과, 문법 연습" },
          { week: 10, title: "Environment and Sustainability", content: "환경과 지속가능성에 관한 글을 읽습니다.", objectives: "환경 관련 어휘", resources: "교과서 5과, 환경 자료" },
          { week: 11, title: "가정법", content: "가정법 과거와 가정법 과거완료를 학습합니다.", objectives: "가정법 이해", resources: "교과서 5과, 문법 정리" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "영어 에세이 쓰기", content: "5문단 에세이 작성법을 익힙니다.", objectives: "에세이 작성 능력", resources: "에세이 가이드" },
          { week: 14, title: "1학기 마무리", content: "1학기 영어 학습을 정리합니다.", objectives: "학습 성찰", resources: "단어장, 문법 정리" }
        ]
      }
    ]
  }
];

const ALL_CURRICULUM_CONTENT: GradeCurriculumContent[] = [
  { level: "elementary", grade: 3, subjects: ELEMENTARY_3_CONTENT },
  { level: "middle", grade: 1, subjects: MIDDLE_1_CONTENT },
  { level: "high", grade: 1, subjects: HIGH_1_CONTENT },
];

export function getCurriculumContent(level: SchoolLevel, grade: number): SubjectCurriculumContent[] {
  const content = ALL_CURRICULUM_CONTENT.find(c => c.level === level && c.grade === grade);
  return content?.subjects || [];
}

export function getSubjectCurriculumContent(level: SchoolLevel, grade: number, subjectName: string): SubjectCurriculumContent | undefined {
  const subjects = getCurriculumContent(level, grade);
  return subjects.find(s => s.subjectName === subjectName);
}

export function hasWeeklyContent(level: SchoolLevel, grade: number, subjectName: string): boolean {
  const content = getSubjectCurriculumContent(level, grade, subjectName);
  return !!content && content.semesters.length > 0;
}

export function getAvailableSubjectsWithContent(level: SchoolLevel, grade: number): string[] {
  const subjects = getCurriculumContent(level, grade);
  return subjects.map(s => s.subjectName);
}
