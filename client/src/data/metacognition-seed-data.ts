import type { MetacognitionQuestion } from "@shared/schema";

export type MetacognitionSeedItem = {
  subjectId: string;
  subjectName: string;
  chapter: string;
  conceptName: string;
  checkType: "self-check" | "quiz" | "practice" | "exam";
  studyMethod: string;
  predictedScore: number;
  questions: MetacognitionQuestion[];
};

export const METACOGNITION_SEED_DATA: MetacognitionSeedItem[] = [
  // 국어 (Korean)
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "1단원: 언어의 본질",
    conceptName: "언어의 자의성",
    checkType: "self-check",
    studyMethod: "교과서 읽기 + 개념 정리",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "언어의 자의성이란 무엇인가요?",
        format: "multiple-choice",
        options: ["소리와 의미 사이에 필연적인 관계가 있다", "소리와 의미 사이에 필연적인 관계가 없다", "언어는 시간이 지나도 변하지 않는다", "모든 언어는 같은 소리를 사용한다"],
        answerKey: "소리와 의미 사이에 필연적인 관계가 없다",
        explanation: "언어의 자의성은 언어의 소리(형식)와 의미(내용) 사이에 필연적인 관계가 없다는 특성입니다."
      },
      {
        difficulty: "중",
        prompt: "'개'를 영어로 'dog', 일본어로 'inu'라고 하는 것은 언어의 어떤 특성 때문인가요?",
        format: "short-answer",
        answerKey: "자의성",
        explanation: "같은 동물을 각 언어마다 다른 소리로 표현하는 것은 소리와 의미 사이에 필연적 관계가 없는 언어의 자의성 때문입니다."
      },
      {
        difficulty: "상",
        prompt: "의성어와 의태어는 언어의 자의성에 대한 예외라고 할 수 있는데, 그 이유를 설명하세요.",
        format: "short-answer",
        answerKey: "의성어와 의태어는 소리와 의미 사이에 어느 정도 연관성이 있어 자의성의 예외로 볼 수 있다",
        explanation: "의성어(멍멍, 야옹)와 의태어(반짝반짝)는 소리가 실제 대상의 소리나 모습을 흉내내므로 완전한 자의성을 따르지 않습니다."
      }
    ]
  },
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "1단원: 언어의 본질",
    conceptName: "언어의 사회성",
    checkType: "quiz",
    studyMethod: "개념 노트 정리 + 예시 찾기",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "언어의 사회성이란 무엇인가요?",
        format: "multiple-choice",
        options: ["개인이 마음대로 언어를 바꿀 수 있다", "언어는 사회 구성원들의 약속이다", "언어는 혼자만 사용한다", "언어는 변하지 않는다"],
        answerKey: "언어는 사회 구성원들의 약속이다",
        explanation: "언어의 사회성은 언어가 사회 구성원들 사이의 약속이므로 개인이 함부로 바꿀 수 없다는 특성입니다."
      },
      {
        difficulty: "중",
        prompt: "내가 '책상'을 '의자'라고 부르기로 마음대로 정할 수 없는 이유는 언어의 어떤 특성 때문인가요?",
        format: "short-answer",
        answerKey: "사회성",
        explanation: "언어는 사회 구성원들의 약속이므로 개인이 임의로 바꿀 수 없습니다."
      },
      {
        difficulty: "상",
        prompt: "언어의 자의성과 사회성은 서로 모순되는 것처럼 보이는데, 이 두 특성이 어떻게 공존할 수 있는지 설명하세요.",
        format: "short-answer",
        answerKey: "자의성은 언어 생성 시점의 특성이고, 사회성은 언어 사용 시점의 특성으로 서로 다른 차원에서 작용한다",
        explanation: "언어가 처음 만들어질 때는 자의적이지만, 일단 사회적으로 약속되면 그 약속을 따라야 합니다."
      }
    ]
  },
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "2단원: 읽기의 원리",
    conceptName: "사실적 읽기와 추론적 읽기",
    checkType: "practice",
    studyMethod: "지문 분석 연습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "글에 직접 드러난 정보를 파악하는 읽기 방법은?",
        format: "multiple-choice",
        options: ["사실적 읽기", "추론적 읽기", "비판적 읽기", "창의적 읽기"],
        answerKey: "사실적 읽기",
        explanation: "사실적 읽기는 글에 명시적으로 드러난 정보를 파악하는 읽기 방법입니다."
      },
      {
        difficulty: "중",
        prompt: "글에 직접 드러나지 않은 내용을 배경지식과 문맥을 활용해 파악하는 것은 어떤 읽기인가요?",
        format: "short-answer",
        answerKey: "추론적 읽기",
        explanation: "추론적 읽기는 글에 명시되지 않은 내용을 맥락과 배경지식을 활용해 파악하는 방법입니다."
      },
      {
        difficulty: "상",
        prompt: "'그녀는 우산을 꺼내 들었다'라는 문장에서 추론할 수 있는 날씨 상황과 그 추론 과정을 설명하세요.",
        format: "short-answer",
        answerKey: "비가 오거나 올 예정임을 추론할 수 있다. 우산은 비를 막기 위한 도구라는 배경지식을 활용한 추론이다.",
        explanation: "글에 날씨가 직접 언급되지 않았지만 우산이라는 도구의 용도에 대한 배경지식을 활용해 추론합니다."
      }
    ]
  },
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "3단원: 글쓰기",
    conceptName: "논증의 구조",
    checkType: "self-check",
    studyMethod: "논술문 구조 분석",
    predictedScore: 2,
    questions: [
      {
        difficulty: "하",
        prompt: "논증에서 증명하려는 결론을 무엇이라고 하나요?",
        format: "multiple-choice",
        options: ["전제", "주장", "근거", "반론"],
        answerKey: "주장",
        explanation: "논증에서 증명하려는 결론을 주장(논제)이라고 합니다."
      },
      {
        difficulty: "중",
        prompt: "주장을 뒷받침하기 위해 제시하는 이유나 사실을 무엇이라고 하나요?",
        format: "short-answer",
        answerKey: "근거 또는 전제",
        explanation: "근거(전제)는 주장을 뒷받침하기 위해 제시하는 이유나 사실입니다."
      },
      {
        difficulty: "상",
        prompt: "'모든 학생은 공부를 해야 한다. 철수는 학생이다. 따라서 철수는 공부를 해야 한다.' 이 논증에서 대전제, 소전제, 결론을 구분하세요.",
        format: "short-answer",
        answerKey: "대전제: 모든 학생은 공부를 해야 한다, 소전제: 철수는 학생이다, 결론: 철수는 공부를 해야 한다",
        explanation: "삼단논법에서 대전제는 일반적 진술, 소전제는 특수한 진술, 결론은 이로부터 도출된 판단입니다."
      }
    ]
  },
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "4단원: 문학의 이해",
    conceptName: "시의 운율",
    checkType: "quiz",
    studyMethod: "시 작품 낭독 + 분석",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "시에서 소리의 반복으로 생기는 음악적 효과를 무엇이라고 하나요?",
        format: "multiple-choice",
        options: ["심상", "운율", "비유", "화자"],
        answerKey: "운율",
        explanation: "운율은 소리의 규칙적 반복으로 생기는 음악적 효과입니다."
      },
      {
        difficulty: "중",
        prompt: "3음보, 4음보처럼 일정한 음절 수의 반복으로 나타나는 운율을 무엇이라고 하나요?",
        format: "short-answer",
        answerKey: "음수율 또는 음보율",
        explanation: "음수율(음보율)은 일정한 음절 수나 음보가 반복되어 나타나는 운율입니다."
      },
      {
        difficulty: "상",
        prompt: "'산에는 꽃 피네 / 꽃이 피네 / 갈 봄 여름 없이 / 꽃이 피네'에서 나타나는 운율의 특징을 분석하세요.",
        format: "short-answer",
        answerKey: "꽃이 피네의 반복을 통한 후렴구 효과, 3음보 율격이 나타남",
        explanation: "김소월의 '산유화'에서 '꽃이 피네'의 반복과 3음보의 율격이 음악적 효과를 만듭니다."
      }
    ]
  },

  // 수학 (Math)
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "1단원: 다항식",
    conceptName: "다항식의 덧셈과 뺄셈",
    checkType: "practice",
    studyMethod: "공식 암기 + 문제 풀이",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "(3x + 2) + (2x - 1)을 계산하세요.",
        format: "short-answer",
        answerKey: "5x + 1",
        explanation: "동류항끼리 계산: 3x + 2x = 5x, 2 + (-1) = 1"
      },
      {
        difficulty: "중",
        prompt: "(x² + 3x - 2) - (2x² - x + 4)를 계산하세요.",
        format: "short-answer",
        answerKey: "-x² + 4x - 6",
        explanation: "괄호를 풀면 x² + 3x - 2 - 2x² + x - 4 = -x² + 4x - 6"
      },
      {
        difficulty: "상",
        prompt: "A = 2x² - 3x + 1, B = x² + 2x - 3일 때, 2A - 3B를 계산하세요.",
        format: "short-answer",
        answerKey: "x² - 12x + 11",
        explanation: "2A = 4x² - 6x + 2, 3B = 3x² + 6x - 9, 2A - 3B = x² - 12x + 11"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "1단원: 다항식",
    conceptName: "다항식의 곱셈",
    checkType: "quiz",
    studyMethod: "전개 공식 연습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "(x + 2)(x + 3)을 전개하세요.",
        format: "short-answer",
        answerKey: "x² + 5x + 6",
        explanation: "분배법칙: x² + 3x + 2x + 6 = x² + 5x + 6"
      },
      {
        difficulty: "중",
        prompt: "(2x - 3)²을 전개하세요.",
        format: "short-answer",
        answerKey: "4x² - 12x + 9",
        explanation: "(a-b)² = a² - 2ab + b² 공식 적용: 4x² - 12x + 9"
      },
      {
        difficulty: "상",
        prompt: "(x + 1)(x + 2)(x + 3)을 전개하세요.",
        format: "short-answer",
        answerKey: "x³ + 6x² + 11x + 6",
        explanation: "(x + 1)(x² + 5x + 6) = x³ + 5x² + 6x + x² + 5x + 6 = x³ + 6x² + 11x + 6"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "2단원: 인수분해",
    conceptName: "인수분해 공식",
    checkType: "practice",
    studyMethod: "공식 카드 학습 + 반복 연습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "x² + 4x + 4를 인수분해하세요.",
        format: "short-answer",
        answerKey: "(x + 2)²",
        explanation: "a² + 2ab + b² = (a + b)² 공식 적용"
      },
      {
        difficulty: "중",
        prompt: "x² - 9를 인수분해하세요.",
        format: "short-answer",
        answerKey: "(x + 3)(x - 3)",
        explanation: "a² - b² = (a + b)(a - b) 공식 적용"
      },
      {
        difficulty: "상",
        prompt: "x⁴ - 16을 완전히 인수분해하세요.",
        format: "short-answer",
        answerKey: "(x² + 4)(x + 2)(x - 2)",
        explanation: "x⁴ - 16 = (x² + 4)(x² - 4) = (x² + 4)(x + 2)(x - 2)"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "3단원: 복소수",
    conceptName: "허수단위 i",
    checkType: "self-check",
    studyMethod: "개념 정리 + 예제 풀이",
    predictedScore: 2,
    questions: [
      {
        difficulty: "하",
        prompt: "i²의 값은?",
        format: "multiple-choice",
        options: ["1", "-1", "i", "-i"],
        answerKey: "-1",
        explanation: "허수단위 i는 i² = -1을 만족하는 수입니다."
      },
      {
        difficulty: "중",
        prompt: "i³의 값을 구하세요.",
        format: "short-answer",
        answerKey: "-i",
        explanation: "i³ = i² × i = -1 × i = -i"
      },
      {
        difficulty: "상",
        prompt: "i + i² + i³ + i⁴ + ... + i¹⁰⁰의 값을 구하세요.",
        format: "short-answer",
        answerKey: "0",
        explanation: "i, -1, -i, 1이 주기적으로 반복되고 합이 0이 됨. 100 = 25 × 4이므로 답은 0"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "4단원: 이차방정식",
    conceptName: "근의 공식",
    checkType: "quiz",
    studyMethod: "공식 유도 이해 + 적용 연습",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "이차방정식 ax² + bx + c = 0의 근의 공식에서 판별식 D는?",
        format: "multiple-choice",
        options: ["b² - 4ac", "b² + 4ac", "4ac - b²", "2a"],
        answerKey: "b² - 4ac",
        explanation: "판별식 D = b² - 4ac"
      },
      {
        difficulty: "중",
        prompt: "x² - 5x + 6 = 0을 근의 공식으로 풀어 두 근을 구하세요.",
        format: "short-answer",
        answerKey: "x = 2 또는 x = 3",
        explanation: "D = 25 - 24 = 1, x = (5 ± 1)/2 = 3 또는 2"
      },
      {
        difficulty: "상",
        prompt: "이차방정식 x² - 2kx + k + 2 = 0이 서로 다른 두 실근을 가지려면 k의 범위를 구하세요.",
        format: "short-answer",
        answerKey: "k < -1 또는 k > 2",
        explanation: "D = 4k² - 4(k + 2) > 0, k² - k - 2 > 0, (k + 1)(k - 2) > 0"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "5단원: 이차함수",
    conceptName: "이차함수의 그래프",
    checkType: "practice",
    studyMethod: "그래프 그리기 + 성질 분석",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "y = x²의 그래프 모양은?",
        format: "multiple-choice",
        options: ["위로 볼록한 포물선", "아래로 볼록한 포물선", "직선", "원"],
        answerKey: "아래로 볼록한 포물선",
        explanation: "x²의 계수가 양수이면 아래로 볼록한 포물선입니다."
      },
      {
        difficulty: "중",
        prompt: "y = (x - 2)² + 3의 꼭짓점의 좌표를 구하세요.",
        format: "short-answer",
        answerKey: "(2, 3)",
        explanation: "y = (x - p)² + q 형태에서 꼭짓점은 (p, q)"
      },
      {
        difficulty: "상",
        prompt: "이차함수 y = -2x² + 8x - 5를 y = a(x - p)² + q 꼴로 변환하고 최댓값을 구하세요.",
        format: "short-answer",
        answerKey: "y = -2(x - 2)² + 3, 최댓값: 3",
        explanation: "y = -2(x² - 4x) - 5 = -2(x - 2)² + 8 - 5 = -2(x - 2)² + 3"
      }
    ]
  },

  // 영어 (English)
  {
    subjectId: "english",
    subjectName: "영어",
    chapter: "Lesson 1: New Beginnings",
    conceptName: "현재시제 (Present Tense)",
    checkType: "quiz",
    studyMethod: "문법 정리 + 영작 연습",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "다음 중 현재시제가 올바르게 사용된 문장은?",
        format: "multiple-choice",
        options: ["She go to school every day.", "She goes to school every day.", "She going to school every day.", "She went to school every day."],
        answerKey: "She goes to school every day.",
        explanation: "3인칭 단수 현재시제에서 동사에 -s를 붙입니다."
      },
      {
        difficulty: "중",
        prompt: "Water (boil) at 100 degrees Celsius. 빈칸에 알맞은 형태를 쓰세요.",
        format: "short-answer",
        answerKey: "boils",
        explanation: "과학적 사실이나 진리를 나타낼 때 현재시제를 사용합니다."
      },
      {
        difficulty: "상",
        prompt: "'그녀는 매일 아침 6시에 일어나서 운동을 한다'를 영어로 쓰세요.",
        format: "short-answer",
        answerKey: "She gets up at 6 o'clock every morning and exercises.",
        explanation: "반복적인 습관을 나타내는 현재시제 문장"
      }
    ]
  },
  {
    subjectId: "english",
    subjectName: "영어",
    chapter: "Lesson 2: Dreams and Goals",
    conceptName: "현재완료 (Present Perfect)",
    checkType: "practice",
    studyMethod: "용법별 예문 학습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "현재완료의 형태로 올바른 것은?",
        format: "multiple-choice",
        options: ["have + 과거분사", "had + 과거분사", "will + 동사원형", "be + 현재분사"],
        answerKey: "have + 과거분사",
        explanation: "현재완료는 have/has + 과거분사 형태입니다."
      },
      {
        difficulty: "중",
        prompt: "I (live) in Seoul for 10 years. 빈칸에 알맞은 형태를 쓰세요.",
        format: "short-answer",
        answerKey: "have lived",
        explanation: "과거부터 현재까지 계속된 상태를 나타내는 현재완료 계속 용법"
      },
      {
        difficulty: "상",
        prompt: "현재완료(경험)와 과거시제의 차이를 설명하고 각각 예문을 하나씩 쓰세요.",
        format: "short-answer",
        answerKey: "현재완료(경험)는 과거의 경험이 현재와 연결됨을 강조, 과거시제는 특정 과거 시점을 강조. 예: I have been to Japan. / I went to Japan last year.",
        explanation: "현재완료는 과거와 현재의 연결을, 과거시제는 과거의 특정 시점을 강조합니다."
      }
    ]
  },
  {
    subjectId: "english",
    subjectName: "영어",
    chapter: "Lesson 3: Culture and Society",
    conceptName: "관계대명사 (Relative Pronouns)",
    checkType: "quiz",
    studyMethod: "문장 결합 연습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "사람을 선행사로 할 때 사용하는 관계대명사는?",
        format: "multiple-choice",
        options: ["which", "who", "what", "whose"],
        answerKey: "who",
        explanation: "사람이 선행사일 때 주격/목적격으로 who를 사용합니다."
      },
      {
        difficulty: "중",
        prompt: "The book (  ) I read yesterday was interesting. 빈칸에 알맞은 관계대명사를 쓰세요.",
        format: "short-answer",
        answerKey: "which 또는 that",
        explanation: "사물이 선행사이고 목적격이므로 which 또는 that 사용"
      },
      {
        difficulty: "상",
        prompt: "'나는 어제 만난 그 소녀를 기억한다'를 관계대명사를 사용해 영작하세요.",
        format: "short-answer",
        answerKey: "I remember the girl who(m) I met yesterday.",
        explanation: "the girl(선행사) + who/whom(관계대명사, 목적격) + I met yesterday"
      }
    ]
  },
  {
    subjectId: "english",
    subjectName: "영어",
    chapter: "Lesson 4: Technology",
    conceptName: "수동태 (Passive Voice)",
    checkType: "self-check",
    studyMethod: "능동태-수동태 변환 연습",
    predictedScore: 2,
    questions: [
      {
        difficulty: "하",
        prompt: "수동태의 기본 형태는?",
        format: "multiple-choice",
        options: ["be + 과거분사", "have + 과거분사", "be + 현재분사", "do + 동사원형"],
        answerKey: "be + 과거분사",
        explanation: "수동태는 be동사 + 과거분사 형태입니다."
      },
      {
        difficulty: "중",
        prompt: "They built this bridge in 1990.을 수동태로 바꾸세요.",
        format: "short-answer",
        answerKey: "This bridge was built in 1990.",
        explanation: "목적어를 주어로, 동사를 be + p.p.로, 원래 주어는 by + 행위자 (생략 가능)"
      },
      {
        difficulty: "상",
        prompt: "English is spoken by many people around the world.에서 수동태가 사용된 이유를 설명하세요.",
        format: "short-answer",
        answerKey: "행위자(많은 사람들)보다 영어라는 언어가 더 중요한 정보이기 때문에 주어로 내세움",
        explanation: "수동태는 행위의 대상을 강조하거나 행위자가 불분명/중요하지 않을 때 사용"
      }
    ]
  },
  {
    subjectId: "english",
    subjectName: "영어",
    chapter: "Lesson 5: Environment",
    conceptName: "to부정사와 동명사",
    checkType: "practice",
    studyMethod: "동사별 용법 정리",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "I want (study) English. 빈칸에 알맞은 형태는?",
        format: "multiple-choice",
        options: ["study", "to study", "studying", "studied"],
        answerKey: "to study",
        explanation: "want는 to부정사를 목적어로 취합니다."
      },
      {
        difficulty: "중",
        prompt: "enjoy, finish, mind는 목적어로 무엇을 취하나요?",
        format: "short-answer",
        answerKey: "동명사 (V-ing)",
        explanation: "enjoy, finish, mind 등은 동명사만 목적어로 취합니다."
      },
      {
        difficulty: "상",
        prompt: "remember to do와 remember doing의 의미 차이를 설명하세요.",
        format: "short-answer",
        answerKey: "remember to do: (앞으로) ~할 것을 기억하다, remember doing: (과거에) ~했던 것을 기억하다",
        explanation: "to부정사는 미래 지향적, 동명사는 과거 지향적 의미를 갖습니다."
      }
    ]
  },

  // 한국사 (Korean History)
  {
    subjectId: "korean-history",
    subjectName: "한국사",
    chapter: "1단원: 선사시대와 고조선",
    conceptName: "선사시대의 특징",
    checkType: "self-check",
    studyMethod: "시대별 특징 비교표 작성",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "뗀석기를 사용한 시대는?",
        format: "multiple-choice",
        options: ["구석기 시대", "신석기 시대", "청동기 시대", "철기 시대"],
        answerKey: "구석기 시대",
        explanation: "구석기 시대에는 돌을 깨서 만든 뗀석기를 사용했습니다."
      },
      {
        difficulty: "중",
        prompt: "신석기 시대를 대표하는 토기의 이름을 쓰세요.",
        format: "short-answer",
        answerKey: "빗살무늬 토기",
        explanation: "신석기 시대에는 빗살무늬 토기를 제작하여 식량을 저장했습니다."
      },
      {
        difficulty: "상",
        prompt: "신석기 시대에 농경이 시작되면서 나타난 사회적 변화를 2가지 이상 서술하세요.",
        format: "short-answer",
        answerKey: "정착 생활 시작, 식량 잉여 발생, 빈부 격차 발생, 사유 재산 관념 등장",
        explanation: "농경으로 정착하게 되면서 사회가 복잡해지고 불평등이 시작되었습니다."
      }
    ]
  },
  {
    subjectId: "korean-history",
    subjectName: "한국사",
    chapter: "1단원: 삼국시대",
    conceptName: "삼국의 성립과 발전",
    checkType: "quiz",
    studyMethod: "삼국 비교 연표 작성",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "삼국 중 가장 먼저 전성기를 맞이한 나라는?",
        format: "multiple-choice",
        options: ["고구려", "백제", "신라", "가야"],
        answerKey: "백제",
        explanation: "백제는 4세기 근초고왕 때 전성기를 맞이했습니다."
      },
      {
        difficulty: "중",
        prompt: "신라가 한강 유역을 차지한 왕의 이름을 쓰세요.",
        format: "short-answer",
        answerKey: "진흥왕",
        explanation: "진흥왕은 6세기 한강 유역을 차지하고 순수비를 세웠습니다."
      },
      {
        difficulty: "상",
        prompt: "삼국 간의 경쟁에서 신라가 최종적으로 승리할 수 있었던 요인을 3가지 서술하세요.",
        format: "short-answer",
        answerKey: "한강 유역 확보로 경제력 증대, 당나라와의 동맹, 화랑도를 통한 인재 양성 등",
        explanation: "지리적 이점, 외교 전략, 내부 결속력이 신라 삼국통일의 핵심 요인입니다."
      }
    ]
  },
  {
    subjectId: "korean-history",
    subjectName: "한국사",
    chapter: "2단원: 고려시대",
    conceptName: "고려의 통치체제",
    checkType: "practice",
    studyMethod: "고려 관제 도표 학습",
    predictedScore: 2,
    questions: [
      {
        difficulty: "하",
        prompt: "고려 중앙 정치의 최고 기관은?",
        format: "multiple-choice",
        options: ["중서문하성", "상서성", "어사대", "삼사"],
        answerKey: "중서문하성",
        explanation: "중서문하성은 문하시중이 이끄는 최고 정치 기관입니다."
      },
      {
        difficulty: "중",
        prompt: "고려의 독자적인 관리 임용 제도의 이름을 쓰세요.",
        format: "short-answer",
        answerKey: "과거제",
        explanation: "고려는 광종 때 과거제를 도입하여 유능한 인재를 등용했습니다."
      },
      {
        difficulty: "상",
        prompt: "고려의 중앙 집권 체제가 신라와 비교하여 발전한 점을 구체적으로 서술하세요.",
        format: "short-answer",
        answerKey: "2성 6부제로 정무와 행정 분리, 과거제로 능력 중심 관리 등용, 지방관 파견 확대",
        explanation: "고려는 당의 제도를 참고하면서도 독자적인 통치 체제를 구축했습니다."
      }
    ]
  },
  {
    subjectId: "korean-history",
    subjectName: "한국사",
    chapter: "3단원: 조선시대",
    conceptName: "조선의 건국과 통치체제",
    checkType: "self-check",
    studyMethod: "조선 통치기구 관계도 학습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "조선 건국의 중심 세력은?",
        format: "multiple-choice",
        options: ["호족", "신진사대부", "문벌귀족", "진골귀족"],
        answerKey: "신진사대부",
        explanation: "고려 말 신진사대부가 이성계와 함께 조선을 건국했습니다."
      },
      {
        difficulty: "중",
        prompt: "조선의 최고 의결 기관의 이름을 쓰세요.",
        format: "short-answer",
        answerKey: "의정부",
        explanation: "의정부는 영의정, 좌의정, 우의정이 국정을 논의하는 기관입니다."
      },
      {
        difficulty: "상",
        prompt: "조선 초기 6조 직계제와 의정부 서사제의 차이점을 권력 분배 관점에서 설명하세요.",
        format: "short-answer",
        answerKey: "6조 직계제는 왕이 6조를 직접 관할하여 왕권 강화, 의정부 서사제는 의정부가 6조를 통할하여 신권 강화",
        explanation: "두 제도는 왕권과 신권의 균형에 따라 번갈아 시행되었습니다."
      }
    ]
  },
  {
    subjectId: "korean-history",
    subjectName: "한국사",
    chapter: "4단원: 근대",
    conceptName: "개항과 근대화 운동",
    checkType: "quiz",
    studyMethod: "개화파 vs 위정척사파 비교",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "1876년 일본과 맺은 조약의 이름은?",
        format: "multiple-choice",
        options: ["강화도 조약", "제물포 조약", "한일 의정서", "을사늑약"],
        answerKey: "강화도 조약",
        explanation: "강화도 조약(병자수호조약)은 조선 최초의 근대적 조약입니다."
      },
      {
        difficulty: "중",
        prompt: "동학농민운동의 주요 요구 사항 중 하나를 쓰세요.",
        format: "short-answer",
        answerKey: "탐관오리 처벌, 신분제 폐지, 토지 균분, 외세 배척 등",
        explanation: "동학농민운동은 반봉건, 반외세 성격을 가진 농민 운동입니다."
      },
      {
        difficulty: "상",
        prompt: "갑오개혁의 의의와 한계를 각각 2가지씩 서술하세요.",
        format: "short-answer",
        answerKey: "의의: 신분제 폐지, 근대적 제도 도입 / 한계: 일본의 간섭 하에 진행, 지주제 유지",
        explanation: "갑오개혁은 근대화의 계기였지만 자주성이 부족했습니다."
      }
    ]
  },

  // 통합사회 (Integrated Social Studies)
  {
    subjectId: "social-studies",
    subjectName: "통합사회",
    chapter: "1단원: 인간과 자연환경",
    conceptName: "지구적 환경 문제",
    checkType: "self-check",
    studyMethod: "환경 문제 사례 조사",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "온실가스 배출로 인한 지구의 평균 기온 상승 현상을 무엇이라 하나요?",
        format: "multiple-choice",
        options: ["오존층 파괴", "지구 온난화", "산성비", "사막화"],
        answerKey: "지구 온난화",
        explanation: "지구 온난화는 온실가스 증가로 인한 기온 상승 현상입니다."
      },
      {
        difficulty: "중",
        prompt: "지구 온난화를 일으키는 대표적인 온실가스 2가지를 쓰세요.",
        format: "short-answer",
        answerKey: "이산화탄소(CO₂), 메탄(CH₄)",
        explanation: "이산화탄소와 메탄이 주요 온실가스입니다."
      },
      {
        difficulty: "상",
        prompt: "기후 변화에 대응하기 위한 국제적 노력(파리 협정)의 핵심 내용과 한계를 설명하세요.",
        format: "short-answer",
        answerKey: "핵심: 산업화 이전 대비 1.5~2℃ 상승 억제 목표, 각국 자발적 감축 / 한계: 강제력 부족, 개도국-선진국 갈등",
        explanation: "파리 협정은 기후 변화 대응의 중요한 진전이지만 실효성 문제가 있습니다."
      }
    ]
  },
  {
    subjectId: "social-studies",
    subjectName: "통합사회",
    chapter: "2단원: 인권과 정의",
    conceptName: "인권의 의미와 발전",
    checkType: "quiz",
    studyMethod: "인권 선언문 분석",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "모든 인간이 태어날 때부터 가지는 권리를 무엇이라 하나요?",
        format: "multiple-choice",
        options: ["자연권", "시민권", "참정권", "청구권"],
        answerKey: "자연권",
        explanation: "자연권은 인간이 태어날 때부터 가지는 천부적 권리입니다."
      },
      {
        difficulty: "중",
        prompt: "세계인권선언이 채택된 연도와 기관을 쓰세요.",
        format: "short-answer",
        answerKey: "1948년, 유엔(UN)",
        explanation: "1948년 유엔 총회에서 세계인권선언이 채택되었습니다."
      },
      {
        difficulty: "상",
        prompt: "1세대 인권(자유권)과 2세대 인권(사회권)의 차이를 국가의 역할 관점에서 설명하세요.",
        format: "short-answer",
        answerKey: "자유권: 국가 권력으로부터의 자유(소극적 권리), 사회권: 국가에 대해 보장을 요구할 권리(적극적 권리)",
        explanation: "자유권은 국가의 불간섭, 사회권은 국가의 적극적 개입을 요구합니다."
      }
    ]
  },

  // 통합과학 (Integrated Science)
  {
    subjectId: "science",
    subjectName: "통합과학",
    chapter: "1단원: 물질과 규칙성",
    conceptName: "원자의 구조",
    checkType: "practice",
    studyMethod: "원자 모형 그리기 + 개념 정리",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "원자의 중심에 있는 (+)전하를 띤 입자는?",
        format: "multiple-choice",
        options: ["전자", "양성자", "중성자", "원자핵"],
        answerKey: "양성자",
        explanation: "양성자는 원자핵 안에 있는 (+)전하를 띤 입자입니다."
      },
      {
        difficulty: "중",
        prompt: "원자 번호가 8인 산소 원자의 양성자, 전자 수를 각각 쓰세요.",
        format: "short-answer",
        answerKey: "양성자: 8개, 전자: 8개",
        explanation: "원자 번호 = 양성자 수 = 전자 수 (중성 원자)"
      },
      {
        difficulty: "상",
        prompt: "동위원소의 정의를 쓰고, 탄소-12와 탄소-14의 차이점을 설명하세요.",
        format: "short-answer",
        answerKey: "동위원소: 양성자 수는 같지만 중성자 수가 다른 원소. 탄소-12는 중성자 6개, 탄소-14는 중성자 8개",
        explanation: "동위원소는 화학적 성질은 같지만 질량이 다릅니다."
      }
    ]
  },
  {
    subjectId: "science",
    subjectName: "통합과학",
    chapter: "2단원: 시스템과 상호작용",
    conceptName: "지구 시스템의 구성",
    checkType: "self-check",
    studyMethod: "지구 시스템 상호작용 도표 작성",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "지구 시스템을 구성하는 4개의 권이 아닌 것은?",
        format: "multiple-choice",
        options: ["기권", "수권", "지권", "우주권"],
        answerKey: "우주권",
        explanation: "지구 시스템은 기권, 수권, 지권, 생물권으로 구성됩니다."
      },
      {
        difficulty: "중",
        prompt: "광합성은 어떤 권과 어떤 권의 상호작용인지 쓰세요.",
        format: "short-answer",
        answerKey: "기권과 생물권",
        explanation: "식물(생물권)이 이산화탄소(기권)를 흡수하여 광합성"
      },
      {
        difficulty: "상",
        prompt: "화산 폭발이 지구 시스템의 각 권에 미치는 영향을 설명하세요.",
        format: "short-answer",
        answerKey: "기권: 화산재, 가스 배출로 대기 오염 / 수권: 산성비 유발 / 지권: 지형 변화 / 생물권: 생태계 파괴",
        explanation: "화산 폭발은 지구 시스템 전체에 영향을 미칩니다."
      }
    ]
  },
  {
    subjectId: "science",
    subjectName: "통합과학",
    chapter: "3단원: 변화와 다양성",
    conceptName: "생명의 진화",
    checkType: "quiz",
    studyMethod: "진화 증거 자료 분석",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "자연선택설을 주장한 과학자는?",
        format: "multiple-choice",
        options: ["멘델", "다윈", "라마르크", "왓슨"],
        answerKey: "다윈",
        explanation: "다윈은 자연선택에 의한 진화론을 주장했습니다."
      },
      {
        difficulty: "중",
        prompt: "상동 기관의 예를 하나 들고 설명하세요.",
        format: "short-answer",
        answerKey: "사람의 팔, 고래의 앞지느러미, 박쥐의 날개 - 기원은 같지만 기능이 다른 기관",
        explanation: "상동 기관은 공통 조상에서 유래했음을 보여주는 증거입니다."
      },
      {
        difficulty: "상",
        prompt: "자연선택의 조건 3가지를 설명하고, 항생제 내성 세균의 출현을 이 조건에 적용해 설명하세요.",
        format: "short-answer",
        answerKey: "조건: 변이, 유전, 선택압 / 세균 집단 내 변이 존재 → 항생제(선택압)에서 내성 개체 생존 → 내성 유전자 다음 세대 전달",
        explanation: "항생제 내성은 자연선택의 대표적인 예입니다."
      }
    ]
  },

  // 추가 과목들
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "6단원: 방정식",
    conceptName: "삼차방정식과 사차방정식",
    checkType: "practice",
    studyMethod: "인수분해를 이용한 풀이",
    predictedScore: 2,
    questions: [
      {
        difficulty: "하",
        prompt: "x³ - x = 0의 해를 구하세요.",
        format: "short-answer",
        answerKey: "x = 0, 1, -1",
        explanation: "x(x² - 1) = x(x+1)(x-1) = 0"
      },
      {
        difficulty: "중",
        prompt: "x³ - 6x² + 11x - 6 = 0에서 x = 1이 해임을 이용해 다른 해를 구하세요.",
        format: "short-answer",
        answerKey: "x = 1, 2, 3",
        explanation: "(x-1)(x² - 5x + 6) = (x-1)(x-2)(x-3) = 0"
      },
      {
        difficulty: "상",
        prompt: "x⁴ - 5x² + 4 = 0을 풀어 모든 해를 구하세요.",
        format: "short-answer",
        answerKey: "x = ±1, ±2",
        explanation: "x² = t로 치환하면 t² - 5t + 4 = (t-1)(t-4) = 0, t = 1, 4"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "7단원: 부등식",
    conceptName: "이차부등식",
    checkType: "quiz",
    studyMethod: "그래프와 연계한 풀이 연습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "x² - 4 > 0의 해를 구하세요.",
        format: "short-answer",
        answerKey: "x < -2 또는 x > 2",
        explanation: "(x+2)(x-2) > 0이므로 두 근 밖의 범위"
      },
      {
        difficulty: "중",
        prompt: "x² - 5x + 6 ≤ 0의 해를 구하세요.",
        format: "short-answer",
        answerKey: "2 ≤ x ≤ 3",
        explanation: "(x-2)(x-3) ≤ 0이므로 두 근 사이의 범위"
      },
      {
        difficulty: "상",
        prompt: "모든 실수 x에 대해 x² + ax + a + 3 > 0이 성립하도록 하는 a의 범위를 구하세요.",
        format: "short-answer",
        answerKey: "-2 < a < 6",
        explanation: "판별식 D = a² - 4(a+3) < 0, a² - 4a - 12 < 0, (a+2)(a-6) < 0"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "8단원: 도형의 방정식",
    conceptName: "직선의 방정식",
    checkType: "practice",
    studyMethod: "좌표평면에 직선 그리기 연습",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "기울기가 2이고 y절편이 3인 직선의 방정식을 쓰세요.",
        format: "short-answer",
        answerKey: "y = 2x + 3",
        explanation: "y = mx + n 형태에서 m = 2, n = 3"
      },
      {
        difficulty: "중",
        prompt: "두 점 (1, 2)와 (3, 6)을 지나는 직선의 방정식을 구하세요.",
        format: "short-answer",
        answerKey: "y = 2x",
        explanation: "기울기 = (6-2)/(3-1) = 2, 점 (1,2)를 대입하면 y = 2x"
      },
      {
        difficulty: "상",
        prompt: "점 (2, 3)에서 직선 3x + 4y - 1 = 0까지의 거리를 구하세요.",
        format: "short-answer",
        answerKey: "17/5",
        explanation: "거리 = |3(2) + 4(3) - 1| / √(9+16) = |17| / 5 = 17/5"
      }
    ]
  },
  {
    subjectId: "math",
    subjectName: "수학",
    chapter: "9단원: 원의 방정식",
    conceptName: "원의 방정식",
    checkType: "self-check",
    studyMethod: "원의 표준형과 일반형 변환 연습",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "중심이 (2, 3)이고 반지름이 5인 원의 방정식을 쓰세요.",
        format: "short-answer",
        answerKey: "(x-2)² + (y-3)² = 25",
        explanation: "(x-a)² + (y-b)² = r² 형태"
      },
      {
        difficulty: "중",
        prompt: "x² + y² - 4x + 6y - 3 = 0의 중심과 반지름을 구하세요.",
        format: "short-answer",
        answerKey: "중심: (2, -3), 반지름: 4",
        explanation: "(x-2)² + (y+3)² = 4 + 9 + 3 = 16"
      },
      {
        difficulty: "상",
        prompt: "원 x² + y² = 25와 직선 y = x + 1의 교점의 좌표를 구하세요.",
        format: "short-answer",
        answerKey: "(3, 4), (-4, -3)",
        explanation: "x² + (x+1)² = 25, 2x² + 2x - 24 = 0, x = 3 또는 -4"
      }
    ]
  },
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "5단원: 소설의 이해",
    conceptName: "소설의 서술 시점",
    checkType: "practice",
    studyMethod: "작품별 시점 분석",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "'나'가 이야기를 전달하는 서술 시점은?",
        format: "multiple-choice",
        options: ["1인칭 시점", "3인칭 전지적 시점", "3인칭 관찰자 시점", "2인칭 시점"],
        answerKey: "1인칭 시점",
        explanation: "1인칭 시점은 '나'가 서술자가 되어 이야기를 전달합니다."
      },
      {
        difficulty: "중",
        prompt: "서술자가 등장인물의 내면까지 모두 알고 서술하는 시점을 쓰세요.",
        format: "short-answer",
        answerKey: "3인칭 전지적 작가 시점",
        explanation: "전지적 작가 시점에서 서술자는 신처럼 모든 것을 알고 있습니다."
      },
      {
        difficulty: "상",
        prompt: "1인칭 주인공 시점과 1인칭 관찰자 시점의 차이를 설명하고, 각각의 예시 작품을 하나씩 드세요.",
        format: "short-answer",
        answerKey: "주인공 시점: 나가 주인공(예: 홍길동전), 관찰자 시점: 나가 조연으로서 주인공 관찰(예: 어린 왕자)",
        explanation: "같은 1인칭이라도 서술자의 역할에 따라 효과가 다릅니다."
      }
    ]
  },
  {
    subjectId: "korean",
    subjectName: "국어",
    chapter: "6단원: 비유와 상징",
    conceptName: "시의 비유법",
    checkType: "quiz",
    studyMethod: "시 작품 비유 표현 찾기",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "'내 마음은 호수요'에서 사용된 비유법은?",
        format: "multiple-choice",
        options: ["직유법", "은유법", "의인법", "활유법"],
        answerKey: "은유법",
        explanation: "'A는 B다' 형태로 원관념과 보조관념을 직접 연결하는 은유법"
      },
      {
        difficulty: "중",
        prompt: "직유법에서 주로 사용되는 연결어 3가지를 쓰세요.",
        format: "short-answer",
        answerKey: "같이, 처럼, 듯이",
        explanation: "직유법은 '~같이', '~처럼', '~듯이' 등의 연결어를 사용합니다."
      },
      {
        difficulty: "상",
        prompt: "'나뭇잎들이 손뼉을 치며 환영했다'에서 사용된 비유법과 그 효과를 설명하세요.",
        format: "short-answer",
        answerKey: "의인법 - 나뭇잎에 사람의 행동을 부여하여 생동감과 친근감을 줌",
        explanation: "의인법은 무생물이나 동식물에 사람의 특성을 부여하는 표현법입니다."
      }
    ]
  },
  {
    subjectId: "english",
    subjectName: "영어",
    chapter: "Lesson 6: Communication",
    conceptName: "가정법 (Subjunctive Mood)",
    checkType: "practice",
    studyMethod: "가정법 공식 암기 + 문장 변환 연습",
    predictedScore: 2,
    questions: [
      {
        difficulty: "하",
        prompt: "가정법 과거에서 be동사의 형태는?",
        format: "multiple-choice",
        options: ["was", "were", "is", "be"],
        answerKey: "were",
        explanation: "가정법 과거에서 be동사는 인칭에 관계없이 were를 사용합니다."
      },
      {
        difficulty: "중",
        prompt: "If I (have) more time, I would travel around the world. 빈칸에 알맞은 형태를 쓰세요.",
        format: "short-answer",
        answerKey: "had",
        explanation: "가정법 과거: If + 주어 + 과거형, 주어 + would + 동사원형"
      },
      {
        difficulty: "상",
        prompt: "'내가 그때 그 일을 알았더라면, 너를 도왔을 텐데'를 가정법을 사용해 영작하세요.",
        format: "short-answer",
        answerKey: "If I had known about it then, I would have helped you.",
        explanation: "가정법 과거완료: If + 주어 + had p.p., 주어 + would have + p.p."
      }
    ]
  },
  {
    subjectId: "science",
    subjectName: "통합과학",
    chapter: "4단원: 환경과 에너지",
    conceptName: "에너지 전환과 보존",
    checkType: "quiz",
    studyMethod: "에너지 전환 사례 정리",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "에너지 보존 법칙에 따르면, 에너지는 어떤 특성을 가지나요?",
        format: "multiple-choice",
        options: ["새로 생성될 수 있다", "완전히 소멸될 수 있다", "형태만 바뀔 뿐 총량은 일정하다", "계속 증가한다"],
        answerKey: "형태만 바뀔 뿐 총량은 일정하다",
        explanation: "에너지는 새로 생성되거나 소멸되지 않고, 형태만 바뀝니다."
      },
      {
        difficulty: "중",
        prompt: "발전소에서 전기 에너지를 얻는 과정에서의 에너지 전환을 순서대로 쓰세요. (화력 발전의 경우)",
        format: "short-answer",
        answerKey: "화학 에너지 → 열에너지 → 운동 에너지 → 전기 에너지",
        explanation: "연료(화학) → 수증기(열) → 터빈(운동) → 발전기(전기)"
      },
      {
        difficulty: "상",
        prompt: "에너지 효율이 100%가 될 수 없는 이유를 열역학 법칙의 관점에서 설명하세요.",
        format: "short-answer",
        answerKey: "열역학 제2법칙에 의해 에너지 전환 시 일부가 반드시 열에너지로 방출되어 사용 불가능한 에너지가 됨",
        explanation: "모든 에너지 전환에서 열 손실이 발생하므로 100% 효율은 불가능합니다."
      }
    ]
  },
  {
    subjectId: "korean-history",
    subjectName: "한국사",
    chapter: "5단원: 일제 강점기",
    conceptName: "일제의 식민 통치",
    checkType: "self-check",
    studyMethod: "시기별 통치 방식 비교",
    predictedScore: 3,
    questions: [
      {
        difficulty: "하",
        prompt: "1910년대 일제의 통치 방식을 무엇이라 하나요?",
        format: "multiple-choice",
        options: ["무단 통치", "문화 통치", "민족 말살 통치", "자치 통치"],
        answerKey: "무단 통치",
        explanation: "1910년대에는 헌병 경찰에 의한 무단 통치가 실시되었습니다."
      },
      {
        difficulty: "중",
        prompt: "3·1 운동 이후 일제가 표방한 통치 방식의 이름을 쓰세요.",
        format: "short-answer",
        answerKey: "문화 통치",
        explanation: "3·1 운동 이후 일제는 표면적으로 문화 통치를 표방했습니다."
      },
      {
        difficulty: "상",
        prompt: "문화 통치가 실제로는 기만적이었던 이유를 3가지 이상 서술하세요.",
        format: "short-answer",
        answerKey: "언론 자유 제한 지속, 친일파 양성, 경찰 수 증가, 고등 경찰 설치, 민족 분열 정책 등",
        explanation: "문화 통치는 형식적 완화일 뿐, 실제 식민 수탈은 강화되었습니다."
      }
    ]
  },
  {
    subjectId: "social-studies",
    subjectName: "통합사회",
    chapter: "3단원: 문화와 다양성",
    conceptName: "문화 상대주의",
    checkType: "quiz",
    studyMethod: "문화 이해 태도 비교 분석",
    predictedScore: 4,
    questions: [
      {
        difficulty: "하",
        prompt: "각 문화를 그 사회의 맥락에서 이해하려는 태도를 무엇이라 하나요?",
        format: "multiple-choice",
        options: ["자문화 중심주의", "문화 상대주의", "문화 사대주의", "극단적 상대주의"],
        answerKey: "문화 상대주의",
        explanation: "문화 상대주의는 문화의 다양성을 인정하고 맥락적으로 이해하는 태도입니다."
      },
      {
        difficulty: "중",
        prompt: "자기 문화가 가장 우월하다고 생각하는 태도를 무엇이라 하나요?",
        format: "short-answer",
        answerKey: "자문화 중심주의 또는 자민족 중심주의",
        explanation: "자문화 중심주의는 다른 문화를 비하하는 문제가 있습니다."
      },
      {
        difficulty: "상",
        prompt: "문화 상대주의의 한계와 이를 보완하기 위한 관점을 설명하세요.",
        format: "short-answer",
        answerKey: "한계: 인권 침해 문화도 정당화 위험 / 보완: 보편적 인권 가치를 바탕으로 한 성찰적 문화 상대주의 필요",
        explanation: "극단적 상대주의를 피하고 보편 인권과 조화를 이루어야 합니다."
      }
    ]
  }
];
