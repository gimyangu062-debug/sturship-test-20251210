export type LearningStyleType = 'visual' | 'auditory' | 'reading' | 'kinesthetic';

export type StrategyType = 'distributed' | 'retrieval' | 'elaboration' | 'interleaved' | 'concrete';

export type StrategyLevel = 1 | 2 | 3 | 4 | 5;

export type StudyMethod = {
  id: string;
  name: string;
  description: string;
  duration: number;
  focusTips: string[];
  materials: string[];
};

export type LevelInfo = {
  level: StrategyLevel;
  name: string;
  requiredPoints: number;
  description: string;
};

export const STRATEGY_LEVELS: LevelInfo[] = [
  { level: 1, name: '입문', requiredPoints: 0, description: '기본 개념 이해 단계' },
  { level: 2, name: '기초', requiredPoints: 100, description: '기초 적용 단계' },
  { level: 3, name: '중급', requiredPoints: 300, description: '응용 능력 향상 단계' },
  { level: 4, name: '고급', requiredPoints: 600, description: '심화 활용 단계' },
  { level: 5, name: '전문가', requiredPoints: 1000, description: '전문적 활용 단계' },
];

export const STRATEGY_NAMES: Record<StrategyType, string> = {
  distributed: '분산학습',
  retrieval: '인출연습',
  elaboration: '정교화',
  interleaved: '교차학습',
  concrete: '구체적 예시',
};

export const LEARNING_STYLE_NAMES: Record<LearningStyleType, string> = {
  visual: '시각형',
  auditory: '청각형',
  reading: '읽기/쓰기형',
  kinesthetic: '운동감각형',
};

type StudyMethodsByLevel = Record<StrategyLevel, StudyMethod[]>;
type StudyMethodsByStrategy = Record<StrategyType, StudyMethodsByLevel>;
type StudyMethodsByStyle = Record<LearningStyleType, StudyMethodsByStrategy>;

