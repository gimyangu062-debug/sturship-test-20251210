import type { SchoolLevel } from "./curriculum";
export type { SchoolLevel } from "./curriculum";
import { generateSubjectCurriculum } from "./curriculum-generator";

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
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "품사의 종류", content: "국어의 9품사를 이해하고 분류합니다.", objectives: "품사 분류 능력", resources: "교과서 7단원, 품사 정리표" },
          { week: 2, title: "단어의 의미 관계", content: "유의어, 반의어, 상하위어를 학습합니다.", objectives: "어휘력 향상", resources: "교과서 7단원, 어휘 활동" },
          { week: 3, title: "설득하는 글쓰기", content: "주장과 근거를 갖춘 글을 작성합니다.", objectives: "논증적 글쓰기", resources: "교과서 8단원, 예시문" },
          { week: 4, title: "매체 읽기", content: "광고, 뉴스 등 매체 자료를 비판적으로 읽습니다.", objectives: "매체 비평 능력", resources: "교과서 8단원, 매체 자료" },
          { week: 5, title: "극 읽기와 감상", content: "희곡과 시나리오의 특성을 이해합니다.", objectives: "극문학 이해", resources: "교과서 9단원, 희곡 작품" },
          { week: 6, title: "수필 읽기와 감상", content: "수필의 특성과 감상법을 익힙니다.", objectives: "수필 감상 능력", resources: "교과서 9단원, 수필 작품" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "면담과 인터뷰", content: "면담의 방법과 유의점을 익힙니다.", objectives: "면담 능력", resources: "교과서 10단원, 면담 활동" },
          { week: 9, title: "요약하기", content: "글을 요약하는 방법을 연습합니다.", objectives: "요약 능력", resources: "교과서 10단원, 요약 연습" },
          { week: 10, title: "고전 문학 감상", content: "고전 소설과 시조를 읽고 감상합니다.", objectives: "고전문학 이해", resources: "교과서 11단원, 고전 작품" },
          { week: 11, title: "한글의 창제 원리", content: "한글의 우수성과 창제 원리를 학습합니다.", objectives: "한글 이해", resources: "교과서 11단원, 훈민정음 자료" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "창작 활동", content: "시, 이야기 등 창작 활동을 수행합니다.", objectives: "창작 경험", resources: "창작 가이드" },
          { week: 14, title: "2학기 마무리", content: "2학기 학습을 성찰하고 정리합니다.", objectives: "학습 성찰", resources: "포트폴리오 정리" }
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
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "기본 도형", content: "점, 선, 면의 개념과 관계를 학습합니다.", objectives: "도형 기초 개념", resources: "교과서 6단원, 도형 자료" },
          { week: 2, title: "작도와 합동", content: "삼각형의 작도와 합동 조건을 학습합니다.", objectives: "작도 능력", resources: "교과서 6단원, 컴퍼스, 자" },
          { week: 3, title: "다각형의 성질", content: "다각형의 내각과 외각을 학습합니다.", objectives: "다각형 이해", resources: "교과서 7단원, 도형 카드" },
          { week: 4, title: "원과 부채꼴", content: "원과 부채꼴의 성질을 학습합니다.", objectives: "원의 기본 성질", resources: "교과서 7단원, 컴퍼스" },
          { week: 5, title: "다면체", content: "다면체의 종류와 성질을 탐구합니다.", objectives: "입체도형 이해", resources: "교과서 8단원, 입체 모형" },
          { week: 6, title: "회전체", content: "원기둥, 원뿔, 구의 성질을 학습합니다.", objectives: "회전체 이해", resources: "교과서 8단원, 회전체 모형" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "입체도형의 겉넓이", content: "다면체와 회전체의 겉넓이를 구합니다.", objectives: "겉넓이 계산", resources: "교과서 9단원, 연습문제" },
          { week: 9, title: "입체도형의 부피", content: "다면체와 회전체의 부피를 구합니다.", objectives: "부피 계산", resources: "교과서 9단원, 문제집" },
          { week: 10, title: "자료의 정리", content: "도수분포표와 히스토그램을 학습합니다.", objectives: "자료 정리 능력", resources: "교과서 10단원, 통계 자료" },
          { week: 11, title: "대푯값과 산포도", content: "평균, 중앙값, 최빈값, 분산을 학습합니다.", objectives: "통계적 분석", resources: "교과서 10단원, 연습문제" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "수학 프로젝트", content: "실생활 문제를 수학적으로 해결합니다.", objectives: "수학적 탐구", resources: "프로젝트 가이드" },
          { week: 14, title: "2학기 마무리", content: "2학기 학습을 정리하고 성찰합니다.", objectives: "학습 성찰", resources: "오답 노트 정리" }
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
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "여행과 교통", content: "여행과 교통수단 관련 표현을 배웁니다.", objectives: "여행 관련 어휘", resources: "교과서 11과, 여행 자료" },
          { week: 2, title: "날씨와 계절", content: "날씨와 계절을 표현하는 어휘를 익힙니다.", objectives: "날씨 표현", resources: "교과서 12과, 어휘 카드" },
          { week: 3, title: "문화와 축제", content: "다양한 문화와 축제에 대해 학습합니다.", objectives: "문화 이해", resources: "교과서 13과, 문화 자료" },
          { week: 4, title: "환경과 자연", content: "환경 보호와 자연에 관한 표현을 배웁니다.", objectives: "환경 관련 어휘", resources: "교과서 14과, 환경 기사" },
          { week: 5, title: "비교급과 최상급", content: "형용사와 부사의 비교급, 최상급을 학습합니다.", objectives: "비교 표현", resources: "교과서 문법, 연습문제" },
          { week: 6, title: "접속사와 전치사", content: "기본 접속사와 전치사의 용법을 익힙니다.", objectives: "문법 강화", resources: "교과서 문법, 문법 정리" },
          { week: 7, title: "중간고사 대비", content: "1~6과 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료, 기출문제" },
          { week: 8, title: "꿈과 진로", content: "미래 직업과 꿈에 대해 이야기합니다.", objectives: "진로 관련 어휘", resources: "교과서 15과, 진로 탐색" },
          { week: 9, title: "과학과 기술", content: "과학 기술에 관한 글을 읽습니다.", objectives: "과학 관련 어휘", resources: "교과서 16과, 과학 기사" },
          { week: 10, title: "조동사", content: "can, must, should 등 조동사를 학습합니다.", objectives: "조동사 활용", resources: "교과서 문법, 연습문제" },
          { week: 11, title: "의문사와 간접의문문", content: "의문사를 활용한 문장을 연습합니다.", objectives: "의문문 활용", resources: "교과서 문법, 대화 연습" },
          { week: 12, title: "기말고사 대비", content: "7~11과 내용을 복습합니다.", objectives: "학습 내용 종합", resources: "복습 자료, 기출문제" },
          { week: 13, title: "영어 스피킹", content: "다양한 주제로 영어 말하기를 연습합니다.", objectives: "말하기 실력 향상", resources: "스피킹 주제 카드" },
          { week: 14, title: "2학기 마무리", content: "2학기 영어 학습을 정리합니다.", objectives: "학습 성찰", resources: "단어장, 총정리" }
        ]
      }
    ]
  }
];

