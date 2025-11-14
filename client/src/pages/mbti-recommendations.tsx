import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Brain, Heart, Target, Users, BookOpen, Lightbulb, CheckCircle, AlertCircle } from "lucide-react";

const mbtiDimensions = [
  {
    id: "EI",
    title: "E(외향) vs I(내향)",
    subtitle: "에너지 방향",
    icon: Users,
    types: [
      {
        type: "E",
        name: "외향형 (Extraversion)",
        description: "외부 세계와의 상호작용에서 에너지를 얻는 성향",
        learningPreferences: [
          "토론과 협동 학습을 선호",
          "대면 수업과 그룹 활동 선호",
          "말로 설명하면서 이해",
          "다른 사람과 함께 공부할 때 집중"
        ],
        recommendedStrategies: [
          "스터디 그룹 만들기 - 친구들과 함께 문제를 풀고 토론",
          "친구나 가족에게 배운 내용 설명하기 (인출연습)",
          "온라인 스터디 카페나 도서관처럼 사람이 있는 곳에서 공부",
          "소리 내어 읽기, 녹음해서 들으며 복습하기"
        ],
        cautions: [
          "혼자 집중하는 시간도 필요 - 매일 20분은 조용히 백지 테스트",
          "너무 많은 대화로 시간을 낭비하지 않도록 시간 관리"
        ]
      },
      {
        type: "I",
        name: "내향형 (Introversion)",
        description: "내면 세계에서 에너지를 얻는 성향",
        learningPreferences: [
          "자료 읽기와 개인 작업 선호",
          "온라인 학습과 독서 선호",
          "조용한 환경에서 혼자 깊이 생각",
          "충분한 시간을 두고 정리"
        ],
        recommendedStrategies: [
          "조용한 공간에서 개인 학습 - 도서관 자습실, 조용한 카페",
          "노트 정리와 마인드맵으로 개념 연결하기 (정교화)",
          "온라인 강의, 유튜브 강의 활용",
          "짝 또는 소규모(2-3명) 스터디로 부담 줄이기"
        ],
        cautions: [
          "완전히 고립되지 말고, 주 1회는 다른 사람과 토론",
          "설명하기 연습도 병행 - 인출연습의 강력한 도구"
        ]
      }
    ]
  },
  {
    id: "SN",
    title: "S(감각) vs N(직관)",
    subtitle: "정보 수집",
    icon: Brain,
    types: [
      {
        type: "S",
        name: "감각형 (Sensing)",
        description: "구체적이고 실제적인 정보를 선호하는 성향",
        learningPreferences: [
          "구체적인 예제와 사례 선호",
          "단계별 연습과 반복 선호",
          "현실적이고 실용적인 내용",
          "명확한 지침과 구조"
        ],
        recommendedStrategies: [
          "문제풀이와 예제 위주로 시작 - 구체적 연습 후 원리 정리",
          "단계별 체크리스트 만들기 (자기조절학습)",
          "실제 적용 사례, 실험, 실습 활동 찾기",
          "플래시카드로 용어·공식 암기 후 문제 적용"
        ],
        cautions: [
          "단순 암기에 그치지 말고 '왜?'를 물어보기 (정교화)",
          "여러 개념 간 연결고리 찾는 연습 추가"
        ]
      },
      {
        type: "N",
        name: "직관형 (iNtuition)",
        description: "추상적이고 미래지향적인 정보를 선호하는 성향",
        learningPreferences: [
          "의미와 맥락 중심 선호",
          "큰 그림과 패턴 파악 선호",
          "창의적 글쓰기와 토론 선호",
          "가능성과 새로운 연결 탐구"
        ],
        recommendedStrategies: [
          "개념지도·마인드맵으로 전체 구조 파악 (정교화)",
          "여러 단원·과목 간 연결 찾기",
          "'왜 이런 개념이 필요한가?' 질문하며 의미 찾기",
          "창의적 에세이, 설명문 작성으로 정리"
        ],
        cautions: [
          "구체적 문제풀이·연습도 필수 - 실전에서 적용 연습",
          "디테일을 놓치지 않도록 체크리스트 활용"
        ]
      }
    ]
  },
  {
    id: "TF",
    title: "T(사고) vs F(감정)",
    subtitle: "판단 기준",
    icon: Heart,
    types: [
      {
        type: "T",
        name: "사고형 (Thinking)",
        description: "논리와 객관적 분석을 중시하는 성향",
        learningPreferences: [
          "논리적 구조와 원리 이해",
          "객관적 데이터와 분석",
          "비판적 사고와 토론",
          "효율성과 체계성"
        ],
        recommendedStrategies: [
          "원리·공식의 논리적 흐름 이해 후 문제 풀기",
          "비교표·도식으로 개념 정리 (정교화)",
          "오답 노트로 실수 패턴 분석",
          "효율적 학습 계획 수립 (자기조절학습)"
        ],
        cautions: [
          "완벽주의에 빠져 시작을 미루지 말기",
          "감정적 동기부여도 활용 - 성취감, 보상 설계"
        ]
      },
      {
        type: "F",
        name: "감정형 (Feeling)",
        description: "가치와 관계를 중시하는 성향",
        learningPreferences: [
          "의미와 가치 중심",
          "협력과 조화 추구",
          "개인적 관련성 중요",
          "격려와 피드백 선호"
        ],
        recommendedStrategies: [
          "학습 동기 설계 - '왜 이걸 배우는가?' 의미 찾기",
          "스터디 그룹에서 서로 가르치고 격려하기",
          "관심사·꿈과 연결해서 공부 (개인화)",
          "긍정적 피드백과 작은 성취 축하하기"
        ],
        cautions: [
          "감정에 너무 흔들리지 않도록 루틴 만들기",
          "객관적 자기 평가도 병행 - 오답률, 진척도 확인"
        ]
      }
    ]
  },
  {
    id: "JP",
    title: "J(판단) vs P(인식)",
    subtitle: "생활 양식",
    icon: Target,
    types: [
      {
        type: "J",
        name: "판단형 (Judging)",
        description: "계획적이고 체계적인 생활을 선호하는 성향",
        learningPreferences: [
          "계획과 일정 준수",
          "체크리스트와 마감 관리",
          "구조화된 학습 환경",
          "미리미리 준비하기"
        ],
        recommendedStrategies: [
          "주간 계획표 작성 - 복습 슬롯 먼저 배치 (분산학습)",
          "D-7, D-3, D-1 단계적 복습 플랜",
          "매일 체크리스트로 진척도 확인",
          "프로젝트·과제는 일찍 시작해서 여유 있게 완성"
        ],
        cautions: [
          "계획에 집착해서 스트레스 받지 말기 - 유연성 유지",
          "완벽하게 준비될 때까지 기다리지 말고 일단 시작"
        ]
      },
      {
        type: "P",
        name: "인식형 (Perceiving)",
        description: "융통성 있고 즉흥적인 생활을 선호하는 성향",
        learningPreferences: [
          "유연하고 즉흥적",
          "마감 직전 에너지 폭발",
          "다양한 시도와 탐구",
          "열린 가능성 선호"
        ],
        recommendedStrategies: [
          "짧은 타이머 공부 (25분 집중 + 5분 휴식) 반복",
          "큰 과제를 작은 단위로 쪼개서 마감 여러 개 만들기",
          "즉흥성 활용 - 플래시카드, 퀴즈 게임처럼 가볍게 시작",
          "친구와 약속 잡아서 외부 동기 만들기"
        ],
        cautions: [
          "미루기로 벼락치기하지 않도록 최소 일정 지키기",
          "작은 계획이라도 세우고 시작 - '오늘 할 일 3개'"
        ]
      }
    ]
  }
];

