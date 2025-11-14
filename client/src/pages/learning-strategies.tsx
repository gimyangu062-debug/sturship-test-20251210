import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Brain, Network, Target, Users } from "lucide-react";

const strategies = [
  {
    id: "spaced",
    title: "분산학습",
    subtitle: "Spaced Practice",
    icon: BookOpen,
    color: "bg-blue-500",
    concept: "한 번에 몰아서 공부(벼락치기)하는 것보다, 여러 날에 나누어 반복할수록 장기기억에 유리한 전략.",
    levels: [
      {
        level: "기초",
        studentGuide: [
          "시험 D-7부터 3번 복습하기",
          "· 1회: D-7~D-6 – 개념 훑기 + 대표 문제 1~2개",
          "· 2회: D-3 – 개념 재정리 + 같은 문제를 답 안 보고 다시 풀기",
          "· 3회: D-1 – 전체 요약 빠르게 확인",
          "하루에 같은 과목을 두 번 보기",
          "· 예: 아침 30분 공부 후, 저녁에 10분 요약 복습"
        ],
        teacherGuide: [
          "매 수업 시작 5~10분: 지난 시간 핵심 3문제 미니퀴즈",
          "단원평가에 직전 단원 내용 20~30% 포함하여 누적 복습 유도"
        ]
      },
      {
        level: "중급",
        studentGuide: [
          "'3-2-1 규칙' 사용",
          "· 새 내용 배운 날 기준",
          "  - 3일 이내 1회 복습",
          "  - 2주 이내 1회 복습",
          "  - 1달 이내 1회 복습(시험 전이면 시기 조절)",
          "주간 계획에 '복습 슬롯'을 먼저 배치한 뒤 새 내용을 넣기"
        ],
        teacherGuide: [
          "단원 계획에서 새 내용:복습 비율을 대략 7:3 정도로 설정",
          "중간·기말 전, 벼락치기 특강 대신 단계적 복습 플랜(D-7, D-3, D-1) 안내"
        ]
      },
      {
        level: "고급",
        studentGuide: [
          "틀린 문제·헷갈린 개념만 더 자주 복습",
          "· 오답에 표시 후 D-1, D-3, D-7, D-14에 다시 보기",
          "플래시카드를 사용해 맞으면 간격 늘리고, 틀리면 간격 줄이는 방식 적용"
        ],
        teacherGuide: [
          "학생에게 복습 로그를 쓰게 하고, 언제 봤을 때 기억이 가장 잘 났는지 기록하게 하기",
          "장기 프로젝트를 주기적 미팅 + 중간 점검 구조로 설계하여 자연스럽게 분산학습이 되도록 함"
        ]
      }
    ]
  },
  {
    id: "retrieval",
    title: "인출연습",
    subtitle: "Retrieval Practice",
    icon: Brain,
    color: "bg-purple-500",
    concept: "다시 읽기보다 \"머릿속에서 꺼내 보는 연습\"이 훨씬 강력한 학습 방법. (문제풀기, 플래시카드, 백지 복습, 친구에게 설명하기 등)",
    levels: [
      {
        level: "기초",
        studentGuide: [
          "백지 테스트",
          "· 수업 후 백지에 \"오늘 배운 것 5가지\" 적기",
          "교과서 가리기",
          "· 공식·정의를 손으로 가리고 말로 또는 글로 떠올린 뒤 확인"
        ],
        teacherGuide: [
          "설명 10~15분 후 1분 정리 퀴즈",
          "· 오늘 배운 키워드 3개 적기",
          "· 옆 친구에게 30초 동안 설명하기",
          "수업 말미 3분: 칠판 안 보고 오늘 내용 3줄 요약 쓰기"
        ]
      },
      {
        level: "중급",
        studentGuide: [
          "읽기:연습 시간을 1:2 비율로 구성",
          "· 30분 공부: 읽기·정리 10분 + 문제/퀴즈/플래시카드 20분",
          "플래시카드 만들기",
          "· 앞면: 질문·용어 / 뒷면: 정의·그림·예시"
        ],
        teacherGuide: [
          "형성평가를 자주 실시하되 점수 부담은 낮게, 자기점검·피드백 중심으로 운영",
          "예상문제를 학생이 직접 만들게 하고 서로 풀어보기"
        ]
      },
      {
        level: "고급",
        studentGuide: [
          "\"내가 선생님\" 모드로 친구·가족에게 오늘 개념 설명하기",
          "서술형 문제를 풀 때 \"왜/어떻게\"를 말로 풀어보는 연습"
        ],
        teacherGuide: [
          "조별로 소주제를 맡겨 5분간 mini 강의하게 하기",
          "인출연습을 토론·프로젝트 주제와 연결해, 지식을 스토리로 재구성하게 하기"
        ]
      }
    ]
  },
  {
    id: "elaboration",
    title: "정교화",
    subtitle: "Elaboration",
    icon: Network,
    color: "bg-green-500",
    concept: "정보를 그대로 외우는 것이 아니라 \"왜 그런지, 무엇과 연결되는지\"를 덧붙여 이해할수록 더 잘 기억되는 전략.",
    levels: [
      {
        level: "기초",
        studentGuide: [
          "새 개념을 볼 때마다",
          "· \"왜 이런 개념이 필요하지?\"",
          "· \"그래서 실제로 어디에 쓰이지?\"를 스스로 물어보기",
          "노트에 각 개념 옆에 구체 예시 1개 적기"
        ],
        teacherGuide: [
          "이론 설명 후 \"여기서 중요한 WHY 두 가지\"를 명시하여 판서 또는 슬라이드에 표시"
        ]
      },
      {
        level: "중급",
        studentGuide: [
          "개념지도(마인드맵)",
          "· 단원 핵심 키워드 10개를 화살표로 연결하고 관계 설명 적기",
          "비교·대조 노트",
          "· 비슷한 개념 두 개를 표로 정리: 공통점 / 차이점 / 실제 예시"
        ],
        teacherGuide: [
          "빈 개념지도·비교표 워크시트를 제공하고 학생이 채우게 하기",
          "수행평가에서 두 단원의 개념을 연결해 사례를 설명하게 하는 문제 출제"
        ]
      },
      {
        level: "고급",
        studentGuide: [
          "배운 개념을 다른 과목·현상에 적용해보는 연습",
          "오늘 개념으로 A4 반쪽 분량의 설명문 또는 짧은 에세이 작성"
        ],
        teacherGuide: [
          "생명·화학·물리 등 여러 과목 개념을 함께 쓰게 하는 통합 과제 설계",
          "\"왜 이런 현상이 일어나는지 설명하라\" 유형의 문제 비율을 늘리기"
        ]
      }
    ]
  },
  {
    id: "self-regulated",
    title: "자기조절학습",
    subtitle: "Self-Regulated Learning",
    icon: Target,
    color: "bg-orange-500",
    concept: "목표 설정 → 계획 → 실행 중 점검 → 끝나고 평가 → 전략 조절의 사이클을 스스로 돌리는 능력.",
    levels: [
      {
        level: "기초",
        studentGuide: [
          "공부 전 1분",
          "· 오늘 할 일 1~2개를 구체적으로 쓰기",
          "  (예: 교과서 120~125쪽 읽고 개념 5개 정리)",
          "공부 후 1분",
          "· 오늘 한 일, 이해 안 된 것 1개, 내일 할 것 1개 적기"
        ],
        teacherGuide: [
          "수업 시작 1~2분: 오늘 수업에서 꼭 가져가야 할 것 2가지 적게 하기",
          "수업 마무리 1~2분: 완전히 이해한 것 / 헷갈리는 것 각각 1개 쓰게 하기"
        ]
      },
      {
        level: "중급",
        studentGuide: [
          "주간 계획표 작성",
          "· 요일별·과목별로 \"구체적인 할 일\"을 한 줄씩 적기",
          "주간 리뷰(일요일 10분)",
          "· 잘 지킨 것, 실패한 것과 이유, 다음 주 바꿀 점 1개 정리"
        ],
        teacherGuide: [
          "단원 끝마다 학습일지 작성 과제 부여",
          "· 잘된 공부법, 실패한 패턴, 다음 단원에서 바꿀 점을 쓰게 하기"
        ]
      },
      {
        level: "고급",
        studentGuide: [
          "자신의 대표 공부전략 3개를 정하고, 시험 후 실제 도움이 된 정도를 평가하여",
          "효과 낮은 전략은 줄이고, 효과 좋은 전략을 강화"
        ],
        teacherGuide: [
          "다양한 전략을 소개한 뒤, 학생이 이번 시험 준비에 사용할 전략 조합을 선택하게 하고",
          "시험 후 전략-결과에 대한 자기 피드백을 작성하게 하기"
        ]
      }
    ]
  },
  {
    id: "active",
    title: "능동학습",
    subtitle: "Active Learning",
    icon: Users,
    color: "bg-pink-500",
    concept: "학생이 말하고, 쓰고, 토론하고, 문제를 풀고, 가르치는 활동을 통해 배우는 학습 방식. 교사가 일방적으로 설명하고 학생이 듣기만 하는 것은 비능동학습에 가깝다.",
    levels: [
      {
        level: "기초",
        studentGuide: [
          "수업 중 궁금한 점·이상한 점을 최소 1개씩 메모",
          "쉬는 시간이나 수업 후 친구나 선생님에게 한 번은 질문해 보기"
        ],
        teacherGuide: [
          "10~15분 설명 후 '생각-짝-나누기(Think-Pair-Share)' 활용",
          "· 1분 혼자 생각, 2분 짝과 공유, 2분 전체 공유",
          "미니 화이트보드·포스트잇으로 개념을 그림이나 도식으로 표현하게 하기"
        ]
      },
      {
        level: "중급",
        studentGuide: [
          "토론·문제풀이 시간마다 최소 1번 발언(질문, 요약, 의견 제시 등)",
          "실험·프로젝트에서 발표자, 기록자, 질문 담당 등 역할 하나 이상 맡기"
        ],
        teacherGuide: [
          "실제 기사·상황을 제시해 문제 중심 학습(PBL) 미니 버전 운영",
          "실험 수업에서 방법 일부를 학생이 설계하도록 하고 교사는 안전·시간만 관리"
        ]
      },
      {
        level: "고급",
        studentGuide: [
          "관심 있는 주제로 5분짜리 미니 강의 준비 후 친구들 앞에서 설명하고 질문 받기"
        ],
        teacherGuide: [
          "한 단원의 일부를 조별 탐구 + 발표 + 동료 질문 구조로 설계",
          "평가 요소에 설명 능력, 질문의 질, 토론 참여도를 일부 포함하기"
        ]
      }
    ]
  }
];