export const STUDY_METHODS: StudyMethodsByStyle = {
  visual: {
    distributed: {
      1: [
        {
          id: 'visual-distributed-1-1',
          name: '마인드맵 복습',
          description: '학습 내용을 마인드맵으로 정리하고 다음 날 시각적으로 복습합니다.',
          duration: 25,
          focusTips: ['색상별로 주제를 구분하세요', '중심 개념에서 가지를 뻗어나가세요'],
          materials: ['컬러펜', '큰 종이', '마인드맵 앱'],
        },
        {
          id: 'visual-distributed-1-2',
          name: '이미지 카드 만들기',
          description: '핵심 개념을 이미지로 표현한 카드를 만들어 분산하여 복습합니다.',
          duration: 30,
          focusTips: ['단어보다 그림으로 표현하세요', '색상을 활용하세요'],
          materials: ['인덱스 카드', '색연필', '스티커'],
        },
      ],
      2: [
        {
          id: 'visual-distributed-2-1',
          name: '다이어그램 비교 학습',
          description: '같은 주제를 다른 형식의 다이어그램으로 만들어 비교합니다.',
          duration: 35,
          focusTips: ['플로우차트, 벤다이어그램 등 다양한 형식 시도', '간격을 두고 다른 형식으로 재정리'],
          materials: ['도형 템플릿', '다이어그램 소프트웨어'],
        },
      ],
      3: [
        {
          id: 'visual-distributed-3-1',
          name: '시각적 타임라인 구축',
          description: '학습 내용의 발전 과정이나 순서를 타임라인으로 시각화합니다.',
          duration: 40,
          focusTips: ['주요 사건/개념을 이미지로 표현', '색상 코딩으로 카테고리 구분'],
          materials: ['긴 종이', '타임라인 앱', '아이콘 스티커'],
        },
      ],
      4: [
        {
          id: 'visual-distributed-4-1',
          name: '인포그래픽 제작',
          description: '복잡한 정보를 인포그래픽으로 정리하여 장기 기억을 강화합니다.',
          duration: 50,
          focusTips: ['데이터 시각화 활용', '핵심 메시지 강조'],
          materials: ['Canva', 'Piktochart', '디자인 도구'],
        },
      ],
      5: [
        {
          id: 'visual-distributed-5-1',
          name: '시각적 지식 체계 구축',
          description: '학습한 모든 내용을 통합한 대형 시각적 지식 맵을 구축합니다.',
          duration: 60,
          focusTips: ['개념 간 연결 관계 시각화', '색상 테마로 도메인 구분'],
          materials: ['대형 보드', '디지털 화이트보드', 'Miro/Mural'],
        },
      ],
    },
    retrieval: {
      1: [
        {
          id: 'visual-retrieval-1-1',
          name: '그림 빈칸 채우기',
          description: '다이어그램이나 그림의 일부를 가리고 기억해서 채웁니다.',
          duration: 20,
          focusTips: ['점점 더 많은 부분을 가리세요', '틀려도 다시 시도하세요'],
          materials: ['학습 자료 복사본', '포스트잇'],
        },
      ],
      2: [
        {
          id: 'visual-retrieval-2-1',
          name: '시각적 퀴즈 자기 출제',
          description: '이미지나 다이어그램을 보고 관련 질문을 스스로 만들어 풉니다.',
          duration: 30,
          focusTips: ['이미지에서 핵심 정보 추출', '그림만 보고 설명 연습'],
          materials: ['학습 다이어그램', '노트'],
        },
      ],
      3: [
        {
          id: 'visual-retrieval-3-1',
          name: '스케치노트 재현',
          description: '학습 내용을 스케치노트로 정리한 후 보지 않고 다시 그립니다.',
          duration: 35,
          focusTips: ['구조와 배치도 기억하세요', '핵심 아이콘 활용'],
          materials: ['스케치북', '마커'],
        },
      ],
      4: [
        {
          id: 'visual-retrieval-4-1',
          name: '시각적 설명 녹화',
          description: '화이트보드에 그리면서 설명하는 영상을 녹화합니다.',
          duration: 45,
          focusTips: ['자료 없이 그리면서 설명', '녹화 후 검토'],
          materials: ['화이트보드', '녹화 장비'],
        },
      ],
      5: [
        {
          id: 'visual-retrieval-5-1',
          name: '전체 개념도 암기 재현',
          description: '복잡한 전체 시스템을 암기하여 완벽하게 재현합니다.',
          duration: 55,
          focusTips: ['단계별로 재현 범위 확대', '세부 연결 관계 포함'],
          materials: ['대형 보드', '타이머'],
        },
      ],
    },
    elaboration: {
      1: [
        {
          id: 'visual-elaboration-1-1',
          name: '개념 일러스트레이션',
          description: '추상적 개념을 구체적 그림이나 비유로 시각화합니다.',
          duration: 25,
          focusTips: ['일상 사물과 연결', '색상으로 의미 부여'],
          materials: ['스케치북', '색연필'],
        },
      ],
      2: [
        {
          id: 'visual-elaboration-2-1',
          name: '비교 차트 확장',
          description: '두 개념의 비교를 시각적 차트로 만들고 세부 사항을 추가합니다.',
          duration: 30,
          focusTips: ['유사점/차이점 색상 구분', '점점 세부적으로 확장'],
          materials: ['비교표 템플릿', '형광펜'],
        },
      ],
      3: [
        {
          id: 'visual-elaboration-3-1',
          name: '개념 연결 웹 만들기',
          description: '여러 개념 간의 연결 관계를 웹 형태로 시각화합니다.',
          duration: 40,
          focusTips: ['연결선에 관계 유형 표시', '색상으로 그룹화'],
          materials: ['컨셉맵 도구', '화이트보드'],
        },
      ],
      4: [
        {
          id: 'visual-elaboration-4-1',
          name: '시각적 스토리텔링',
          description: '학습 내용을 만화나 스토리보드 형식으로 재구성합니다.',
          duration: 50,
          focusTips: ['캐릭터에 개념 부여', '갈등과 해결 구조 활용'],
          materials: ['스토리보드 템플릿', '그래픽 도구'],
        },
      ],
      5: [
        {
          id: 'visual-elaboration-5-1',
          name: '통합 개념 시각화 프로젝트',
          description: '여러 분야의 개념을 통합한 대형 시각화 작품을 제작합니다.',
          duration: 60,
          focusTips: ['다양한 시각화 기법 융합', '새로운 인사이트 도출'],
          materials: ['디지털 디자인 도구', '프레젠테이션 소프트웨어'],
        },
      ],
    },
    interleaved: {
      1: [
        {
          id: 'visual-interleaved-1-1',
          name: '색상별 주제 교차',
          description: '다른 색상으로 표시된 주제들을 번갈아 학습합니다.',
          duration: 30,
          focusTips: ['각 주제별 고유 색상 지정', '색상 순서 랜덤화'],
          materials: ['색상 인덱스', '컬러펜'],
        },
      ],
      2: [
        {
          id: 'visual-interleaved-2-1',
          name: '다이어그램 유형 교차',
          description: '같은 정보를 다른 유형의 다이어그램으로 번갈아 표현합니다.',
          duration: 35,
          focusTips: ['순서도→벤다이어그램→마인드맵 순환', '각 형식의 장점 활용'],
          materials: ['다이어그램 템플릿 세트'],
        },
      ],
      3: [
        {
          id: 'visual-interleaved-3-1',
          name: '시각적 비교 교차학습',
          description: '다른 과목의 시각 자료를 교차하며 유사점을 찾습니다.',
          duration: 40,
          focusTips: ['패턴 인식에 집중', '연결점 시각화'],
          materials: ['여러 과목 다이어그램'],
        },
      ],
      4: [
        {
          id: 'visual-interleaved-4-1',
          name: '멀티모달 시각화 교차',
          description: '정적 이미지, 동영상, 인터랙티브 시각화를 교차 사용합니다.',
          duration: 50,
          focusTips: ['각 매체의 특성 활용', '주의력 유지'],
          materials: ['디지털 학습 도구', '시뮬레이션'],
        },
      ],
      5: [
        {
          id: 'visual-interleaved-5-1',
          name: '크로스-도메인 시각 통합',
          description: '전혀 다른 분야의 시각적 모델을 비교하며 통찰을 얻습니다.',
          duration: 60,
          focusTips: ['메타적 패턴 인식', '새로운 시각화 창조'],
          materials: ['다양한 분야 시각 자료'],
        },
      ],
    },
    concrete: {
      1: [
        {
          id: 'visual-concrete-1-1',
          name: '실생활 이미지 연결',
          description: '추상적 개념을 일상생활의 사진이나 이미지와 연결합니다.',
          duration: 25,
          focusTips: ['친숙한 이미지 선택', '명확한 연결고리 만들기'],
          materials: ['이미지 검색', '사진 콜라주'],
        },
      ],
      2: [
        {
          id: 'visual-concrete-2-1',
          name: '사례 그림일기',
          description: '실제 적용 사례를 그림일기 형식으로 기록합니다.',
          duration: 30,
          focusTips: ['구체적 상황 묘사', '감정과 결과 표현'],
          materials: ['일기장', '색연필'],
        },
      ],
      3: [
        {
          id: 'visual-concrete-3-1',
          name: '프로세스 시각화',
          description: '실제 프로세스를 단계별 그림으로 시각화합니다.',
          duration: 40,
          focusTips: ['각 단계의 실제 예시 포함', '체크포인트 표시'],
          materials: ['플로우차트 도구'],
        },
      ],
      4: [
        {
          id: 'visual-concrete-4-1',
          name: '케이스스터디 인포그래픽',
          description: '실제 사례를 분석한 인포그래픽을 제작합니다.',
          duration: 50,
          focusTips: ['데이터와 스토리 결합', '시각적 임팩트'],
          materials: ['인포그래픽 도구', '실제 데이터'],
        },
      ],
      5: [
        {
          id: 'visual-concrete-5-1',
          name: '실제 적용 포트폴리오',
          description: '모든 학습을 실제 적용한 시각적 포트폴리오를 구축합니다.',
          duration: 60,
          focusTips: ['다양한 형식 활용', '성장 과정 문서화'],
          materials: ['포트폴리오 플랫폼'],
        },
      ],
    },
  },
  auditory: {
    distributed: {
      1: [
        {
          id: 'auditory-distributed-1-1',
          name: '음성 녹음 복습',
          description: '학습 내용을 음성으로 녹음하고 다음 날 들으며 복습합니다.',
          duration: 25,
          focusTips: ['명확하게 발음하세요', '중요 포인트는 강조해서 녹음'],
          materials: ['녹음기 앱', '이어폰'],
        },
        {
          id: 'auditory-distributed-1-2',
          name: '핵심 개념 챈트',
          description: '핵심 개념을 리듬이나 멜로디에 맞춰 반복합니다.',
          duration: 20,
          focusTips: ['쉬운 멜로디 선택', '반복 횟수 늘리기'],
          materials: ['메트로놈 앱'],
        },
      ],
      2: [
        {
          id: 'auditory-distributed-2-1',
          name: '팟캐스트 스타일 학습',
          description: '학습 내용을 팟캐스트처럼 설명하며 녹음합니다.',
          duration: 35,
          focusTips: ['대화체로 설명', '질문-답변 형식 활용'],
          materials: ['녹음 장비', '대본'],
        },
      ],
      3: [
        {
          id: 'auditory-distributed-3-1',
          name: '음성 퀴즈 시스템',
          description: '질문을 녹음하고 간격을 두어 답변을 녹음합니다.',
          duration: 40,
          focusTips: ['질문 후 5초 대기', '정답 확인 후 설명 추가'],
          materials: ['녹음 앱', '질문 목록'],
        },
      ],
      4: [
        {
          id: 'auditory-distributed-4-1',
          name: '강의 형식 녹음',
          description: '마치 선생님처럼 전체 단원을 강의 형식으로 녹음합니다.',
          duration: 50,
          focusTips: ['구조화된 강의 계획', '예시와 비유 활용'],
          materials: ['마이크', '강의 노트'],
        },
      ],
      5: [
        {
          id: 'auditory-distributed-5-1',
          name: '오디오 코스 제작',
          description: '전체 학습 내용을 시리즈 오디오 코스로 제작합니다.',
          duration: 60,
          focusTips: ['에피소드별 구조화', '복습 세션 포함'],
          materials: ['팟캐스트 편집 도구'],
        },
      ],
    },
    retrieval: {
      1: [
        {
          id: 'auditory-retrieval-1-1',
          name: '소리내어 암송',
          description: '핵심 내용을 보지 않고 소리내어 암송합니다.',
          duration: 20,
          focusTips: ['자연스럽게 말하듯이', '막히는 부분 체크'],
          materials: ['타이머', '체크리스트'],
        },
      ],
      2: [
        {
          id: 'auditory-retrieval-2-1',
          name: '구술 시험 연습',
          description: '구술 시험을 치르듯이 질문에 말로 답합니다.',
          duration: 30,
          focusTips: ['시간 제한 두기', '완전한 문장으로 답변'],
          materials: ['질문 카드', '녹음기'],
        },
      ],
      3: [
        {
          id: 'auditory-retrieval-3-1',
          name: '설명하기 녹음',
          description: '친구에게 설명하듯이 개념을 녹음하고 확인합니다.',
          duration: 35,
          focusTips: ['청자를 상상하며 설명', '질문 예상하며 준비'],
          materials: ['녹음기', '개념 목록'],
        },
      ],
      4: [
        {
          id: 'auditory-retrieval-4-1',
          name: '즉흥 강의',
          description: '주제를 받고 준비 없이 바로 설명합니다.',
          duration: 45,
          focusTips: ['구조를 먼저 말하기', '예시 즉석 생성'],
          materials: ['주제 카드', '타이머'],
        },
      ],
      5: [
        {
          id: 'auditory-retrieval-5-1',
          name: '질의응답 시뮬레이션',
          description: '예상치 못한 질문에 즉시 답변하는 연습을 합니다.',
          duration: 55,
          focusTips: ['다양한 관점 고려', '깊이 있는 답변'],
          materials: ['무작위 질문 생성기'],
        },
      ],
    },
    elaboration: {
      1: [
        {
          id: 'auditory-elaboration-1-1',
          name: '비유로 설명하기',
          description: '개념을 일상적 비유로 말로 설명합니다.',
          duration: 25,
          focusTips: ['친숙한 상황 활용', '여러 비유 시도'],
          materials: ['녹음기', '비유 아이디어 목록'],
        },
      ],
      2: [
        {
          id: 'auditory-elaboration-2-1',
          name: '토론 시뮬레이션',
          description: '찬반 양쪽 입장을 혼자 말로 토론합니다.',
          duration: 30,
          focusTips: ['각 입장 충분히 전개', '논거 구체화'],
          materials: ['토론 주제', '녹음기'],
        },
      ],
      3: [
        {
          id: 'auditory-elaboration-3-1',
          name: '인터뷰 형식 학습',
          description: '전문가 인터뷰 형식으로 질문하고 답변합니다.',
          duration: 40,
          focusTips: ['깊이 있는 후속 질문', '다양한 관점 탐구'],
          materials: ['인터뷰 질문 세트'],
        },
      ],
      4: [
        {
          id: 'auditory-elaboration-4-1',
          name: '스토리텔링 확장',
          description: '개념을 이야기로 만들어 상세하게 전달합니다.',
          duration: 50,
          focusTips: ['캐릭터와 상황 구체화', '갈등과 해결 포함'],
          materials: ['스토리 구조 템플릿'],
        },
      ],
      5: [
        {
          id: 'auditory-elaboration-5-1',
          name: '학제간 연결 토론',
          description: '다른 분야와의 연결점을 찾아 토론합니다.',
          duration: 60,
          focusTips: ['예상치 못한 연결 탐구', '창의적 통합'],
          materials: ['다학제 주제 목록'],
        },
      ],
    },
    interleaved: {
      1: [
        {
          id: 'auditory-interleaved-1-1',
          name: '주제 셔플 암송',
          description: '다른 주제들을 무작위 순서로 번갈아 암송합니다.',
          duration: 30,
          focusTips: ['전환 시 잠시 멈춤', '각 주제 완결성 유지'],
          materials: ['주제 카드', '타이머'],
        },
      ],
      2: [
        {
          id: 'auditory-interleaved-2-1',
          name: '교차 설명 연습',
          description: '관련된 다른 개념들을 번갈아 설명합니다.',
          duration: 35,
          focusTips: ['연결점 언급하기', '대조점 강조'],
          materials: ['개념 쌍 목록'],
        },
      ],
      3: [
        {
          id: 'auditory-interleaved-3-1',
          name: '다중 형식 청각 학습',
          description: '설명, 토론, 암송을 번갈아 수행합니다.',
          duration: 40,
          focusTips: ['형식별 타이머 설정', '자연스러운 전환'],
          materials: ['활동 스케줄'],
        },
      ],
      4: [
        {
          id: 'auditory-interleaved-4-1',
          name: '과목간 음성 전환',
          description: '다른 과목 내용을 음성으로 교차 학습합니다.',
          duration: 50,
          focusTips: ['공통 개념 발견', '메타인지 활용'],
          materials: ['다과목 녹음 자료'],
        },
      ],
      5: [
        {
          id: 'auditory-interleaved-5-1',
          name: '복합 청각 통합',
          description: '다양한 청각 형식과 주제를 통합적으로 활용합니다.',
          duration: 60,
          focusTips: ['패턴 인식', '깊은 연결 형성'],
          materials: ['통합 오디오 라이브러리'],
        },
      ],
    },
    concrete: {
      1: [
        {
          id: 'auditory-concrete-1-1',
          name: '실생활 사례 설명',
          description: '개념이 적용되는 실제 사례를 말로 설명합니다.',
          duration: 25,
          focusTips: ['구체적 상황 묘사', '개인 경험 연결'],
          materials: ['사례 목록', '녹음기'],
        },
      ],
      2: [
        {
          id: 'auditory-concrete-2-1',
          name: '뉴스 형식 사례',
          description: '실제 적용을 뉴스 리포트처럼 전달합니다.',
          duration: 30,
          focusTips: ['객관적 톤 유지', '구체적 데이터 포함'],
          materials: ['뉴스 스크립트 템플릿'],
        },
      ],
      3: [
        {
          id: 'auditory-concrete-3-1',
          name: '경험담 공유',
          description: '개념과 관련된 경험을 스토리로 공유합니다.',
          duration: 40,
          focusTips: ['감정과 배움 포함', '청자 공감 유도'],
          materials: ['경험 정리 노트'],
        },
      ],
      4: [
        {
          id: 'auditory-concrete-4-1',
          name: '전문가 인터뷰 시뮬레이션',
          description: '해당 분야 전문가처럼 실제 적용 사례를 설명합니다.',
          duration: 50,
          focusTips: ['전문 용어 적절히 사용', '실전 팁 포함'],
          materials: ['전문가 프로필 설정'],
        },
      ],
      5: [
        {
          id: 'auditory-concrete-5-1',
          name: '다큐멘터리 나레이션',
          description: '실제 적용의 전 과정을 다큐 형식으로 설명합니다.',
          duration: 60,
          focusTips: ['시간 순서 구성', '깊이 있는 분석'],
          materials: ['다큐 구성 계획'],
        },
      ],
    },
  },
  reading: {
    distributed: {
      1: [
        {
          id: 'reading-distributed-1-1',
          name: '요약 노트 분산 복습',
          description: '핵심 내용을 요약 정리하고 간격을 두고 재독합니다.',
          duration: 25,
          focusTips: ['핵심 문장 밑줄', '여백에 질문 작성'],
          materials: ['노트북', '형광펜'],
        },
        {
          id: 'reading-distributed-1-2',
          name: '플래시카드 텍스트',
          description: '질문-답변 형식의 텍스트 카드를 만들어 복습합니다.',
          duration: 30,
          focusTips: ['한 카드에 하나의 개념', '간결한 문장 사용'],
          materials: ['플래시카드 앱', 'Anki'],
        },
      ],
      2: [
        {
          id: 'reading-distributed-2-1',
          name: '코넬 노트 시스템',
          description: '코넬 노트 방식으로 정리하고 분산 복습합니다.',
          duration: 35,
          focusTips: ['질문란 활용', '요약란 정기 업데이트'],
          materials: ['코넬 노트 템플릿'],
        },
      ],
      3: [
        {
          id: 'reading-distributed-3-1',
          name: '주간 학습일지',
          description: '매주 학습 내용을 글로 정리하며 이전 주 내용을 복습합니다.',
          duration: 40,
          focusTips: ['성찰적 글쓰기', '연결점 찾기'],
          materials: ['학습 일지 템플릿'],
        },
      ],
      4: [
        {
          id: 'reading-distributed-4-1',
          name: '누적 복습 문서',
          description: '학습 내용을 누적하는 종합 문서를 만들고 정기 갱신합니다.',
          duration: 50,
          focusTips: ['카테고리별 정리', '버전 관리'],
          materials: ['문서 편집기', 'Notion'],
        },
      ],
      5: [
        {
          id: 'reading-distributed-5-1',
          name: '지식 위키 구축',
          description: '개인 지식 위키를 구축하고 지속적으로 업데이트합니다.',
          duration: 60,
          focusTips: ['링크로 개념 연결', '정기 리뷰 일정'],
          materials: ['위키 플랫폼', 'Obsidian'],
        },
      ],
    },
    retrieval: {
      1: [
        {
          id: 'reading-retrieval-1-1',
          name: '빈칸 채우기 연습',
          description: '핵심 단어를 빈칸으로 만들어 채우는 연습을 합니다.',
          duration: 20,
          focusTips: ['핵심 용어 선별', '문맥으로 추론'],
          materials: ['빈칸 문제지'],
        },
      ],
      2: [
        {
          id: 'reading-retrieval-2-1',
          name: '자기 문제 출제',
          description: '학습 내용으로 시험 문제를 만들고 풉니다.',
          duration: 30,
          focusTips: ['다양한 문제 유형', '난이도 조절'],
          materials: ['문제 출제 템플릿'],
        },
      ],
      3: [
        {
          id: 'reading-retrieval-3-1',
          name: '에세이 형식 답변',
          description: '질문에 에세이 형식으로 답변하고 자료와 비교합니다.',
          duration: 40,
          focusTips: ['서론-본론-결론 구조', '자료 없이 먼저 작성'],
          materials: ['에세이 템플릿', '채점 기준'],
        },
      ],
      4: [
        {
          id: 'reading-retrieval-4-1',
          name: '개요 없이 정리',
          description: '전체 단원을 개요 없이 처음부터 정리해봅니다.',
          duration: 50,
          focusTips: ['구조화 능력 테스트', '빠진 부분 확인'],
          materials: ['빈 문서'],
        },
      ],
      5: [
        {
          id: 'reading-retrieval-5-1',
          name: '종합 시험 시뮬레이션',
          description: '실제 시험처럼 시간 제한 하에 작성합니다.',
          duration: 60,
          focusTips: ['시간 관리', '완성도 체크'],
          materials: ['모의시험지', '타이머'],
        },
      ],
    },
    elaboration: {
      1: [
        {
          id: 'reading-elaboration-1-1',
          name: '자신만의 예시 작성',
          description: '개념에 대해 자신만의 예시를 글로 작성합니다.',
          duration: 25,
          focusTips: ['구체적 상황 설정', '개념 적용 명시'],
          materials: ['노트', '예시 템플릿'],
        },
      ],
      2: [
        {
          id: 'reading-elaboration-2-1',
          name: '비교 분석 글쓰기',
          description: '두 개념의 비교 분석을 글로 작성합니다.',
          duration: 35,
          focusTips: ['구조화된 비교', '인사이트 도출'],
          materials: ['비교 글쓰기 템플릿'],
        },
      ],
      3: [
        {
          id: 'reading-elaboration-3-1',
          name: '개념 확장 에세이',
          description: '학습 개념을 다른 맥락으로 확장하는 글을 씁니다.',
          duration: 45,
          focusTips: ['창의적 적용', '논리적 연결'],
          materials: ['에세이 가이드'],
        },
      ],
      4: [
        {
          id: 'reading-elaboration-4-1',
          name: '비판적 리뷰 작성',
          description: '학습 자료에 대한 비판적 리뷰를 작성합니다.',
          duration: 50,
          focusTips: ['장단점 분석', '대안 제시'],
          materials: ['리뷰 템플릿'],
        },
      ],
      5: [
        {
          id: 'reading-elaboration-5-1',
          name: '학술 형식 글쓰기',
          description: '학술 논문 형식으로 주제를 심층 분석합니다.',
          duration: 60,
          focusTips: ['인용 체계 사용', '논증 구조화'],
          materials: ['학술 글쓰기 가이드'],
        },
      ],
    },
    interleaved: {
      1: [
        {
          id: 'reading-interleaved-1-1',
          name: '주제 번갈아 읽기',
          description: '다른 주제의 텍스트를 번갈아 읽으며 학습합니다.',
          duration: 30,
          focusTips: ['각 주제 10분씩', '전환 시 간단 요약'],
          materials: ['다양한 주제 텍스트'],
        },
      ],
      2: [
        {
          id: 'reading-interleaved-2-1',
          name: '형식 교차 학습',
          description: '교과서, 논문, 기사 등 다른 형식을 번갈아 읽습니다.',
          duration: 35,
          focusTips: ['형식별 특성 비교', '핵심 추출'],
          materials: ['다양한 형식 자료'],
        },
      ],
      3: [
        {
          id: 'reading-interleaved-3-1',
          name: '연결점 노트 작성',
          description: '교차 학습하며 발견한 연결점을 기록합니다.',
          duration: 40,
          focusTips: ['의외의 연결 찾기', '패턴 인식'],
          materials: ['연결점 노트'],
        },
      ],
      4: [
        {
          id: 'reading-interleaved-4-1',
          name: '과목간 통합 정리',
          description: '다른 과목의 관련 내용을 통합하여 정리합니다.',
          duration: 50,
          focusTips: ['공통 원리 추출', '융합적 이해'],
          materials: ['통합 노트'],
        },
      ],
      5: [
        {
          id: 'reading-interleaved-5-1',
          name: '학제간 연구 프로젝트',
          description: '여러 분야를 넘나드는 연구 글을 작성합니다.',
          duration: 60,
          focusTips: ['다양한 관점 통합', '새로운 인사이트'],
          materials: ['연구 계획서'],
        },
      ],
    },
    concrete: {
      1: [
        {
          id: 'reading-concrete-1-1',
          name: '사례 연구 읽기',
          description: '실제 적용 사례를 읽고 핵심을 정리합니다.',
          duration: 25,
          focusTips: ['실제 상황 집중', '적용 포인트 추출'],
          materials: ['사례 연구 자료'],
        },
      ],
      2: [
        {
          id: 'reading-concrete-2-1',
          name: '뉴스 기사 분석',
          description: '관련 뉴스 기사를 읽고 개념과 연결합니다.',
          duration: 30,
          focusTips: ['현실 적용 확인', '비판적 읽기'],
          materials: ['뉴스 아카이브'],
        },
      ],
      3: [
        {
          id: 'reading-concrete-3-1',
          name: '실습 가이드 작성',
          description: '개념을 실제로 적용하는 단계별 가이드를 작성합니다.',
          duration: 40,
          focusTips: ['구체적 행동 지침', '예상 결과 포함'],
          materials: ['가이드 템플릿'],
        },
      ],
      4: [
        {
          id: 'reading-concrete-4-1',
          name: '케이스스터디 분석 보고서',
          description: '실제 사례를 심층 분석한 보고서를 작성합니다.',
          duration: 50,
          focusTips: ['다각도 분석', '교훈 도출'],
          materials: ['보고서 템플릿'],
        },
      ],
      5: [
        {
          id: 'reading-concrete-5-1',
          name: '적용 매뉴얼 제작',
          description: '학습 내용의 종합적 적용 매뉴얼을 제작합니다.',
          duration: 60,
          focusTips: ['실용성 중심', '피드백 반영'],
          materials: ['매뉴얼 템플릿'],
        },
      ],
    },
  },
  kinesthetic: {
    distributed: {
      1: [
        {
          id: 'kinesthetic-distributed-1-1',
          name: '걸으며 복습',
          description: '산책하면서 학습 내용을 떠올리며 복습합니다.',
          duration: 25,
          focusTips: ['익숙한 경로 선택', '랜드마크와 연결'],
          materials: ['편한 신발', '이어폰'],
        },
        {
          id: 'kinesthetic-distributed-1-2',
          name: '손으로 쓰며 반복',
          description: '핵심 내용을 손으로 여러 번 쓰며 암기합니다.',
          duration: 30,
          focusTips: ['천천히 정성껏', '색펜 활용'],
          materials: ['노트', '다양한 펜'],
        },
      ],
      2: [
        {
          id: 'kinesthetic-distributed-2-1',
          name: '장소 기반 복습',
          description: '다른 장소에서 같은 내용을 복습하며 기억을 강화합니다.',
          duration: 35,
          focusTips: ['장소별 특징과 연결', '3개 이상 장소 활용'],
          materials: ['휴대용 학습 자료'],
        },
      ],
      3: [
        {
          id: 'kinesthetic-distributed-3-1',
          name: '활동 기반 복습',
          description: '다른 활동(스트레칭, 요가 등)과 복습을 결합합니다.',
          duration: 40,
          focusTips: ['동작에 개념 연결', '규칙적 실행'],
          materials: ['운동 매트', '활동 계획'],
        },
      ],
      4: [
        {
          id: 'kinesthetic-distributed-4-1',
          name: '제스처 기억법',
          description: '각 개념에 고유한 제스처를 만들어 분산 복습합니다.',
          duration: 50,
          focusTips: ['의미있는 동작 설계', '시퀀스 만들기'],
          materials: ['제스처 목록'],
        },
      ],
      5: [
        {
          id: 'kinesthetic-distributed-5-1',
          name: '체화된 학습 루틴',
          description: '일상 동작에 학습을 통합한 루틴을 구축합니다.',
          duration: 60,
          focusTips: ['습관화', '다중 감각 활용'],
          materials: ['루틴 계획표'],
        },
      ],
    },
    retrieval: {
      1: [
        {
          id: 'kinesthetic-retrieval-1-1',
          name: '손으로 써서 암기',
          description: '보지 않고 핵심 내용을 손으로 씁니다.',
          duration: 20,
          focusTips: ['빈 종이에 시작', '막히면 잠시 생각'],
          materials: ['빈 노트', '펜'],
        },
      ],
      2: [
        {
          id: 'kinesthetic-retrieval-2-1',
          name: '역할극 시뮬레이션',
          description: '개념과 관련된 상황을 몸으로 연기합니다.',
          duration: 30,
          focusTips: ['상황 설정 구체화', '감정 이입'],
          materials: ['시나리오 카드'],
        },
      ],
      3: [
        {
          id: 'kinesthetic-retrieval-3-1',
          name: '모형 만들기',
          description: '개념을 물리적 모형으로 만들어 설명합니다.',
          duration: 40,
          focusTips: ['재료 창의적 활용', '과정 설명하며 제작'],
          materials: ['공예 재료', '점토'],
        },
      ],
      4: [
        {
          id: 'kinesthetic-retrieval-4-1',
          name: '프레젠테이션 실연',
          description: '걸어다니며 프레젠테이션하듯 설명합니다.',
          duration: 45,
          focusTips: ['공간 활용', '시청각 자료 상상'],
          materials: ['발표 공간'],
        },
      ],
      5: [
        {
          id: 'kinesthetic-retrieval-5-1',
          name: '티칭 시뮬레이션',
          description: '실제 교실처럼 화이트보드 앞에서 강의합니다.',
          duration: 55,
          focusTips: ['질문 상상하며 대응', '전체 흐름 완성'],
          materials: ['화이트보드', '마커'],
        },
      ],
    },
    elaboration: {
      1: [
        {
          id: 'kinesthetic-elaboration-1-1',
          name: '실물 비유 찾기',
          description: '개념을 설명할 수 있는 실물을 찾아 연결합니다.',
          duration: 25,
          focusTips: ['주변 물건 활용', '유사점 구체화'],
          materials: ['다양한 물건'],
        },
      ],
      2: [
        {
          id: 'kinesthetic-elaboration-2-1',
          name: '체험 활동 설계',
          description: '개념을 체험할 수 있는 활동을 설계하고 수행합니다.',
          duration: 35,
          focusTips: ['오감 활용', '안전 고려'],
          materials: ['활동 재료'],
        },
      ],
      3: [
        {
          id: 'kinesthetic-elaboration-3-1',
          name: '프로젝트 기반 학습',
          description: '손으로 만드는 프로젝트를 통해 개념을 확장합니다.',
          duration: 45,
          focusTips: ['계획-실행-성찰', '문제 해결 경험'],
          materials: ['프로젝트 재료'],
        },
      ],
      4: [
        {
          id: 'kinesthetic-elaboration-4-1',
          name: '실험 설계 및 수행',
          description: '가설을 세우고 직접 실험하여 검증합니다.',
          duration: 50,
          focusTips: ['과학적 방법 적용', '변인 통제'],
          materials: ['실험 도구'],
        },
      ],
      5: [
        {
          id: 'kinesthetic-elaboration-5-1',
          name: '창작 작품 제작',
          description: '학습 내용을 담은 창작물을 제작합니다.',
          duration: 60,
          focusTips: ['창의성 발휘', '과정 문서화'],
          materials: ['다양한 제작 도구'],
        },
      ],
    },
    interleaved: {
      1: [
        {
          id: 'kinesthetic-interleaved-1-1',
          name: '활동 유형 교차',
          description: '쓰기, 만들기, 움직이기를 번갈아 수행합니다.',
          duration: 30,
          focusTips: ['활동간 10분씩', '다양성 유지'],
          materials: ['다양한 활동 재료'],
        },
      ],
      2: [
        {
          id: 'kinesthetic-interleaved-2-1',
          name: '장소 이동 학습',
          description: '주제마다 다른 장소로 이동하며 학습합니다.',
          duration: 40,
          focusTips: ['장소-주제 연결', '이동 시간 활용'],
          materials: ['휴대용 학습 도구'],
        },
      ],
      3: [
        {
          id: 'kinesthetic-interleaved-3-1',
          name: '다중 프로젝트 병행',
          description: '다른 주제의 프로젝트를 번갈아 진행합니다.',
          duration: 45,
          focusTips: ['진행 상황 기록', '전환 시 복습'],
          materials: ['프로젝트 재료 세트'],
        },
      ],
      4: [
        {
          id: 'kinesthetic-interleaved-4-1',
          name: '감각 모달리티 교차',
          description: '촉각, 운동감각 활동을 다른 감각과 교차합니다.',
          duration: 50,
          focusTips: ['감각 다양화', '통합 경험'],
          materials: ['다감각 자료'],
        },
      ],
      5: [
        {
          id: 'kinesthetic-interleaved-5-1',
          name: '복합 체험 통합',
          description: '여러 체험을 통합한 종합 활동을 수행합니다.',
          duration: 60,
          focusTips: ['시너지 효과', '깊은 이해'],
          materials: ['종합 활동 계획'],
        },
      ],
    },
    concrete: {
      1: [
        {
          id: 'kinesthetic-concrete-1-1',
          name: '실물 조작 학습',
          description: '실제 물건을 조작하며 개념을 익힙니다.',
          duration: 25,
          focusTips: ['손끝 감각 활용', '반복 조작'],
          materials: ['학습 실물 교구'],
        },
      ],
      2: [
        {
          id: 'kinesthetic-concrete-2-1',
          name: '현장 답사 학습',
          description: '관련 장소를 방문하여 직접 경험합니다.',
          duration: 35,
          focusTips: ['오감으로 경험', '기록 남기기'],
          materials: ['카메라', '노트'],
        },
      ],
      3: [
        {
          id: 'kinesthetic-concrete-3-1',
          name: '실습 워크숍',
          description: '실제로 해보는 실습 활동을 수행합니다.',
          duration: 45,
          focusTips: ['단계별 실습', '피드백 반영'],
          materials: ['실습 재료'],
        },
      ],
      4: [
        {
          id: 'kinesthetic-concrete-4-1',
          name: '시뮬레이션 체험',
          description: '실제 상황을 모방한 시뮬레이션을 체험합니다.',
          duration: 50,
          focusTips: ['몰입 경험', '다양한 시나리오'],
          materials: ['시뮬레이션 도구'],
        },
      ],
      5: [
        {
          id: 'kinesthetic-concrete-5-1',
          name: '실제 프로젝트 수행',
          description: '학습 내용을 실제 프로젝트에 적용합니다.',
          duration: 60,
          focusTips: ['실무 경험', '결과물 완성'],
          materials: ['프로젝트 자원'],
        },
      ],
    },
  },
};