const integrationTips = [
  {
    title: "모든 MBTI에 효과적인 핵심 전략",
    icon: CheckCircle,
    tips: [
      "분산학습: 벼락치기 대신 여러 날에 나누어 반복",
      "인출연습: 다시 읽기보다 머릿속에서 꺼내보기",
      "정교화: '왜?', '어떻게?'를 묻고 연결하기",
      "자기조절: 목표-계획-점검-평가 사이클 돌리기",
      "능동학습: 말하고, 쓰고, 토론하고, 가르치기"
    ]
  },
  {
    title: "MBTI 활용 시 주의사항",
    icon: AlertCircle,
    tips: [
      "MBTI는 '너는 이 방법만 써야 한다'가 아니라 '이런 경향이 있으니 이렇게 적용해보자'는 가이드",
      "타입에 맞춰 공부한다고 성적이 자동으로 오르지 않음 - 검증된 전략 실천이 핵심",
      "약한 부분을 보완하는 전략도 함께 사용 (예: P형도 계획 세우기 연습)",
      "성향은 참고 자료일 뿐, 고정된 틀에 자신을 가두지 말 것",
      "다양한 방법을 시도하고 자신에게 맞는 조합 찾기"
    ]
  }
];

export default function MbtiRecommendations() {
  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="title-mbti-recommendations">
          MBTI 성향별 학습 방법 추천
        </h1>
        <p className="text-muted-foreground">
          MBTI 성향에 따른 학습 선호 패턴을 이해하고, 검증된 학습 전략을 개인 성향에 맞게 적용하는 방법을 안내합니다.
        </p>
      </div>

      <Tabs defaultValue="EI" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6" data-testid="tabs-dimensions">
          {mbtiDimensions.map((dimension) => {
            const Icon = dimension.icon;
            return (
              <TabsTrigger
                key={dimension.id}
                value={dimension.id}
                className="flex flex-col items-center gap-1 py-3"
                data-testid={`tab-${dimension.id}`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs font-semibold">{dimension.title}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {mbtiDimensions.map((dimension) => {
          const Icon = dimension.icon;
          return (
            <TabsContent key={dimension.id} value={dimension.id} className="space-y-4">
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{dimension.title}</h2>
                    <p className="text-muted-foreground text-base">{dimension.subtitle}</p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {dimension.types.map((typeInfo) => (
                  <Card key={typeInfo.type}>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Badge variant="default" className="text-lg px-3 py-1" data-testid={`badge-${typeInfo.type}`}>
                          {typeInfo.type}
                        </Badge>
                        <div>
                          <CardTitle className="text-lg">{typeInfo.name}</CardTitle>
                          <CardDescription className="text-sm">{typeInfo.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="preferences">
                          <AccordionTrigger data-testid={`accordion-preferences-${typeInfo.type}`}>
                            <div className="flex items-center gap-2">
                              <BookOpen className="h-4 w-4" />
                              <span className="font-semibold">학습 선호 패턴</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 mt-2">
                              {typeInfo.learningPreferences.map((pref, idx) => (
                                <li
                                  key={idx}
                                  className="text-sm leading-relaxed flex items-start gap-2"
                                  data-testid={`preference-${typeInfo.type}-${idx}`}
                                >
                                  <span className="text-primary mt-1">•</span>
                                  <span>{pref}</span>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="strategies">
                          <AccordionTrigger data-testid={`accordion-strategies-${typeInfo.type}`}>
                            <div className="flex items-center gap-2">
                              <Lightbulb className="h-4 w-4" />
                              <span className="font-semibold">추천 학습 전략</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 mt-2">
                              {typeInfo.recommendedStrategies.map((strategy, idx) => (
                                <li
                                  key={idx}
                                  className="text-sm leading-relaxed"
                                  data-testid={`strategy-${typeInfo.type}-${idx}`}
                                >
                                  <span className="font-medium text-primary">✓</span> {strategy}
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="cautions">
                          <AccordionTrigger data-testid={`accordion-cautions-${typeInfo.type}`}>
                            <div className="flex items-center gap-2">
                              <AlertCircle className="h-4 w-4" />
                              <span className="font-semibold">주의사항 & 보완 전략</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 mt-2">
                              {typeInfo.cautions.map((caution, idx) => (
                                <li
                                  key={idx}
                                  className="text-sm leading-relaxed text-muted-foreground flex items-start gap-2"
                                  data-testid={`caution-${typeInfo.type}-${idx}`}
                                >
                                  <AlertCircle className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" />
                                  <span>{caution}</span>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>

      <div className="mt-8 space-y-4">
        {integrationTips.map((section, idx) => {
          const Icon = section.icon;
          return (
            <Card key={idx}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{section.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {section.tips.map((tip, tipIdx) => (
                    <li
                      key={tipIdx}
                      className="text-sm leading-relaxed flex items-start gap-2"
                      data-testid={`tip-${idx}-${tipIdx}`}
                    >
                      <span className="text-primary mt-1">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
