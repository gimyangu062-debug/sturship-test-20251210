// 학습 전략 훈련 동영상 링크 및 자료

export const learningStrategyVideos = {
  spaced: {
    title: "분산학습 (Spaced Repetition)",
    description: "시간 간격을 두고 반복 학습하기",
    searchKeywords: ["분산학습", "간격 반복", "에빙하우스 망각곡선", "spaced repetition"],
    resources: [
      {
        type: "concept",
        title: "분산학습의 과학적 원리",
        description: "망각 곡선 이론과 복습 타이밍: 1일 후 → 3일 후 → 1주 후 → 2주 후 → 1개월 후",
        url: "https://www.osmosis.org/learn/Spaced_repetition"
      },
      {
        type: "practice",
        title: "분산학습 실천 도구",
        description: "Anki, Quizlet, Brainscape 등 SRS 앱 활용법",
        url: "https://fluent-forever.com/learn-korean/"
      }
    ],
    youtubeSearch: "분산학습 방법 OR spaced repetition explained"
  },
  retrieval: {
    title: "인출연습 (Retrieval Practice)",
    description: "머릿속에서 기억을 꺼내는 연습하기",
    searchKeywords: ["인출연습", "능동적 회상", "백지 복습법", "retrieval practice"],
    resources: [
      {
        type: "concept",
        title: "인출연습의 학습 효과",
        description: "단순 반복보다 일주일 후 50% 이상 더 많은 내용 기억. 백지 복습법, 자문자답, 퀴즈 활용",
        url: "https://passlab.co.kr/3-brain-science-retrieval-practice/"
      },
      {
        type: "practice",
        title: "효과적인 인출연습 3단계",
        description: "1) 교재 덮기 2) 백지에 기억해서 쓰기 3) 틀린 부분 분석하기",
        url: "https://www.edpl.co.kr/news/articleView.html?idxno=15558"
      }
    ],
    youtubeSearch: "백지 복습법 OR retrieval practice technique"
  },
  elaboration: {
    title: "정교화 (Elaboration)",
    description: "새로운 내용을 기존 지식과 연결하기",
    searchKeywords: ["정교화 학습", "의미 연결", "예시 만들기", "elaborative learning"],
    resources: [
      {
        type: "concept",
        title: "정교화 전략의 핵심",
        description: "기존 지식과 연결, 구체적 예시 만들기, 실생활 적용, 유사 개념 비교하기",
        url: "https://brunch.co.kr/@sokoob111/4"
      },
      {
        type: "practice",
        title: "정교화 실천 방법",
        description: "'왜?'라고 질문하기, 나만의 예시 만들기, 다른 사람에게 설명하기",
        url: "https://kcenter.korean.go.kr/"
      }
    ],
    youtubeSearch: "정교화 학습 전략 OR elaborative interrogation"
  },
  interleaving: {
    title: "교차학습 (Interleaving)",
    description: "여러 주제를 섞어서 공부하기",
    searchKeywords: ["교차학습", "혼합학습", "interleaving practice"],
    resources: [
      {
        type: "concept",
        title: "교차학습의 효과",
        description: "한 가지 집중보다 여러 주제를 섞어 학습하면 실전 능력과 장기 기억 향상",
        url: "https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci"
      },
      {
        type: "practice",
        title: "교차학습 실천 가이드",
        description: "수학 문제 유형별로 섞기, 과목 15분씩 순환, 문법과 어휘 혼합 연습",
        url: "https://kcenter.korean.go.kr/"
      }
    ],
    youtubeSearch: "교차학습 방법 OR interleaving study technique"
  },
  concrete: {
    title: "구체적 예시 (Concrete Examples)",
    description: "추상적 개념을 구체적 예시로 이해하기",
    searchKeywords: ["구체적 예시", "실물 연결", "예시 기반 학습"],
    resources: [
      {
        type: "concept",
        title: "구체적 예시의 중요성",
        description: "추상적 개념을 실생활 예시, 그림, 영상 등으로 구체화하여 이해도 향상",
        url: "https://kcenter.korean.go.kr/"
      },
      {
        type: "practice",
        title: "예시 만들기 연습",
        description: "개념을 자신의 경험과 연결, 실생활에서 찾기, 시각 자료 활용",
        url: "https://www.kci.go.kr/"
      }
    ],
    youtubeSearch: "구체적 예시 학습법 OR concrete examples learning"
  }
} as const;