export function getStudyMethods(
  learningStyle: LearningStyleType,
  strategy: StrategyType,
  level: StrategyLevel
): StudyMethod[] {
  return STUDY_METHODS[learningStyle]?.[strategy]?.[level] ?? [];
}

export function getLevelName(level: StrategyLevel): string {
  return STRATEGY_LEVELS.find(l => l.level === level)?.name ?? '입문';
}

export function getRequiredPointsForLevel(level: StrategyLevel): number {
  return STRATEGY_LEVELS.find(l => l.level === level)?.requiredPoints ?? 0;
}

export function getNextLevelRequiredPoints(currentLevel: StrategyLevel): number {
  if (currentLevel >= 5) return Infinity;
  return STRATEGY_LEVELS.find(l => l.level === currentLevel + 1)?.requiredPoints ?? Infinity;
}

export function calculatePointsFromFocus(focusLevel: number): number {
  if (focusLevel >= 4) return 20;
  if (focusLevel >= 3) return 10;
  if (focusLevel >= 2) return 5;
  return 2;
}

export function shouldLevelUp(currentPoints: number, currentLevel: StrategyLevel): boolean {
  if (currentLevel >= 5) return false;
  const nextLevelPoints = getNextLevelRequiredPoints(currentLevel);
  return currentPoints >= nextLevelPoints;
}

export function determinePrimaryLearningStyle(
  visualScore: number,
  auditoryScore: number,
  readingScore: number,
  kinestheticScore: number
): LearningStyleType {
  const scores = [
    { style: 'visual' as LearningStyleType, score: visualScore },
    { style: 'auditory' as LearningStyleType, score: auditoryScore },
    { style: 'reading' as LearningStyleType, score: readingScore },
    { style: 'kinesthetic' as LearningStyleType, score: kinestheticScore },
  ];
  
  scores.sort((a, b) => b.score - a.score);
  return scores[0].style;
}