const HIGH_1_CONTENT: SubjectCurriculumContent[] = [
  {
    subjectId: "high-1-korean1",
    subjectName: "공통국어1",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "언어와 매체의 본질", content: "언어의 특성과 매체 언어의 개념을 이해합니다.", objectives: "언어와 매체의 관계 파악", resources: "교과서 1단원, 언어와 매체 자료" },
          { week: 2, title: "의사소통과 국어 생활", content: "효과적인 의사소통의 원리를 학습합니다.", objectives: "의사소통 능력 기초", resources: "교과서 1단원, 활동지" },
          { week: 3, title: "화법의 원리", content: "말하기와 듣기의 기본 원리를 익힙니다.", objectives: "화법 능력 향상", resources: "교과서 2단원, 화법 자료" },
          { week: 4, title: "읽기의 과정과 원리", content: "읽기의 인지적 과정을 이해합니다.", objectives: "읽기 전략 습득", resources: "교과서 2단원, 지문 자료" },
          { week: 5, title: "정보 전달 글쓰기", content: "정보를 효과적으로 전달하는 글쓰기를 연습합니다.", objectives: "정보 전달 글쓰기 능력", resources: "교과서 3단원, 예시문" },
          { week: 6, title: "문법의 기초", content: "국어 문법의 기초 개념을 학습합니다.", objectives: "문법 기초 이해", resources: "교과서 3단원, 문법 정리" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "문학의 소통", content: "문학 작품을 통한 소통의 의미를 탐구합니다.", objectives: "문학적 소통 이해", resources: "교과서 4단원, 문학 작품" },
          { week: 9, title: "시 감상", content: "시의 요소와 감상 방법을 학습합니다.", objectives: "시 감상 능력", resources: "교과서 4단원, 시 작품집" },
          { week: 10, title: "소설 읽기", content: "소설의 서사 구조를 파악하며 읽습니다.", objectives: "소설 분석 능력", resources: "교과서 5단원, 소설 작품" },
          { week: 11, title: "비평적 읽기", content: "비평적 관점에서 글을 분석합니다.", objectives: "비평적 사고력", resources: "교과서 5단원, 비평문" },
          { week: 12, title: "토론과 협상", content: "토론과 협상의 원리와 방법을 익힙니다.", objectives: "토론 능력 향상", resources: "교과서 6단원, 토론 주제" },
          { week: 13, title: "글쓰기의 점검과 조정", content: "글을 점검하고 고쳐 쓰는 방법을 연습합니다.", objectives: "글쓰기 점검 능력", resources: "교과서 6단원, 첨삭 가이드" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-korean2",
    subjectName: "공통국어2",
    semesters: [
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "매체 언어의 특성", content: "다양한 매체에서 사용되는 언어의 특성을 탐구합니다.", objectives: "매체 언어 이해", resources: "교과서 7단원, 매체 자료" },
          { week: 2, title: "매체 자료의 비판적 수용", content: "매체 자료를 비판적으로 분석합니다.", objectives: "미디어 리터러시", resources: "교과서 7단원, 뉴스 분석" },
          { week: 3, title: "음운과 단어", content: "국어의 음운 체계와 단어 형성 원리를 학습합니다.", objectives: "국어 문법 심화", resources: "교과서 8단원, 문법 자료" },
          { week: 4, title: "문장과 담화", content: "문장 구조와 담화의 원리를 이해합니다.", objectives: "문법 심화 이해", resources: "교과서 8단원, 연습문제" },
          { week: 5, title: "설득의 전략", content: "설득력 있는 글과 말의 전략을 익힙니다.", objectives: "설득 능력 향상", resources: "교과서 9단원, 연설문" },
          { week: 6, title: "논증의 방법", content: "논리적 논증의 구조와 방법을 학습합니다.", objectives: "논증 능력 배양", resources: "교과서 9단원, 논술 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "한국 문학의 흐름", content: "한국 문학사의 흐름을 개관합니다.", objectives: "문학사 이해", resources: "교과서 10단원, 문학사 자료" },
          { week: 9, title: "현대시의 이해", content: "현대시의 다양한 경향을 탐구합니다.", objectives: "현대시 감상 능력", resources: "교과서 10단원, 현대시 작품" },
          { week: 10, title: "현대소설의 이해", content: "현대소설의 다양한 서술 기법을 분석합니다.", objectives: "현대소설 분석", resources: "교과서 11단원, 현대소설" },
          { week: 11, title: "고전문학의 가치", content: "고전문학의 현대적 의미를 탐구합니다.", objectives: "고전문학 이해", resources: "교과서 11단원, 고전 작품" },
          { week: 12, title: "문학과 삶", content: "문학이 삶에 미치는 영향을 성찰합니다.", objectives: "문학적 성찰", resources: "교과서 12단원, 토론 자료" },
          { week: 13, title: "종합적 국어 활동", content: "다양한 국어 활동을 통합적으로 수행합니다.", objectives: "국어 능력 종합", resources: "프로젝트 가이드" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-math1",
    subjectName: "공통수학1",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "다항식의 연산", content: "다항식의 덧셈, 뺄셈, 곱셈을 학습합니다.", objectives: "다항식 연산 이해", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "다항식의 나눗셈", content: "다항식의 나눗셈과 조립제법을 익힙니다.", objectives: "조립제법 활용", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "나머지정리와 인수정리", content: "나머지정리와 인수정리를 이해합니다.", objectives: "정리 활용 능력", resources: "교과서 1단원, 심화문제" },
          { week: 4, title: "인수분해 (1)", content: "기본 인수분해 공식을 학습합니다.", objectives: "인수분해 기초", resources: "교과서 2단원, 공식표" },
          { week: 5, title: "인수분해 (2)", content: "복잡한 식의 인수분해를 연습합니다.", objectives: "인수분해 심화", resources: "교과서 2단원, 심화문제" },
          { week: 6, title: "복소수", content: "복소수의 정의와 기본 성질을 학습합니다.", objectives: "복소수 개념 이해", resources: "교과서 3단원, 개념정리" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "복소수의 연산", content: "복소수의 사칙연산을 연습합니다.", objectives: "복소수 연산 숙달", resources: "교과서 3단원, 연습문제" },
          { week: 9, title: "이차방정식", content: "이차방정식의 풀이법을 학습합니다.", objectives: "이차방정식 풀이", resources: "교과서 4단원, 문제집" },
          { week: 10, title: "판별식과 근과 계수의 관계", content: "판별식의 활용과 근과 계수의 관계를 이해합니다.", objectives: "판별식 활용", resources: "교과서 4단원, 심화문제" },
          { week: 11, title: "이차함수", content: "이차함수의 그래프와 성질을 학습합니다.", objectives: "이차함수 그래프 이해", resources: "교과서 5단원, 그래프 도구" },
          { week: 12, title: "이차함수의 최대·최소", content: "이차함수의 최댓값과 최솟값 문제를 해결합니다.", objectives: "최대·최소 문제 해결", resources: "교과서 5단원, 응용문제" },
          { week: 13, title: "삼차방정식과 사차방정식", content: "고차방정식의 풀이법을 학습합니다.", objectives: "고차방정식 이해", resources: "교과서 5단원, 심화문제" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-math2",
    subjectName: "공통수학2",
    semesters: [
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "연립일차부등식", content: "연립일차부등식의 풀이법을 학습합니다.", objectives: "연립부등식 풀이", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "이차부등식", content: "이차부등식의 풀이법을 학습합니다.", objectives: "이차부등식 풀이", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "평면좌표", content: "좌표평면에서 두 점 사이의 거리와 내분점을 학습합니다.", objectives: "평면좌표 이해", resources: "교과서 2단원, 좌표 연습" },
          { week: 4, title: "직선의 방정식", content: "직선의 방정식과 두 직선의 관계를 학습합니다.", objectives: "직선 방정식 이해", resources: "교과서 2단원, 문제집" },
          { week: 5, title: "원의 방정식", content: "원의 방정식과 원과 직선의 위치 관계를 학습합니다.", objectives: "원 방정식 이해", resources: "교과서 3단원, 도형 자료" },
          { week: 6, title: "도형의 이동", content: "평행이동과 대칭이동을 학습합니다.", objectives: "도형 이동 이해", resources: "교과서 3단원, 작도 활동" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "집합의 뜻과 표현", content: "집합의 개념과 표현 방법을 학습합니다.", objectives: "집합 개념 이해", resources: "교과서 4단원, 개념정리" },
          { week: 9, title: "집합의 연산", content: "합집합, 교집합, 여집합, 차집합을 학습합니다.", objectives: "집합 연산 능력", resources: "교과서 4단원, 연습문제" },
          { week: 10, title: "명제", content: "명제와 조건, 진리집합을 학습합니다.", objectives: "명제 논리 이해", resources: "교과서 5단원, 논리 자료" },
          { week: 11, title: "명제의 역, 이, 대우", content: "명제의 역, 이, 대우의 관계를 이해합니다.", objectives: "논리적 사고력", resources: "교과서 5단원, 연습문제" },
          { week: 12, title: "함수", content: "함수의 정의와 그래프를 학습합니다.", objectives: "함수 개념 이해", resources: "교과서 6단원, 그래프 도구" },
          { week: 13, title: "합성함수와 역함수", content: "합성함수와 역함수의 개념을 학습합니다.", objectives: "함수 심화 이해", resources: "교과서 6단원, 심화문제" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-english1",
    subjectName: "공통영어1",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "New Beginnings", content: "새로운 시작과 관련된 어휘와 표현을 학습합니다.", objectives: "고등 영어 적응", resources: "교과서 1과, 어휘 목록" },
          { week: 2, title: "현재시제와 진행형", content: "현재시제와 현재진행형을 복습합니다.", objectives: "시제 기초 확립", resources: "교과서 1과, 문법 정리" },
          { week: 3, title: "Life Lessons", content: "삶의 교훈에 관한 글을 읽고 토론합니다.", objectives: "읽기 능력 향상", resources: "교과서 2과, 지문 분석" },
          { week: 4, title: "과거시제와 현재완료", content: "과거시제와 현재완료를 비교 학습합니다.", objectives: "시제 활용 능력", resources: "교과서 2과, 문법 연습" },
          { week: 5, title: "Technology and Innovation", content: "기술과 혁신에 관한 글을 읽습니다.", objectives: "기술 관련 어휘", resources: "교과서 3과, 어휘 카드" },
          { week: 6, title: "관계대명사", content: "관계대명사의 다양한 용법을 학습합니다.", objectives: "관계대명사 활용", resources: "교과서 3과, 문법 정리" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "Global Issues", content: "세계적 이슈에 관한 글을 읽습니다.", objectives: "시사 관련 어휘", resources: "교과서 4과, 뉴스 기사" },
          { week: 9, title: "수동태", content: "수동태의 형성과 용법을 학습합니다.", objectives: "수동태 이해", resources: "교과서 4과, 문법 연습" },
          { week: 10, title: "Art and Culture", content: "예술과 문화에 관한 글을 읽습니다.", objectives: "문화 관련 어휘", resources: "교과서 5과, 문화 자료" },
          { week: 11, title: "분사와 분사구문", content: "분사의 형용사적 용법과 분사구문을 학습합니다.", objectives: "분사 활용 능력", resources: "교과서 5과, 문법 정리" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "영어 발표", content: "주제를 정해 영어로 발표합니다.", objectives: "영어 발표 경험", resources: "발표 가이드" },
          { week: 14, title: "1학기 마무리", content: "1학기 영어 학습을 정리합니다.", objectives: "학습 성찰", resources: "단어장, 문법 정리" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-english2",
    subjectName: "공통영어2",
    semesters: [
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "Career Exploration", content: "진로 탐색과 관련된 표현을 학습합니다.", objectives: "진로 관련 어휘", resources: "교과서 6과, 어휘 목록" },
          { week: 2, title: "to부정사와 동명사", content: "to부정사와 동명사의 용법을 비교합니다.", objectives: "준동사 이해", resources: "교과서 6과, 문법 정리" },
          { week: 3, title: "Science and Discovery", content: "과학적 발견에 관한 글을 읽습니다.", objectives: "과학 관련 어휘", resources: "교과서 7과, 과학 기사" },
          { week: 4, title: "가정법", content: "가정법 현재와 가정법 과거를 학습합니다.", objectives: "가정법 기초", resources: "교과서 7과, 문법 연습" },
          { week: 5, title: "Environment and Sustainability", content: "환경과 지속가능성에 관한 글을 읽습니다.", objectives: "환경 관련 어휘", resources: "교과서 8과, 환경 자료" },
          { week: 6, title: "비교 구문", content: "원급, 비교급, 최상급 표현을 학습합니다.", objectives: "비교 표현 활용", resources: "교과서 8과, 문법 정리" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "Literature and Imagination", content: "문학과 상상력에 관한 글을 읽습니다.", objectives: "문학 관련 어휘", resources: "교과서 9과, 문학 작품" },
          { week: 9, title: "관계부사와 복합관계사", content: "관계부사와 복합관계사를 학습합니다.", objectives: "관계사 심화", resources: "교과서 9과, 문법 연습" },
          { week: 10, title: "Ethics and Society", content: "윤리와 사회에 관한 글을 읽습니다.", objectives: "윤리 관련 어휘", resources: "교과서 10과, 토론 자료" },
          { week: 11, title: "강조와 도치", content: "강조 구문과 도치 구문을 학습합니다.", objectives: "특수 구문 이해", resources: "교과서 10과, 문법 정리" },
          { week: 12, title: "기말고사 대비", content: "8~11주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" },
          { week: 13, title: "영어 에세이", content: "주제를 정해 영어 에세이를 작성합니다.", objectives: "에세이 작성 능력", resources: "에세이 가이드" },
          { week: 14, title: "1년 마무리", content: "1년간의 영어 학습을 정리합니다.", objectives: "학습 성찰", resources: "포트폴리오" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-integrated-social1",
    subjectName: "통합사회1",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "인간, 사회, 환경의 관계", content: "인간과 사회, 환경의 상호작용을 탐구합니다.", objectives: "통합적 사고 기초", resources: "교과서 1단원, 개념 자료" },
          { week: 2, title: "자연환경과 인간", content: "자연환경이 인간 생활에 미치는 영향을 학습합니다.", objectives: "환경 이해", resources: "교과서 1단원, 사례 자료" },
          { week: 3, title: "인간과 공동체", content: "공동체의 의미와 개인과의 관계를 탐구합니다.", objectives: "공동체 이해", resources: "교과서 2단원, 토론 주제" },
          { week: 4, title: "시민의 권리와 의무", content: "민주 시민으로서의 권리와 책임을 학습합니다.", objectives: "시민 의식 함양", resources: "교과서 2단원, 사례 분석" },
          { week: 5, title: "문화와 다양성", content: "문화의 다양성과 상대주의를 이해합니다.", objectives: "문화 이해력", resources: "교과서 3단원, 문화 자료" },
          { week: 6, title: "사회 변동과 사회 문제", content: "사회 변동의 원인과 결과를 분석합니다.", objectives: "사회 분석력", resources: "교과서 3단원, 통계 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "정의와 불평등", content: "사회 정의와 불평등 문제를 탐구합니다.", objectives: "정의 개념 이해", resources: "교과서 4단원, 토론 자료" },
          { week: 9, title: "인권 보장의 역사", content: "인권 보장의 역사적 발전을 학습합니다.", objectives: "인권 의식 함양", resources: "교과서 4단원, 역사 자료" },
          { week: 10, title: "헌법과 기본권", content: "헌법에 보장된 기본권을 이해합니다.", objectives: "기본권 이해", resources: "교과서 5단원, 헌법 조문" },
          { week: 11, title: "민주주의와 정치", content: "민주주의의 원리와 정치 참여를 학습합니다.", objectives: "민주주의 이해", resources: "교과서 5단원, 정치 자료" },
          { week: 12, title: "법과 정의", content: "법의 목적과 정의 실현의 관계를 탐구합니다.", objectives: "법치주의 이해", resources: "교과서 6단원, 판례 분석" },
          { week: 13, title: "탐구 활동", content: "사회적 쟁점에 대한 탐구 활동을 수행합니다.", objectives: "탐구 능력 향상", resources: "탐구 보고서 양식" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  },
  {
    subjectId: "high-1-integrated-science1",
    subjectName: "통합과학1",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "물질의 규칙성", content: "원소의 주기성과 화학 결합을 학습합니다.", objectives: "물질의 구조 이해", resources: "교과서 1단원, 주기율표" },
          { week: 2, title: "원자의 구조", content: "원자 모형과 전자 배치를 이해합니다.", objectives: "원자 구조 이해", resources: "교과서 1단원, 모형 자료" },
          { week: 3, title: "화학 결합", content: "이온 결합과 공유 결합을 학습합니다.", objectives: "화학 결합 이해", resources: "교과서 2단원, 분자 모형" },
          { week: 4, title: "생명체의 구성 물질", content: "생명체를 구성하는 물질을 탐구합니다.", objectives: "생명 물질 이해", resources: "교과서 2단원, 생물 자료" },
          { week: 5, title: "신소재의 개발과 이용", content: "신소재의 특성과 활용을 학습합니다.", objectives: "신소재 이해", resources: "교과서 3단원, 신소재 사례" },
          { week: 6, title: "역학적 시스템", content: "중력과 역학적 평형을 탐구합니다.", objectives: "역학 기초", resources: "교과서 3단원, 실험 자료" },
          { week: 7, title: "중간고사 대비", content: "1~6주차 내용을 종합 정리합니다.", objectives: "학습 내용 점검", resources: "요점 정리, 기출문제" },
          { week: 8, title: "지구 시스템", content: "지구 시스템의 구성과 상호작용을 학습합니다.", objectives: "지구 시스템 이해", resources: "교과서 4단원, 지구 모형" },
          { week: 9, title: "지구의 역사", content: "지구의 형성과 진화 과정을 탐구합니다.", objectives: "지구 역사 이해", resources: "교과서 4단원, 지질 자료" },
          { week: 10, title: "생명의 진화", content: "생명의 출현과 진화를 학습합니다.", objectives: "진화론 이해", resources: "교과서 5단원, 화석 자료" },
          { week: 11, title: "생태계와 환경", content: "생태계의 구조와 에너지 흐름을 탐구합니다.", objectives: "생태계 이해", resources: "교과서 5단원, 생태 자료" },
          { week: 12, title: "환경 문제", content: "지구 온난화 등 환경 문제를 분석합니다.", objectives: "환경 의식 함양", resources: "교과서 6단원, 환경 데이터" },
          { week: 13, title: "탐구 실험", content: "과학적 탐구 실험을 수행합니다.", objectives: "탐구 능력 향상", resources: "실험 보고서 양식" },
          { week: 14, title: "기말고사 대비", content: "8~13주차 내용을 종합 정리합니다.", objectives: "학습 내용 종합", resources: "요점 정리, 기출문제" }
        ]
      }
    ]
  }
];

const ELEMENTARY_4_CONTENT: SubjectCurriculumContent[] = [
  {
    subjectId: "elem-4-korean",
    subjectName: "국어",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "생각과 느낌을 나누어요", content: "시나 이야기를 읽고 생각과 느낌을 나눕니다.", objectives: "문학 감상 능력", resources: "교과서 1단원, 시 자료" },
          { week: 2, title: "내용을 간추려요", content: "글의 중심 내용을 간추리는 방법을 익힙니다.", objectives: "요약 능력 향상", resources: "교과서 1단원, 활동지" },
          { week: 3, title: "회의를 해요", content: "회의의 절차와 방법을 익힙니다.", objectives: "의사소통 능력", resources: "교과서 2단원, 회의 자료" },
          { week: 4, title: "짜임새 있게 말해요", content: "조리 있게 말하는 방법을 연습합니다.", objectives: "발표 능력", resources: "교과서 2단원, 발표 평가표" },
          { week: 5, title: "내 생각을 펼쳐요", content: "자신의 의견을 글로 표현합니다.", objectives: "의견 글쓰기", resources: "교과서 3단원, 예시문" },
          { week: 6, title: "낱말의 뜻을 알아요", content: "낱말의 뜻과 관계를 파악합니다.", objectives: "어휘력 향상", resources: "교과서 3단원, 국어사전" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "이야기 속 세상", content: "이야기를 읽고 인물의 마음을 이해합니다.", objectives: "공감 능력", resources: "교과서 4단원, 동화책" },
          { week: 9, title: "글 고쳐 쓰기", content: "글을 고쳐 쓰는 방법을 익힙니다.", objectives: "퇴고 능력", resources: "교과서 4단원, 첨삭 가이드" },
          { week: 10, title: "매체로 의사소통해요", content: "다양한 매체를 활용한 의사소통을 익힙니다.", objectives: "매체 활용 능력", resources: "교과서 5단원, 매체 자료" },
          { week: 11, title: "사실과 의견 구별하기", content: "글에서 사실과 의견을 구별합니다.", objectives: "비판적 읽기", resources: "교과서 5단원, 신문 기사" },
          { week: 12, title: "인상 깊었던 일 쓰기", content: "인상 깊었던 경험을 글로 씁니다.", objectives: "경험 글쓰기", resources: "교과서 6단원, 글쓰기 양식" },
          { week: 13, title: "마무리 활동", content: "1학기 학습 내용을 정리합니다.", objectives: "학습 내용 종합", resources: "정리 노트, 퀴즈" },
          { week: 14, title: "발표회", content: "1학기 학습 결과를 발표합니다.", objectives: "성취감 경험", resources: "발표 자료" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "이어질 장면을 상상해요", content: "이야기를 읽고 이어질 장면을 상상합니다.", objectives: "상상력 향상", resources: "교과서 7단원, 동화책" },
          { week: 2, title: "뉴스를 읽어요", content: "뉴스의 구성과 특성을 이해합니다.", objectives: "미디어 리터러시", resources: "교과서 7단원, 뉴스 자료" },
          { week: 3, title: "독서 토론", content: "책을 읽고 토론하는 방법을 익힙니다.", objectives: "토론 능력", resources: "교과서 8단원, 독서 토론 가이드" },
          { week: 4, title: "바르고 고운 말 사용하기", content: "언어 예절과 바른 언어 사용법을 익힙니다.", objectives: "언어 예절", resources: "교과서 8단원, 상황 카드" },
          { week: 5, title: "국어의 높임 표현", content: "높임법의 종류와 사용법을 학습합니다.", objectives: "문법 이해", resources: "교과서 9단원, 문법 자료" },
          { week: 6, title: "설명문 쓰기", content: "대상을 설명하는 글을 씁니다.", objectives: "설명문 작성", resources: "교과서 9단원, 설명문 양식" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "극본 읽기", content: "극본을 읽고 인물의 말과 행동을 분석합니다.", objectives: "극문학 이해", resources: "교과서 10단원, 극본" },
          { week: 9, title: "인터뷰하기", content: "인터뷰의 방법과 예절을 익힙니다.", objectives: "인터뷰 능력", resources: "교과서 10단원, 인터뷰 가이드" },
          { week: 10, title: "광고 읽기", content: "광고의 특성과 설득 방법을 분석합니다.", objectives: "미디어 분석 능력", resources: "교과서 11단원, 광고 자료" },
          { week: 11, title: "감사의 마음 전하기", content: "감사의 마음을 담은 글을 씁니다.", objectives: "감정 표현 능력", resources: "교과서 11단원, 감사 편지 양식" },
          { week: 12, title: "마무리 활동", content: "2학기 학습 내용을 정리합니다.", objectives: "학습 내용 종합", resources: "정리 노트, 퀴즈" },
          { week: 13, title: "포트폴리오 정리", content: "1년간 작성한 글을 정리합니다.", objectives: "학습 성찰", resources: "포트폴리오 양식" },
          { week: 14, title: "작품 전시회", content: "1년간의 작품을 전시합니다.", objectives: "성취감 경험", resources: "전시 자료" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-4-math",
    subjectName: "수학",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "큰 수", content: "만, 십만, 백만 등 큰 수의 읽기와 쓰기를 학습합니다.", objectives: "큰 수 개념 이해", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "큰 수의 크기 비교", content: "큰 수의 크기를 비교합니다.", objectives: "수 비교 능력", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "각도", content: "각도의 개념과 측정 방법을 학습합니다.", objectives: "각도 측정 능력", resources: "교과서 2단원, 각도기" },
          { week: 4, title: "삼각형의 분류", content: "변의 길이와 각의 크기로 삼각형을 분류합니다.", objectives: "삼각형 분류 능력", resources: "교과서 2단원, 삼각형 카드" },
          { week: 5, title: "곱셈과 나눗셈 (1)", content: "세 자리 수 × 두 자리 수 곱셈을 학습합니다.", objectives: "곱셈 능력 향상", resources: "교과서 3단원, 연습문제" },
          { week: 6, title: "곱셈과 나눗셈 (2)", content: "두 자리 수로 나누는 나눗셈을 학습합니다.", objectives: "나눗셈 능력 향상", resources: "교과서 3단원, 문제집" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "평면도형의 이동", content: "밀기, 뒤집기, 돌리기를 학습합니다.", objectives: "도형 이동 이해", resources: "교과서 4단원, 도형 자료" },
          { week: 9, title: "막대그래프", content: "막대그래프를 읽고 그리는 방법을 익힙니다.", objectives: "그래프 능력", resources: "교과서 5단원, 그래프 용지" },
          { week: 10, title: "꺾은선그래프", content: "꺾은선그래프를 읽고 그리는 방법을 익힙니다.", objectives: "그래프 해석 능력", resources: "교과서 5단원, 통계 자료" },
          { week: 11, title: "규칙 찾기", content: "수와 도형의 규칙을 찾아봅니다.", objectives: "규칙성 발견", resources: "교과서 6단원, 패턴 자료" },
          { week: 12, title: "마무리 활동", content: "1학기 전 단원을 복습합니다.", objectives: "학습 내용 종합", resources: "종합 문제, 오답 정리" },
          { week: 13, title: "수학 프로젝트", content: "배운 내용으로 프로젝트를 수행합니다.", objectives: "수학적 탐구", resources: "프로젝트 가이드" },
          { week: 14, title: "발표회", content: "프로젝트 결과를 발표합니다.", objectives: "성취감 경험", resources: "발표 자료" }
        ]
      },
      {
        semester: "2025-2",
        weeks: [
          { week: 1, title: "분수의 덧셈과 뺄셈 (1)", content: "분모가 같은 분수의 덧셈과 뺄셈을 학습합니다.", objectives: "분수 연산 기초", resources: "교과서 1단원, 연습문제" },
          { week: 2, title: "분수의 덧셈과 뺄셈 (2)", content: "대분수의 덧셈과 뺄셈을 연습합니다.", objectives: "대분수 연산", resources: "교과서 1단원, 문제집" },
          { week: 3, title: "소수의 덧셈과 뺄셈", content: "소수의 덧셈과 뺄셈을 학습합니다.", objectives: "소수 연산 능력", resources: "교과서 2단원, 연습문제" },
          { week: 4, title: "사각형", content: "여러 가지 사각형의 특징을 학습합니다.", objectives: "사각형 분류 능력", resources: "교과서 3단원, 사각형 카드" },
          { week: 5, title: "다각형", content: "다각형의 개념과 특징을 학습합니다.", objectives: "다각형 이해", resources: "교과서 3단원, 도형 자료" },
          { week: 6, title: "어림하기", content: "올림, 버림, 반올림의 개념을 익힙니다.", objectives: "어림 능력", resources: "교과서 4단원, 연습문제" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 문제, 학습지" },
          { week: 8, title: "혼합 계산", content: "덧셈, 뺄셈, 곱셈, 나눗셈이 섞인 계산을 학습합니다.", objectives: "혼합 계산 능력", resources: "교과서 5단원, 문제집" },
          { week: 9, title: "거울상과 대칭", content: "선대칭과 점대칭을 학습합니다.", objectives: "대칭 개념 이해", resources: "교과서 6단원, 거울, 대칭 자료" },
          { week: 10, title: "평면도형의 넓이", content: "직사각형과 정사각형의 넓이를 구합니다.", objectives: "넓이 계산 능력", resources: "교과서 6단원, 모눈종이" },
          { week: 11, title: "복합 문제 풀이", content: "여러 개념이 결합된 문제를 풉니다.", objectives: "문제 해결력", resources: "종합 문제집" },
          { week: 12, title: "마무리 활동", content: "2학기 전 단원을 복습합니다.", objectives: "학습 내용 종합", resources: "종합 문제, 오답 정리" },
          { week: 13, title: "수학 게임", content: "수학 게임을 통해 학습 내용을 적용합니다.", objectives: "수학적 흥미", resources: "수학 게임 자료" },
          { week: 14, title: "1년 정리", content: "1년간의 수학 학습을 정리합니다.", objectives: "학습 성찰", resources: "오답 노트" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-4-social",
    subjectName: "사회",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "지도로 본 우리 지역", content: "지역의 위치와 특성을 지도로 파악합니다.", objectives: "지도 읽기 능력", resources: "교과서 1단원, 지역 지도" },
          { week: 2, title: "우리 지역의 자연환경", content: "지역의 자연환경 특성을 탐구합니다.", objectives: "지역 환경 이해", resources: "교과서 1단원, 사진 자료" },
          { week: 3, title: "우리 지역의 인문환경", content: "지역의 인문환경과 생활 모습을 학습합니다.", objectives: "인문환경 이해", resources: "교과서 2단원, 현장 학습 자료" },
          { week: 4, title: "지역의 문화유산", content: "지역의 문화유산과 보존 방법을 탐구합니다.", objectives: "문화유산 가치 인식", resources: "교과서 2단원, 문화재 사진" },
          { week: 5, title: "경제생활의 이해", content: "경제활동의 의미와 종류를 학습합니다.", objectives: "경제 개념 이해", resources: "교과서 3단원, 경제 자료" },
          { week: 6, title: "생산과 소비", content: "생산과 소비 활동의 관계를 탐구합니다.", objectives: "생산-소비 이해", resources: "교과서 3단원, 사례 자료" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료, 퀴즈" },
          { week: 8, title: "현명한 소비생활", content: "합리적인 소비 방법을 익힙니다.", objectives: "소비 능력 향상", resources: "교과서 4단원, 용돈 관리 자료" },
          { week: 9, title: "지역의 다양한 직업", content: "지역의 다양한 직업과 역할을 탐구합니다.", objectives: "직업 이해", resources: "교과서 4단원, 직업 카드" },
          { week: 10, title: "우리 지역의 발전", content: "지역 발전을 위한 노력을 학습합니다.", objectives: "지역 발전 이해", resources: "교과서 5단원, 발전 사례" },
          { week: 11, title: "교류와 협력", content: "지역 간 교류와 협력의 중요성을 탐구합니다.", objectives: "협력 의식", resources: "교과서 5단원, 협력 사례" },
          { week: 12, title: "마무리 활동", content: "1학기 학습 내용을 정리합니다.", objectives: "학습 내용 종합", resources: "정리 노트" },
          { week: 13, title: "지역 탐구 프로젝트", content: "우리 지역을 주제로 탐구 활동을 합니다.", objectives: "탐구 능력", resources: "프로젝트 가이드" },
          { week: 14, title: "발표회", content: "탐구 결과를 발표합니다.", objectives: "발표 능력", resources: "발표 자료" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-4-science",
    subjectName: "과학",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "지층과 화석", content: "지층의 형성과 화석의 생성을 탐구합니다.", objectives: "지질학 기초", resources: "교과서 1단원, 화석 모형" },
          { week: 2, title: "지층의 변화", content: "지각 변동과 지층의 변화를 학습합니다.", objectives: "지각 변동 이해", resources: "교과서 1단원, 실험 자료" },
          { week: 3, title: "식물의 한살이", content: "식물의 성장 과정을 관찰합니다.", objectives: "생물 성장 이해", resources: "교과서 2단원, 관찰 일지" },
          { week: 4, title: "물의 상태 변화", content: "물의 세 가지 상태와 변화를 학습합니다.", objectives: "상태 변화 이해", resources: "교과서 3단원, 실험 도구" },
          { week: 5, title: "증발과 끓음", content: "증발과 끓음의 차이를 탐구합니다.", objectives: "물리적 변화 이해", resources: "교과서 3단원, 실험 자료" },
          { week: 6, title: "그림자와 거울", content: "빛의 직진과 반사를 학습합니다.", objectives: "빛의 성질 이해", resources: "교과서 4단원, 거울, 손전등" },
          { week: 7, title: "중간 정리", content: "1~6주차 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료, 실험 정리" },
          { week: 8, title: "빛의 굴절", content: "빛의 굴절 현상을 탐구합니다.", objectives: "굴절 이해", resources: "교과서 4단원, 프리즘" },
          { week: 9, title: "혼합물의 분리", content: "혼합물을 분리하는 방법을 학습합니다.", objectives: "혼합물 분리 능력", resources: "교과서 5단원, 실험 도구" },
          { week: 10, title: "용해와 용액", content: "용해의 개념과 용액의 특성을 탐구합니다.", objectives: "용해 개념 이해", resources: "교과서 5단원, 용액 실험" },
          { week: 11, title: "지구와 달", content: "지구와 달의 특징을 학습합니다.", objectives: "천문학 기초", resources: "교과서 6단원, 달 모형" },
          { week: 12, title: "마무리 활동", content: "1학기 학습 내용을 정리합니다.", objectives: "학습 내용 종합", resources: "복습 자료" },
          { week: 13, title: "과학 실험 발표", content: "탐구 실험 결과를 발표합니다.", objectives: "발표 능력", resources: "실험 보고서" },
          { week: 14, title: "과학 퀴즈 대회", content: "과학 퀴즈를 통해 학습을 마무리합니다.", objectives: "학습 성취감", resources: "퀴즈 자료" }
        ]
      }
    ]
  },
  {
    subjectId: "elem-4-english",
    subjectName: "영어",
    semesters: [
      {
        semester: "2025-1",
        weeks: [
          { week: 1, title: "Hello, Friends!", content: "인사와 자기소개 표현을 학습합니다.", objectives: "기본 인사 표현", resources: "교과서 1단원, 대화문" },
          { week: 2, title: "My Family", content: "가족을 소개하는 표현을 배웁니다.", objectives: "가족 관련 어휘", resources: "교과서 2단원, 가족 사진" },
          { week: 3, title: "What Time Is It?", content: "시간을 묻고 답하는 표현을 익힙니다.", objectives: "시간 표현", resources: "교과서 3단원, 시계 자료" },
          { week: 4, title: "My School", content: "학교 관련 어휘와 표현을 학습합니다.", objectives: "학교 어휘", resources: "교과서 4단원, 학교 지도" },
          { week: 5, title: "Let's Play", content: "놀이와 활동 관련 표현을 배웁니다.", objectives: "활동 표현", resources: "교과서 5단원, 활동 카드" },
          { week: 6, title: "I Like Apples", content: "좋아하는 것을 표현하는 방법을 익힙니다.", objectives: "선호 표현", resources: "교과서 6단원, 음식 카드" },
          { week: 7, title: "중간 정리", content: "1~6단원 내용을 복습합니다.", objectives: "학습 내용 점검", resources: "복습 자료" },
          { week: 8, title: "What Are You Doing?", content: "현재 하는 일을 묻고 답합니다.", objectives: "현재진행형", resources: "교과서 7단원, 행동 카드" },
          { week: 9, title: "Where Is My Bag?", content: "위치를 묻고 답하는 표현을 배웁니다.", objectives: "위치 표현", resources: "교과서 8단원, 교실 지도" },
          { week: 10, title: "How Much Is It?", content: "가격을 묻고 답하는 표현을 익힙니다.", objectives: "쇼핑 표현", resources: "교과서 9단원, 역할극 자료" },
          { week: 11, title: "What's the Weather Like?", content: "날씨를 묻고 답하는 표현을 배웁니다.", objectives: "날씨 표현", resources: "교과서 10단원, 날씨 카드" },
          { week: 12, title: "기말 정리", content: "7~11단원 내용을 복습합니다.", objectives: "학습 내용 종합", resources: "복습 자료" },
          { week: 13, title: "영어 역할극", content: "배운 표현으로 역할극을 합니다.", objectives: "의사소통 실습", resources: "역할극 대본" },
          { week: 14, title: "마무리 활동", content: "1학기 영어 학습을 정리합니다.", objectives: "학습 성찰", resources: "단어장" }
        ]
      }
    ]
  }
];

