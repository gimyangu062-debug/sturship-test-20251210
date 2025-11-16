const weeklyContents = {
  "국어": {
    "b865950a-bc31-418e-bc78-ac4ecb845b40": {
      "1학기": [
        { week: 1, title: "문학의 이해", content: "문학의 개념과 특성, 문학의 기능과 효용", objectives: "문학의 본질을 이해하고 문학 작품의 가치를 설명할 수 있다", resources: "교과서 p.10-25" },
        { week: 2, title: "시의 이해와 감상", content: "시의 운율, 심상, 비유와 상징", objectives: "시의 표현 기법을 파악하고 작품을 감상할 수 있다", resources: "교과서 p.26-45" },
        { week: 3, title: "소설의 구성 요소", content: "소설의 인물, 사건, 배경", objectives: "소설의 구성 요소를 분석할 수 있다", resources: "교과서 p.46-65" },
        { week: 4, title: "소설의 시점과 주제", content: "1인칭 시점, 3인칭 시점, 주제 파악하기", objectives: "소설의 시점을 이해하고 주제를 파악할 수 있다", resources: "교과서 p.66-85" },
        { week: 5, title: "극문학의 이해", content: "희곡과 시나리오의 특성", objectives: "극문학의 특징을 이해하고 감상할 수 있다", resources: "교과서 p.86-105" },
        { week: 6, title: "수필의 세계", content: "수필의 특성과 표현 방법", objectives: "수필의 특징을 이해하고 감상할 수 있다", resources: "교과서 p.106-125" },
        { week: 7, title: "한글의 창제 원리", content: "훈민정음의 제자 원리", objectives: "한글의 우수성을 이해하고 설명할 수 있다", resources: "교과서 p.126-145" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 복습 및 정리", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "음운의 변동", content: "음운의 교체, 탈락, 첨가, 축약", objectives: "음운 변동의 원리를 이해하고 적용할 수 있다", resources: "교과서 p.146-165" },
        { week: 10, title: "단어의 형성", content: "단일어, 복합어, 파생어", objectives: "단어의 형성 원리를 이해할 수 있다", resources: "교과서 p.166-185" },
        { week: 11, title: "문장의 짜임", content: "홑문장과 겹문장", objectives: "문장의 구조를 분석할 수 있다", resources: "교과서 p.186-205" },
        { week: 12, title: "담화의 개념", content: "담화의 특성과 유형", objectives: "담화의 특성을 이해하고 분석할 수 있다", resources: "교과서 p.206-225" },
        { week: 13, title: "설명하는 글쓰기", content: "설명문의 구조와 작성 방법", objectives: "효과적인 설명문을 작성할 수 있다", resources: "교과서 p.226-245" },
        { week: 14, title: "주장하는 글쓰기", content: "논증의 방법과 글의 구조", objectives: "논리적인 주장하는 글을 작성할 수 있다", resources: "교과서 p.246-265" },
        { week: 15, title: "매체 언어의 이해", content: "매체 언어의 특성과 활용", objectives: "매체 언어를 비판적으로 이해할 수 있다", resources: "교과서 p.266-285" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 복습 및 정리", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ],
      "2학기": [
        { week: 1, title: "고전 시가의 이해", content: "향가, 고려가요, 시조의 특성", objectives: "고전 시가의 갈래별 특징을 이해할 수 있다", resources: "교과서 p.10-30" },
        { week: 2, title: "고전 소설의 이해", content: "고전 소설의 특징과 주제", objectives: "고전 소설의 특성을 이해하고 감상할 수 있다", resources: "교과서 p.31-50" },
        { week: 3, title: "현대시의 흐름", content: "1920-1945년 시문학의 전개", objectives: "현대시의 흐름을 이해할 수 있다", resources: "교과서 p.51-70" },
        { week: 4, title: "현대 소설의 이해", content: "현대 소설의 특징과 경향", objectives: "현대 소설의 특성을 파악할 수 있다", resources: "교과서 p.71-90" },
        { week: 5, title: "비문학 독서", content: "인문, 사회, 과학, 기술 분야 글 읽기", objectives: "다양한 분야의 글을 이해하고 분석할 수 있다", resources: "교과서 p.91-110" },
        { week: 6, title: "독서의 방법", content: "사실적 읽기, 추론적 읽기, 비판적 읽기", objectives: "목적에 맞는 독서 방법을 적용할 수 있다", resources: "교과서 p.111-130" },
        { week: 7, title: "한국 문학사", content: "한국 문학의 흐름과 특징", objectives: "한국 문학의 전개 과정을 이해할 수 있다", resources: "교과서 p.131-150" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 복습 및 정리", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "문학과 삶", content: "문학 작품 속 삶의 모습", objectives: "문학과 삶의 관계를 이해할 수 있다", resources: "교과서 p.151-170" },
        { week: 10, title: "작품 감상과 비평", content: "문학 비평의 관점", objectives: "다양한 관점으로 작품을 비평할 수 있다", resources: "교과서 p.171-190" },
        { week: 11, title: "언어와 사회", content: "언어의 사회적 기능", objectives: "언어와 사회의 관계를 이해할 수 있다", resources: "교과서 p.191-210" },
        { week: 12, title: "어휘와 의미", content: "단어의 의미 관계", objectives: "단어의 의미 관계를 파악할 수 있다", resources: "교과서 p.211-230" },
        { week: 13, title: "창의적 글쓰기", content: "표현의 다양성과 창의성", objectives: "창의적인 글을 작성할 수 있다", resources: "교과서 p.231-250" },
        { week: 14, title: "발표와 토론", content: "효과적인 발표와 토론 방법", objectives: "논리적으로 발표하고 토론할 수 있다", resources: "교과서 p.251-270" },
        { week: 15, title: "국어 생활의 반성", content: "올바른 국어 사용", objectives: "바른 국어 생활을 실천할 수 있다", resources: "교과서 p.271-290" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 복습 및 정리", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ]
    }
  },
  "영어": {
    "08bbf77a-8d15-41bb-a279-b822dbde83f7": {
      "1학기": [
        { week: 1, title: "Greetings and Introductions", content: "Self-introduction, Greetings in various situations", objectives: "Can introduce oneself and greet others appropriately", resources: "Textbook Unit 1" },
        { week: 2, title: "Daily Routines", content: "Present simple tense, Time expressions", objectives: "Can describe daily routines and habits", resources: "Textbook Unit 2" },
        { week: 3, title: "Hobbies and Interests", content: "Expressing likes and dislikes, Vocabulary for hobbies", objectives: "Can talk about hobbies and interests", resources: "Textbook Unit 3" },
        { week: 4, title: "Family and Friends", content: "Describing people, Possessive adjectives", objectives: "Can describe family members and friends", resources: "Textbook Unit 4" },
        { week: 5, title: "School Life", content: "School subjects, Present continuous tense", objectives: "Can talk about school activities and subjects", resources: "Textbook Unit 5" },
        { week: 6, title: "Food and Restaurants", content: "Food vocabulary, Ordering food", objectives: "Can order food and express food preferences", resources: "Textbook Unit 6" },
        { week: 7, title: "Shopping", content: "Countable and uncountable nouns, Quantifiers", objectives: "Can shop and ask for prices", resources: "Textbook Unit 7" },
        { week: 8, title: "Midterm Review", content: "Review of Units 1-7", objectives: "Can apply learned grammar and vocabulary", resources: "Textbook Units 1-7" },
        { week: 9, title: "Travel and Transportation", content: "Past simple tense, Transportation vocabulary", objectives: "Can describe past trips and transportation", resources: "Textbook Unit 8" },
        { week: 10, title: "Weather and Seasons", content: "Weather expressions, Future tense (will/going to)", objectives: "Can talk about weather and make predictions", resources: "Textbook Unit 9" },
        { week: 11, title: "Health and Exercise", content: "Health vocabulary, Modal verbs (should/must)", objectives: "Can give advice about health", resources: "Textbook Unit 10" },
        { week: 12, title: "Technology", content: "Present perfect tense, Technology vocabulary", objectives: "Can discuss technology and recent experiences", resources: "Textbook Unit 11" },
        { week: 13, title: "Environment", content: "Comparative and superlative adjectives", objectives: "Can compare and express opinions about environment", resources: "Textbook Unit 12" },
        { week: 14, title: "Reading Comprehension", content: "Reading strategies, Main idea and details", objectives: "Can understand and analyze texts", resources: "Reading passages" },
        { week: 15, title: "Writing Practice", content: "Paragraph structure, Essay writing basics", objectives: "Can write coherent paragraphs", resources: "Writing workbook" },
        { week: 16, title: "Final Exam Review", content: "Review of Units 8-15", objectives: "Can apply all learned content", resources: "Textbook Units 8-15" }
      ],
      "2학기": [
        { week: 1, title: "Storytelling", content: "Past continuous, Narrative structure", objectives: "Can tell stories using past tenses", resources: "Textbook Unit 1" },
        { week: 2, title: "Making Plans", content: "Future plans, First conditional", objectives: "Can discuss future plans and possibilities", resources: "Textbook Unit 2" },
        { week: 3, title: "Experiences", content: "Present perfect vs Past simple", objectives: "Can talk about life experiences", resources: "Textbook Unit 3" },
        { week: 4, title: "Giving Advice", content: "Modal verbs (could/might/should)", objectives: "Can give and receive advice", resources: "Textbook Unit 4" },
        { week: 5, title: "Describing Places", content: "Prepositions of place, Relative clauses", objectives: "Can describe locations and places", resources: "Textbook Unit 5" },
        { week: 6, title: "Movies and Entertainment", content: "Passive voice, Entertainment vocabulary", objectives: "Can discuss movies and entertainment", resources: "Textbook Unit 6" },
        { week: 7, title: "Culture and Customs", content: "Cultural expressions, Second conditional", objectives: "Can discuss cultural differences", resources: "Textbook Unit 7" },
        { week: 8, title: "Midterm Review", content: "Review of Units 1-7", objectives: "Can apply learned grammar and vocabulary", resources: "Textbook Units 1-7" },
        { week: 9, title: "Jobs and Careers", content: "Job vocabulary, Reported speech", objectives: "Can talk about jobs and career goals", resources: "Textbook Unit 8" },
        { week: 10, title: "Social Issues", content: "Expressing opinions, Cause and effect", objectives: "Can discuss social issues", resources: "Textbook Unit 9" },
        { week: 11, title: "Science and Discovery", content: "Scientific vocabulary, Third conditional", objectives: "Can discuss scientific topics", resources: "Textbook Unit 10" },
        { week: 12, title: "Art and Music", content: "Describing art, Gerunds and infinitives", objectives: "Can discuss art and music preferences", resources: "Textbook Unit 11" },
        { week: 13, title: "Listening Skills", content: "Note-taking, Listening for details", objectives: "Can understand spoken English effectively", resources: "Listening materials" },
        { week: 14, title: "Speaking Skills", content: "Pronunciation, Fluency practice", objectives: "Can speak English more naturally", resources: "Speaking activities" },
        { week: 15, title: "Integrated Skills", content: "Combining all language skills", objectives: "Can use English communicatively", resources: "Integrated tasks" },
        { week: 16, title: "Final Exam Review", content: "Review of Units 8-15", objectives: "Can apply all learned content", resources: "Textbook Units 8-15" }
      ]
    }
  },
  "수학": {
    "c20dc63b-8a2a-4b34-8435-3286a0af8e88": {
      "1학기": [
        { week: 1, title: "다항식의 연산", content: "다항식의 덧셈, 뺄셈, 곱셈", objectives: "다항식의 연산을 정확하게 수행할 수 있다", resources: "교과서 p.8-25" },
        { week: 2, title: "나머지정리와 인수분해", content: "나머지정리, 인수정리, 인수분해 공식", objectives: "나머지정리를 이용하여 문제를 해결할 수 있다", resources: "교과서 p.26-45" },
        { week: 3, title: "복소수", content: "복소수의 뜻과 연산", objectives: "복소수의 사칙연산을 할 수 있다", resources: "교과서 p.46-65" },
        { week: 4, title: "이차방정식", content: "이차방정식의 근의 공식, 근과 계수의 관계", objectives: "이차방정식을 풀고 근의 성질을 설명할 수 있다", resources: "교과서 p.66-85" },
        { week: 5, title: "이차함수와 그래프", content: "이차함수의 그래프, 평행이동", objectives: "이차함수의 그래프를 그릴 수 있다", resources: "교과서 p.86-105" },
        { week: 6, title: "이차함수의 최대·최소", content: "이차함수의 최댓값과 최솟값", objectives: "이차함수의 최대·최소를 구할 수 있다", resources: "교과서 p.106-125" },
        { week: 7, title: "이차부등식", content: "이차부등식의 풀이", objectives: "이차부등식을 풀 수 있다", resources: "교과서 p.126-145" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 복습 및 문제 풀이", objectives: "학습 내용을 종합적으로 적용할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "평면좌표", content: "두 점 사이의 거리, 내분점과 외분점", objectives: "좌표평면에서 거리와 내분점을 구할 수 있다", resources: "교과서 p.146-165" },
        { week: 10, title: "직선의 방정식", content: "직선의 방정식, 두 직선의 위치 관계", objectives: "직선의 방정식을 구하고 분석할 수 있다", resources: "교과서 p.166-185" },
        { week: 11, title: "원의 방정식", content: "원의 방정식, 원과 직선의 위치 관계", objectives: "원의 방정식을 구하고 활용할 수 있다", resources: "교과서 p.186-205" },
        { week: 12, title: "도형의 이동", content: "평행이동, 대칭이동", objectives: "도형의 이동을 이해하고 적용할 수 있다", resources: "교과서 p.206-225" },
        { week: 13, title: "부등식의 영역", content: "부등식이 나타내는 영역", objectives: "부등식의 영역을 그릴 수 있다", resources: "교과서 p.226-245" },
        { week: 14, title: "집합", content: "집합의 뜻과 표현, 집합의 연산", objectives: "집합의 연산을 수행할 수 있다", resources: "교과서 p.246-265" },
        { week: 15, title: "명제", content: "명제와 조건, 명제의 역·이·대우", objectives: "명제의 참·거짓을 판단할 수 있다", resources: "교과서 p.266-285" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 복습 및 문제 풀이", objectives: "학습 내용을 종합적으로 적용할 수 있다", resources: "교과서 전체" }
      ],
      "2학기": [
        { week: 1, title: "삼각비", content: "삼각비의 뜻, 특수각의 삼각비", objectives: "삼각비의 값을 구할 수 있다", resources: "교과서 p.8-30" },
        { week: 2, title: "삼각비의 활용", content: "삼각비를 이용한 넓이, 거리 구하기", objectives: "삼각비를 실생활 문제에 적용할 수 있다", resources: "교과서 p.31-50" },
        { week: 3, title: "사인법칙과 코사인법칙", content: "사인법칙, 코사인법칙", objectives: "사인법칙과 코사인법칙을 활용할 수 있다", resources: "교과서 p.51-70" },
        { week: 4, title: "등차수열", content: "등차수열의 일반항과 합", objectives: "등차수열의 일반항과 합을 구할 수 있다", resources: "교과서 p.71-90" },
        { week: 5, title: "등비수열", content: "등비수열의 일반항과 합", objectives: "등비수열의 일반항과 합을 구할 수 있다", resources: "교과서 p.91-110" },
        { week: 6, title: "수열의 합", content: "Σ의 뜻과 성질, 여러 가지 수열의 합", objectives: "Σ를 이용하여 수열의 합을 구할 수 있다", resources: "교과서 p.111-130" },
        { week: 7, title: "수학적 귀납법", content: "수학적 귀납법의 원리", objectives: "수학적 귀납법으로 명제를 증명할 수 있다", resources: "교과서 p.131-150" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 복습 및 문제 풀이", objectives: "학습 내용을 종합적으로 적용할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "지수", content: "거듭제곱과 거듭제곱근, 지수의 확장", objectives: "지수법칙을 이해하고 적용할 수 있다", resources: "교과서 p.151-170" },
        { week: 10, title: "지수함수", content: "지수함수의 그래프와 성질", objectives: "지수함수의 그래프를 그리고 성질을 설명할 수 있다", resources: "교과서 p.171-190" },
        { week: 11, title: "로그", content: "로그의 뜻과 성질", objectives: "로그의 성질을 이용하여 계산할 수 있다", resources: "교과서 p.191-210" },
        { week: 12, title: "로그함수", content: "로그함수의 그래프와 성질", objectives: "로그함수의 그래프를 그리고 성질을 설명할 수 있다", resources: "교과서 p.211-230" },
        { week: 13, title: "순열", content: "순열의 뜻과 순열의 수", objectives: "순열의 수를 구할 수 있다", resources: "교과서 p.231-250" },
        { week: 14, title: "조합", content: "조합의 뜻과 조합의 수", objectives: "조합의 수를 구할 수 있다", resources: "교과서 p.251-270" },
        { week: 15, title: "이항정리", content: "이항정리와 파스칼의 삼각형", objectives: "이항정리를 이용하여 전개식을 구할 수 있다", resources: "교과서 p.271-290" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 복습 및 문제 풀이", objectives: "학습 내용을 종합적으로 적용할 수 있다", resources: "교과서 전체" }
      ]
    }
  },
  "과학": {
    "4b824e06-d4be-42c5-bd43-2dd6a6817b46": {
      "1학기": [
        { week: 1, title: "지구계와 지구의 구조", content: "지구계의 구성 요소와 상호작용", objectives: "지구계의 구성 요소를 설명할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "지구의 역사", content: "지질 시대의 구분과 환경 변화", objectives: "지질 시대의 특징을 이해할 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "판 구조론", content: "대륙 이동설, 해저 확장설, 판 구조론", objectives: "판 구조론을 설명할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "지진과 화산", content: "지진과 화산의 발생 원인과 분포", objectives: "지진과 화산의 발생 원리를 설명할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "물질의 규칙성", content: "원소의 주기율, 원자 구조", objectives: "원소의 주기성을 이해할 수 있다", resources: "교과서 3단원" },
        { week: 6, title: "화학 결합", content: "이온 결합, 공유 결합, 금속 결합", objectives: "화학 결합의 종류와 특징을 설명할 수 있다", resources: "교과서 3단원" },
        { week: 7, title: "화학 반응식", content: "화학 반응의 규칙성, 화학 반응식 완성", objectives: "화학 반응식을 완성할 수 있다", resources: "교과서 4단원" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "산과 염기", content: "산과 염기의 성질, pH", objectives: "산과 염기를 구분하고 성질을 설명할 수 있다", resources: "교과서 4단원" },
        { week: 10, title: "중화 반응", content: "중화 반응의 원리와 활용", objectives: "중화 반응을 이해하고 적용할 수 있다", resources: "교과서 4단원" },
        { week: 11, title: "에너지 전환", content: "역학적 에너지, 열에너지, 전기 에너지", objectives: "에너지 전환을 설명할 수 있다", resources: "교과서 5단원" },
        { week: 12, title: "에너지 보존", content: "에너지 보존 법칙", objectives: "에너지 보존 법칙을 적용할 수 있다", resources: "교과서 5단원" },
        { week: 13, title: "광합성", content: "광합성의 과정과 중요성", objectives: "광합성의 원리를 이해할 수 있다", resources: "교과서 6단원" },
        { week: 14, title: "세포 호흡", content: "세포 호흡의 과정", objectives: "세포 호흡의 원리를 이해할 수 있다", resources: "교과서 6단원" },
        { week: 15, title: "생물 다양성", content: "생물의 분류와 다양성", objectives: "생물 다양성의 중요성을 설명할 수 있다", resources: "교과서 7단원" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ],
      "2학기": [
        { week: 1, title: "물질의 상태 변화", content: "상태 변화와 열에너지", objectives: "물질의 상태 변화를 설명할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "기체의 성질", content: "보일 법칙, 샤를 법칙", objectives: "기체 법칙을 이해하고 적용할 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "전기와 자기", content: "전류, 전압, 저항", objectives: "전기 회로를 이해하고 분석할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "자기장", content: "자기장의 성질과 전자기 유도", objectives: "전자기 유도 현상을 설명할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "파동의 성질", content: "파동의 발생과 전파", objectives: "파동의 특성을 이해할 수 있다", resources: "교과서 3단원" },
        { week: 6, title: "소리와 빛", content: "소리의 성질, 빛의 반사와 굴절", objectives: "소리와 빛의 성질을 설명할 수 있다", resources: "교과서 3단원" },
        { week: 7, title: "태양계", content: "태양계의 구성과 행성의 특징", objectives: "태양계의 구조를 설명할 수 있다", resources: "교과서 4단원" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "별과 우주", content: "별의 특성과 진화", objectives: "별의 일생을 설명할 수 있다", resources: "교과서 4단원" },
        { week: 10, title: "은하와 우주", content: "은하의 종류와 우주의 구조", objectives: "우주의 구조를 이해할 수 있다", resources: "교과서 4단원" },
        { week: 11, title: "유전", content: "멘델의 유전 법칙", objectives: "유전의 원리를 이해할 수 있다", resources: "교과서 5단원" },
        { week: 12, title: "DNA와 유전자", content: "DNA의 구조와 복제", objectives: "유전 정보의 전달을 설명할 수 있다", resources: "교과서 5단원" },
        { week: 13, title: "생태계", content: "생태계의 구성과 상호작용", objectives: "생태계의 평형을 이해할 수 있다", resources: "교과서 6단원" },
        { week: 14, title: "환경 보전", content: "환경 오염과 보전 방법", objectives: "환경 보전의 중요성을 설명할 수 있다", resources: "교과서 6단원" },
        { week: 15, title: "과학기술과 인류", content: "과학기술의 발전과 영향", objectives: "과학기술이 인류에 미치는 영향을 평가할 수 있다", resources: "교과서 7단원" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ]
    }
  },
  "사회": {
    "bdc4c953-d436-4282-87d3-cefaacd5919c": {
      "1학기": [
        { week: 1, title: "지리 정보와 지리 정보 기술", content: "지도의 종류와 특징, GIS", objectives: "지리 정보 기술을 이해하고 활용할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "우리나라의 위치와 영역", content: "대한민국의 위치, 영토, 영해, 영공", objectives: "우리나라의 위치적 특성을 설명할 수 있다", resources: "교과서 2단원" },
        { week: 3, title: "지형과 기후", content: "한반도의 지형과 기후 특성", objectives: "우리나라의 자연환경을 이해할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "인구 분포와 구조", content: "인구 분포의 특징, 인구 구조의 변화", objectives: "인구 문제를 분석할 수 있다", resources: "교과서 3단원" },
        { week: 5, title: "촌락과 도시", content: "촌락과 도시의 특징, 도시 구조", objectives: "촌락과 도시의 차이를 설명할 수 있다", resources: "교과서 3단원" },
        { week: 6, title: "생활 공간과 지역 개발", content: "지역 개발의 의미와 방향", objectives: "지역 개발 방향을 제시할 수 있다", resources: "교과서 4단원" },
        { week: 7, title: "자원의 의미와 특성", content: "자원의 종류와 분포", objectives: "자원 문제를 이해할 수 있다", resources: "교과서 5단원" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "경제 주체와 경제 활동", content: "가계, 기업, 정부의 경제 활동", objectives: "경제 주체의 역할을 설명할 수 있다", resources: "교과서 6단원" },
        { week: 10, title: "시장 경제의 원리", content: "수요와 공급, 가격의 결정", objectives: "시장 경제의 작동 원리를 이해할 수 있다", resources: "교과서 6단원" },
        { week: 11, title: "국민 경제의 이해", content: "경제 성장, 물가, 실업", objectives: "국민 경제 지표를 해석할 수 있다", resources: "교과서 7단원" },
        { week: 12, title: "세계화와 경제", content: "무역과 국제 분업, 환율", objectives: "세계화의 영향을 분석할 수 있다", resources: "교과서 7단원" },
        { week: 13, title: "정치의 의미와 민주주의", content: "정치의 기능, 민주주의의 발전", objectives: "민주주의의 가치를 이해할 수 있다", resources: "교과서 8단원" },
        { week: 14, title: "헌법과 기본권", content: "헌법의 기본 원리, 국민의 기본권", objectives: "기본권의 종류를 설명할 수 있다", resources: "교과서 8단원" },
        { week: 15, title: "국가 기관과 정부 형태", content: "국회, 행정부, 법원의 역할", objectives: "권력 분립의 원리를 이해할 수 있다", resources: "교과서 9단원" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ],
      "2학기": [
        { week: 1, title: "민주 정치와 시민 참여", content: "정치 참여의 중요성과 방법", objectives: "시민 참여의 필요성을 설명할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "선거와 선거 제도", content: "선거의 의미와 원칙, 선거 제도", objectives: "민주적 선거의 조건을 이해할 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "정당과 이익 집단", content: "정당의 역할, 이익 집단과 시민 단체", objectives: "정당과 이익 집단의 역할을 설명할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "법의 의미와 목적", content: "법의 종류, 법의 지배", objectives: "법의 기능을 이해할 수 있다", resources: "교과서 3단원" },
        { week: 5, title: "재판과 사법 제도", content: "재판의 종류와 절차", objectives: "사법 제도의 원리를 설명할 수 있다", resources: "교과서 3단원" },
        { week: 6, title: "인권과 헌법", content: "인권의 의미와 발전, 헌법과 인권", objectives: "인권 보장의 중요성을 이해할 수 있다", resources: "교과서 4단원" },
        { week: 7, title: "근대 사회의 전개", content: "산업 혁명과 시민 혁명", objectives: "근대 사회의 특징을 설명할 수 있다", resources: "교과서 5단원" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "제국주의와 민족 운동", content: "제국주의의 확산과 저항", objectives: "제국주의의 특징을 이해할 수 있다", resources: "교과서 5단원" },
        { week: 10, title: "세계 대전과 평화", content: "제1·2차 세계 대전의 원인과 결과", objectives: "세계 대전이 미친 영향을 분석할 수 있다", resources: "교과서 6단원" },
        { week: 11, title: "냉전과 탈냉전", content: "냉전 체제의 형성과 해체", objectives: "냉전 시대의 특징을 설명할 수 있다", resources: "교과서 6단원" },
        { week: 12, title: "현대의 경제 변화", content: "세계화와 경제 통합", objectives: "현대 경제의 특징을 이해할 수 있다", resources: "교과서 7단원" },
        { week: 13, title: "세계화와 문화", content: "문화의 다양성과 보편성", objectives: "다문화 사회의 특징을 설명할 수 있다", resources: "교과서 8단원" },
        { week: 14, title: "국제 사회와 국제 기구", content: "국제 연합(UN)과 국제기구의 역할", objectives: "국제기구의 기능을 이해할 수 있다", resources: "교과서 9단원" },
        { week: 15, title: "지속 가능한 발전", content: "환경 문제와 지속 가능한 발전", objectives: "지속 가능한 발전 방안을 제시할 수 있다", resources: "교과서 10단원" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ]
    }
  },
  "체육": {
    "8f40d758-c3e6-4469-8dd1-22ac2b40a3d8": {
      "1학기": [
        { week: 1, title: "건강과 체력", content: "건강 체력의 이해, 체력 측정", objectives: "자신의 체력 수준을 평가할 수 있다", resources: "체력 측정표" },
        { week: 2, title: "심폐 지구력 운동", content: "유산소 운동의 종류와 방법", objectives: "심폐 지구력을 향상시킬 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "근력과 근지구력", content: "근력 운동의 원리와 방법", objectives: "근력 강화 운동을 수행할 수 있다", resources: "교과서 1단원" },
        { week: 4, title: "유연성과 스트레칭", content: "스트레칭의 종류와 방법", objectives: "올바른 스트레칭을 실천할 수 있다", resources: "교과서 1단원" },
        { week: 5, title: "축구 기초 기능", content: "패스, 드리블, 슈팅", objectives: "축구의 기본 기능을 수행할 수 있다", resources: "교과서 2단원" },
        { week: 6, title: "축구 경기 규칙", content: "축구의 경기 방법과 규칙", objectives: "축구 경기에 참여할 수 있다", resources: "교과서 2단원" },
        { week: 7, title: "농구 기초 기능", content: "드리블, 패스, 슈팅", objectives: "농구의 기본 기능을 수행할 수 있다", resources: "교과서 3단원" },
        { week: 8, title: "농구 경기 방법", content: "농구의 경기 규칙과 전술", objectives: "농구 경기에 참여할 수 있다", resources: "교과서 3단원" },
        { week: 9, title: "배구 기초 기능", content: "패스, 서브, 스파이크", objectives: "배구의 기본 기능을 수행할 수 있다", resources: "교과서 4단원" },
        { week: 10, title: "배구 경기 규칙", content: "배구의 경기 방법과 규칙", objectives: "배구 경기에 참여할 수 있다", resources: "교과서 4단원" },
        { week: 11, title: "배드민턴 기초", content: "그립, 서브, 스트로크", objectives: "배드민턴의 기본 기능을 수행할 수 있다", resources: "교과서 5단원" },
        { week: 12, title: "배드민턴 경기", content: "배드민턴 경기 방법", objectives: "배드민턴 경기에 참여할 수 있다", resources: "교과서 5단원" },
        { week: 13, title: "육상 - 단거리달리기", content: "출발, 중간 달리기, 도착", objectives: "단거리 달리기 기능을 향상시킬 수 있다", resources: "교과서 6단원" },
        { week: 14, title: "육상 - 멀리뛰기", content: "도움닫기, 발 구르기, 공중 동작", objectives: "멀리뛰기를 수행할 수 있다", resources: "교과서 6단원" },
        { week: 15, title: "체조 - 매트운동", content: "앞구르기, 뒤구르기, 물구나무서기", objectives: "기본 매트 운동을 수행할 수 있다", resources: "교과서 7단원" },
        { week: 16, title: "실기 평가", content: "1학기 학습 내용 평가", objectives: "학습한 기능을 종합적으로 수행할 수 있다", resources: "평가표" }
      ],
      "2학기": [
        { week: 1, title: "응급 처치", content: "응급 상황 대처법, 심폐소생술", objectives: "응급 상황에 대처할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "운동 상해 예방", content: "운동 상해의 종류와 예방", objectives: "안전하게 운동할 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "탁구 기초 기능", content: "그립, 서브, 포핸드, 백핸드", objectives: "탁구의 기본 기능을 수행할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "탁구 경기", content: "탁구 경기 방법과 규칙", objectives: "탁구 경기에 참여할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "핸드볼 기초", content: "패스, 슛, 드리블", objectives: "핸드볼의 기본 기능을 수행할 수 있다", resources: "교과서 3단원" },
        { week: 6, title: "핸드볼 경기", content: "핸드볼 경기 방법", objectives: "핸드볼 경기에 참여할 수 있다", resources: "교과서 3단원" },
        { week: 7, title: "댄스 - 리듬 운동", content: "음악에 맞춘 기본 동작", objectives: "리듬에 맞춰 움직일 수 있다", resources: "교과서 4단원" },
        { week: 8, title: "댄스 - 창작", content: "창작 댄스 만들기", objectives: "창의적으로 댄스를 구성할 수 있다", resources: "교과서 4단원" },
        { week: 9, title: "수영 - 자유형", content: "자유형 발차기와 팔 동작", objectives: "자유형으로 수영할 수 있다", resources: "교과서 5단원" },
        { week: 10, title: "수영 - 평영", content: "평영 발차기와 팔 동작", objectives: "평영으로 수영할 수 있다", resources: "교과서 5단원" },
        { week: 11, title: "태권도 기본 동작", content: "기본 서기, 막기, 지르기", objectives: "태권도 기본 동작을 수행할 수 있다", resources: "교과서 6단원" },
        { week: 12, title: "태권도 품새", content: "태극 1장 익히기", objectives: "품새를 수행할 수 있다", resources: "교과서 6단원" },
        { week: 13, title: "건강 관리", content: "올바른 식습관과 수면", objectives: "건강한 생활 습관을 실천할 수 있다", resources: "교과서 7단원" },
        { week: 14, title: "스포츠맨십", content: "페어플레이와 스포츠 정신", objectives: "바람직한 스포츠 태도를 실천할 수 있다", resources: "교과서 8단원" },
        { week: 15, title: "여가 활동", content: "건전한 여가 활동의 중요성", objectives: "건전한 여가 활동을 계획할 수 있다", resources: "교과서 9단원" },
        { week: 16, title: "실기 평가", content: "2학기 학습 내용 평가", objectives: "학습한 기능을 종합적으로 수행할 수 있다", resources: "평가표" }
      ]
    }
  },
  "음악": {
    "9cf39362-9320-46af-a985-e1c7d51444dd": {
      "1학기": [
        { week: 1, title: "음악의 요소", content: "리듬, 가락, 화성, 형식", objectives: "음악의 기본 요소를 이해할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "리듬과 박자", content: "여러 가지 리듬과 박자", objectives: "다양한 리듬을 표현할 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "음계와 조성", content: "장음계, 단음계", objectives: "음계의 특징을 이해할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "화음과 화성", content: "3화음, 7화음", objectives: "화음의 구성을 이해할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "가곡 부르기", content: "한국 가곡의 특징과 표현", objectives: "한국 가곡을 감상하고 부를 수 있다", resources: "악보 자료" },
        { week: 6, title: "민요 부르기", content: "각 지방의 민요", objectives: "민요의 특징을 이해하고 부를 수 있다", resources: "악보 자료" },
        { week: 7, title: "합창", content: "2부 합창 익히기", objectives: "합창에 참여할 수 있다", resources: "합창 악보" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "리코더 연주", content: "리코더 기본 운지법", objectives: "리코더로 간단한 곡을 연주할 수 있다", resources: "리코더 악보" },
        { week: 10, title: "기타 연주", content: "기타 코드와 반주", objectives: "기타로 간단한 반주를 할 수 있다", resources: "기타 코드표" },
        { week: 11, title: "서양 음악사", content: "바로크, 고전, 낭만 시대 음악", objectives: "서양 음악의 흐름을 이해할 수 있다", resources: "교과서 3단원" },
        { week: 12, title: "고전 음악 감상", content: "유명 작곡가와 대표곡 감상", objectives: "고전 음악을 감상하고 특징을 설명할 수 있다", resources: "음원 자료" },
        { week: 13, title: "한국 음악사", content: "전통 음악의 종류와 특징", objectives: "한국 음악의 특징을 이해할 수 있다", resources: "교과서 4단원" },
        { week: 14, title: "국악기 연주", content: "장구, 소고 등 기본 장단", objectives: "국악기로 기본 장단을 연주할 수 있다", resources: "국악기" },
        { week: 15, title: "창작 활동", content: "간단한 가락 만들기", objectives: "창의적으로 가락을 만들 수 있다", resources: "오선지" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ],
      "2학기": [
        { week: 1, title: "세계 여러 나라 음악", content: "아시아, 유럽, 아프리카 음악", objectives: "세계 음악의 다양성을 이해할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "세계 음악 감상", content: "각 나라 전통 음악 감상", objectives: "세계 음악을 감상하고 특징을 설명할 수 있다", resources: "음원 자료" },
        { week: 3, title: "재즈 음악", content: "재즈의 역사와 특징", objectives: "재즈 음악의 특징을 이해할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "대중음악", content: "록, 팝, 힙합 등 대중음악의 종류", objectives: "대중음악의 특징을 이해할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "뮤지컬", content: "뮤지컬의 역사와 특징", objectives: "뮤지컬을 감상하고 이해할 수 있다", resources: "뮤지컬 영상" },
        { week: 6, title: "오페라", content: "오페라의 구성 요소", objectives: "오페라를 감상하고 이해할 수 있다", resources: "오페라 영상" },
        { week: 7, title: "실용 음악 실습", content: "밴드 구성과 연주", objectives: "앙상블 연주에 참여할 수 있다", resources: "악기" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "음악과 영상", content: "영화 음악, 광고 음악", objectives: "음악의 기능을 이해할 수 있다", resources: "영상 자료" },
        { week: 10, title: "음악 만들기", content: "컴퓨터 음악 프로그램 활용", objectives: "컴퓨터로 음악을 만들 수 있다", resources: "컴퓨터실" },
        { week: 11, title: "가사 쓰기", content: "창의적인 가사 만들기", objectives: "의미 있는 가사를 쓸 수 있다", resources: "가사 작성 자료" },
        { week: 12, title: "노래 만들기", content: "가락과 가사 결합하기", objectives: "간단한 노래를 만들 수 있다", resources: "악보지" },
        { week: 13, title: "음악 발표회 준비", content: "발표곡 선정과 연습", objectives: "발표회를 준비할 수 있다", resources: "악기, 음향" },
        { week: 14, title: "음악 발표회", content: "학급 음악 발표회", objectives: "음악을 발표하고 감상할 수 있다", resources: "무대" },
        { week: 15, title: "음악과 진로", content: "음악 관련 직업 탐색", objectives: "음악 관련 진로를 이해할 수 있다", resources: "진로 자료" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 내용 복습", objectives: "학습 내용을 종합적으로 정리할 수 있다", resources: "교과서 전체" }
      ]
    }
  },
  "미술": {
    "59ff1c00-604a-4c6b-9e4e-ee779d751ad3": {
      "1학기": [
        { week: 1, title: "미술의 이해", content: "미술의 개념과 역할", objectives: "미술의 의미를 이해할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "시각 문화", content: "현대 사회의 시각 문화", objectives: "시각 문화를 비판적으로 이해할 수 있다", resources: "교과서 1단원" },
        { week: 3, title: "색채와 빛", content: "색의 3속성, 배색", objectives: "색채의 원리를 이해하고 적용할 수 있다", resources: "교과서 2단원" },
        { week: 4, title: "형태와 공간", content: "형태의 요소, 공간 표현", objectives: "형태와 공간을 표현할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "기초 소묘", content: "명암과 질감 표현", objectives: "대상을 관찰하고 표현할 수 있다", resources: "드로잉 재료" },
        { week: 6, title: "수채화", content: "수채화 기법", objectives: "수채화로 작품을 제작할 수 있다", resources: "수채화 도구" },
        { week: 7, title: "정물화", content: "정물 관찰과 표현", objectives: "정물을 다양한 방법으로 표현할 수 있다", resources: "정물, 화구" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 작품 정리", objectives: "학습 내용을 정리할 수 있다", resources: "포트폴리오" },
        { week: 9, title: "한국화", content: "한국화의 특징과 기법", objectives: "한국화의 특징을 이해하고 표현할 수 있다", resources: "먹과 붓" },
        { week: 10, title: "민화", content: "민화의 종류와 특징", objectives: "민화를 감상하고 제작할 수 있다", resources: "민화 자료" },
        { week: 11, title: "판화", content: "판화의 종류와 제작", objectives: "판화 작품을 제작할 수 있다", resources: "판화 도구" },
        { week: 12, title: "디자인의 이해", content: "디자인의 원리", objectives: "디자인의 원리를 이해할 수 있다", resources: "교과서 3단원" },
        { week: 13, title: "포스터 디자인", content: "포스터 제작", objectives: "주제에 맞는 포스터를 디자인할 수 있다", resources: "디자인 도구" },
        { week: 14, title: "조형의 세계", content: "입체 조형의 원리", objectives: "입체 조형의 특징을 이해할 수 있다", resources: "교과서 4단원" },
        { week: 15, title: "조소 작품 제작", content: "찰흙을 이용한 조소", objectives: "입체 작품을 제작할 수 있다", resources: "찰흙, 조소 도구" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 작품 정리", objectives: "학습 내용을 정리할 수 있다", resources: "포트폴리오" }
      ],
      "2학기": [
        { week: 1, title: "서양 미술사", content: "고대부터 중세까지", objectives: "서양 미술의 흐름을 이해할 수 있다", resources: "교과서 1단원" },
        { week: 2, title: "르네상스 미술", content: "르네상스의 특징과 작가", objectives: "르네상스 미술을 감상하고 이해할 수 있다", resources: "미술 작품 자료" },
        { week: 3, title: "근대 미술", content: "인상주의부터 현대까지", objectives: "근대 미술의 특징을 이해할 수 있다", resources: "교과서 1단원" },
        { week: 4, title: "한국 미술사", content: "삼국시대부터 조선시대까지", objectives: "한국 미술의 흐름을 이해할 수 있다", resources: "교과서 2단원" },
        { week: 5, title: "현대 미술", content: "추상미술, 팝아트 등", objectives: "현대 미술의 다양성을 이해할 수 있다", resources: "현대 미술 작품" },
        { week: 6, title: "미술 감상", content: "작품 감상과 비평", objectives: "미술 작품을 감상하고 비평할 수 있다", resources: "감상 활동지" },
        { week: 7, title: "공예의 이해", content: "공예의 종류와 특징", objectives: "공예의 가치를 이해할 수 있다", resources: "교과서 3단원" },
        { week: 8, title: "중간고사 대비", content: "1-7주차 내용 복습", objectives: "학습 내용을 정리할 수 있다", resources: "교과서 전체" },
        { week: 9, title: "도자 공예", content: "도자기 제작 기법", objectives: "도자기를 제작할 수 있다", resources: "도자 도구" },
        { week: 10, title: "영상 미술", content: "사진과 영화의 이해", objectives: "영상 미술의 특징을 이해할 수 있다", resources: "영상 자료" },
        { week: 11, title: "사진 촬영", content: "구도와 촬영 기법", objectives: "주제에 맞게 사진을 촬영할 수 있다", resources: "카메라" },
        { week: 12, title: "애니메이션", content: "애니메이션의 원리", objectives: "간단한 애니메이션을 제작할 수 있다", resources: "컴퓨터" },
        { week: 13, title: "미디어 아트", content: "디지털 미술의 이해", objectives: "미디어 아트를 감상하고 이해할 수 있다", resources: "디지털 작품" },
        { week: 14, title: "전시 기획", content: "전시회 준비", objectives: "전시회를 기획할 수 있다", resources: "작품, 전시 공간" },
        { week: 15, title: "미술 전시회", content: "학급 미술 전시회", objectives: "작품을 전시하고 감상할 수 있다", resources: "전시장" },
        { week: 16, title: "기말고사 대비", content: "9-15주차 작품 정리", objectives: "학습 내용을 정리할 수 있다", resources: "포트폴리오" }
      ]
    }
  }
};

async function addWeeklyContents() {
  const baseUrl = "http://localhost:5000";
  let successCount = 0;
  let errorCount = 0;

  for (const [subjectName, subjectData] of Object.entries(weeklyContents)) {
    for (const [subjectId, semesters] of Object.entries(subjectData)) {
      for (const [semester, contents] of Object.entries(semesters)) {
        for (const content of contents) {
          try {
            const response = await fetch(`${baseUrl}/api/subjects/${subjectId}/weekly-contents`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                semester,
                week: content.week,
                title: content.title,
                content: content.content,
                objectives: content.objectives,
                resources: content.resources,
              }),
            });

            if (response.ok) {
              successCount++;
              console.log(`✓ ${subjectName} ${semester} ${content.week}주차 추가 완료`);
            } else {
              errorCount++;
              const error = await response.json();
              console.error(`✗ ${subjectName} ${semester} ${content.week}주차 실패:`, error);
            }
          } catch (error) {
            errorCount++;
            console.error(`✗ ${subjectName} ${semester} ${content.week}주차 오류:`, error);
          }
        }
      }
    }
  }

  console.log(`\n완료: ${successCount}개 성공, ${errorCount}개 실패`);
}

addWeeklyContents();