export default function LearningStrategies() {
  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="title-learning-strategies">
          효과적인 학습전략 5가지 단계별 훈련
        </h1>
        <p className="text-muted-foreground">
          성향/MBTI와 상관없이 모든 학습자에게 효과가 입증된 다섯 가지 학습전략을 기초 → 중급 → 고급 단계로 훈련하는 방법입니다.
        </p>
      </div>

      <Tabs defaultValue="spaced" className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-6" data-testid="tabs-strategies">
          {strategies.map((strategy) => {
            const Icon = strategy.icon;
            return (
              <TabsTrigger
                key={strategy.id}
                value={strategy.id}
                className="flex flex-col items-center gap-1 py-3"
                data-testid={`tab-${strategy.id}`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs">{strategy.title}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {strategies.map((strategy) => {
          const Icon = strategy.icon;
          return (
            <TabsContent key={strategy.id} value={strategy.id} className="space-y-4">
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-lg ${strategy.color} text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{strategy.title}</h2>
                    <p className="text-muted-foreground text-base">{strategy.subtitle}</p>
                  </div>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm leading-relaxed" data-testid={`concept-${strategy.id}`}>
                    {strategy.concept}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {strategy.levels.map((level, idx) => (
                  <Card key={idx}>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            level.level === "기초"
                              ? "default"
                              : level.level === "중급"
                              ? "secondary"
                              : "outline"
                          }
                          data-testid={`badge-level-${level.level}`}
                        >
                          {level.level} 단계
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {level.level === "기초"
                            ? "작게 시작하기"
                            : level.level === "중급"
                            ? "계획적으로 실천하기"
                            : "개인화하여 강화하기"}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="student">
                          <AccordionTrigger data-testid={`accordion-student-${strategy.id}-${level.level}`}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">학생용 가이드</span>
                              <Badge variant="outline" className="text-xs">
                                {level.studentGuide.length}개 항목
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 mt-2">
                              {level.studentGuide.map((item, itemIdx) => (
                                <li
                                  key={itemIdx}
                                  className={`text-sm leading-relaxed ${
                                    item.startsWith("·") || item.startsWith("  -")
                                      ? "ml-4 text-muted-foreground"
                                      : "font-medium"
                                  }`}
                                  data-testid={`student-guide-${strategy.id}-${level.level}-${itemIdx}`}
                                >
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="teacher">
                          <AccordionTrigger data-testid={`accordion-teacher-${strategy.id}-${level.level}`}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">교사용 가이드</span>
                              <Badge variant="outline" className="text-xs">
                                {level.teacherGuide.length}개 항목
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 mt-2">
                              {level.teacherGuide.map((item, itemIdx) => (
                                <li
                                  key={itemIdx}
                                  className={`text-sm leading-relaxed ${
                                    item.startsWith("·") || item.startsWith("  -")
                                      ? "ml-4 text-muted-foreground"
                                      : "font-medium"
                                  }`}
                                  data-testid={`teacher-guide-${strategy.id}-${level.level}-${itemIdx}`}
                                >
                                  {item}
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

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>종합 안내</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm leading-relaxed">
            • 분산학습, 인출연습, 정교화, 자기조절, 능동학습은 성향과 상관없이 모든 학습자에게 효과가 입증된 전략입니다.
          </p>
          <p className="text-sm leading-relaxed">
            • 학생에게는 <strong>'작게 시작해서 단계적으로 강화하는 루틴'</strong>을, 교사에게는{" "}
            <strong>'수업 구조 자체에 이 전략들을 녹여 넣는 설계'</strong>를 제안합니다.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            • 이 5단계를 최소 1주일간 꾸준히 실천하여 자신의 학습법으로 만드는 것이 성공의 열쇠입니다!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