const ALL_CURRICULUM_CONTENT: GradeCurriculumContent[] = [
  { level: "elementary", grade: 3, subjects: ELEMENTARY_3_CONTENT },
  { level: "elementary", grade: 4, subjects: ELEMENTARY_4_CONTENT },
  { level: "middle", grade: 1, subjects: MIDDLE_1_CONTENT },
  { level: "high", grade: 1, subjects: HIGH_1_CONTENT },
];

export function getCurriculumContent(level: SchoolLevel, grade: number): SubjectCurriculumContent[] {
  const content = ALL_CURRICULUM_CONTENT.find(c => c.level === level && c.grade === grade);
  return content?.subjects || [];
}

export function getSubjectCurriculumContent(level: SchoolLevel, grade: number, subjectName: string): SubjectCurriculumContent | undefined {
  const subjects = getCurriculumContent(level, grade);
  const existing = subjects.find(s => s.subjectName === subjectName);
  
  if (existing) {
    if (existing.semesters.length === 2) {
      return existing;
    }
    const generated = generateSubjectCurriculum(
      existing.subjectId,
      subjectName,
      level,
      grade
    );
    if (existing.semesters.length === 1) {
      const existingSemester = existing.semesters[0].semester;
      if (existingSemester.endsWith("-1")) {
        return {
          ...existing,
          semesters: [existing.semesters[0], generated.semesters[1]]
        };
      } else {
        return {
          ...existing,
          semesters: [generated.semesters[0], existing.semesters[0]]
        };
      }
    }
    return existing;
  }
  
  const subjectId = `${level}-${grade}-${subjectName.replace(/\s+/g, "-").toLowerCase()}`;
  return generateSubjectCurriculum(subjectId, subjectName, level, grade);
}

export function hasWeeklyContent(level: SchoolLevel, grade: number, subjectName: string): boolean {
  try {
    const content = getSubjectCurriculumContent(level, grade, subjectName);
    return !!content && content.semesters.length > 0 && content.semesters[0].weeks.length > 0;
  } catch {
    return false;
  }
}

export function getAvailableSubjectsWithContent(level: SchoolLevel, grade: number): string[] {
  const subjects = getCurriculumContent(level, grade);
  return subjects.map(s => s.subjectName);
}