// 학습 스타일별 동영상 링크 및 자료
export const learningStyleVideos = {
  visual: {
    title: "시각형 학습자 (Visual Learner)",
    description: "그림, 도표, 영상을 활용한 학습",
    searchKeywords: ["시각형 학습", "마인드맵", "비주얼 노트", "visual learning"],
    resources: [
      {
        type: "strategy",
        title: "시각적 학습 도구 활용법",
        description: "마인드맵, 다이어그램, 컬러 코딩, 인포그래픽 만들기",
        url: "https://www.amtikorea.com/바크vark-학습스타일-개요/"
      },
      {
        type: "practice",
        title: "효과적인 노트 필기",
        description: "색깔별 분류, 기호 활용, 스케치 노트, 시각적 요약",
        url: "https://vark-learn.com/the-vark-questionnaire/"
      }
    ],
    youtubeSearch: "시각형 학습 방법 OR visual learning strategies"
  },
  auditory: {
    title: "청각형 학습자 (Auditory Learner)",
    description: "듣기와 말하기를 활용한 학습",
    searchKeywords: ["청각형 학습", "음독 학습", "토론 학습", "auditory learning"],
    resources: [
      {
        type: "strategy",
        title: "청각 학습 전략",
        description: "녹음해서 듣기, 토론 참여, 소리 내어 읽기, 오디오북 활용",
        url: "https://www.amtikorea.com/바크vark-학습스타일-개요/"
      },
      {
        type: "practice",
        title: "효과적인 음독 학습법",
        description: "설명하듯 말하기, 리듬 만들기, 녹음 후 재생, 그룹 스터디",
        url: "https://vark-learn.com/the-vark-questionnaire/"
      }
    ],
    youtubeSearch: "청각형 학습 방법 OR auditory learning techniques"
  },
  kinesthetic: {
    title: "신체운동형 학습자 (Kinesthetic Learner)",
    description: "직접 해보며 배우는 학습",
    searchKeywords: ["체험형 학습", "실습 학습", "kinesthetic learning"],
    resources: [
      {
        type: "strategy",
        title: "체험형 학습 방법",
        description: "실험·실습 참여, 모형 만들기, 역할극, 프로젝트 기반 학습",
        url: "https://www.amtikorea.com/바크vark-학습스타일-개요/"
      },
      {
        type: "practice",
        title: "움직이며 공부하기",
        description: "걸으면서 암기, 제스처 활용, 자주 휴식, 공부 공간 자주 바꾸기",
        url: "https://vark-learn.com/the-vark-questionnaire/"
      }
    ],
    youtubeSearch: "체험형 학습 방법 OR kinesthetic learning strategies"
  },
  reading: {
    title: "읽기/쓰기형 학습자 (Read/Write Learner)",
    description: "읽고 쓰며 배우는 학습",
    searchKeywords: ["읽기쓰기형 학습", "노트 정리", "요약 학습", "reading writing learning"],
    resources: [
      {
        type: "strategy",
        title: "효과적인 읽기 전략",
        description: "능동적 읽기, 주석 달기, SQ3R 방법, 핵심 단어 찾기",
        url: "https://www.amtikorea.com/바크vark-학습스타일-개요/"
      },
      {
        type: "practice",
        title: "쓰기를 통한 학습",
        description: "노트 재정리, 요약 작성, 에세이 쓰기, 플래시카드 만들기",
        url: "https://vark-learn.com/the-vark-questionnaire/"
      }
    ],
    youtubeSearch: "읽기쓰기 학습 방법 OR reading writing learning strategies"
  }
} as const;
