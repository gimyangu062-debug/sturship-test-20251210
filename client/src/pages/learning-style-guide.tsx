import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Ear, Hand, BookMarked, Lightbulb, Target, CheckCircle2, AlertTriangle, BookOpen, Sparkles } from "lucide-react";

type LearningStyleGuide = {
  id: string;
  name: string;
  icon: typeof Eye;
  color: string;
  bgColor: string;
  description: string;
  characteristics: string[];
  strengths: string[];
  challenges: string[];
  studyTips: {
    category: string;
    tips: string[];
  }[];
  recommendedTools: string[];
  avoidTips: string[];
};

const LEARNING_STYLE_GUIDES: LearningStyleGuide[] = [
  {
    id: "visual",
    name: "시각형",
    icon: Eye,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-950",
    description: "그림, 도표, 차트, 색상 등 시각적 자료를 통해 정보를 가장 효과적으로 이해하고 기억하는 학습 유형입니다.",
    characteristics: [
      "글보다 그림이나 도표를 보면 더 잘 이해함",
      "색깔이나 모양으로 정보를 구분하는 것을 좋아함",
      "머릿속으로 이미지를 그리며 생각함",
      "시각적으로 정리된 노트를 선호함",
      "영상이나 시각 자료를 통한 학습을 즐김"
    ],
    strengths: [
      "복잡한 정보를 시각화하여 정리하는 능력이 뛰어남",
      "마인드맵이나 개념도 작성에 능숙함",
      "그래프나 차트를 빠르게 해석할 수 있음",
      "공간적 관계를 이해하는 능력이 좋음",
      "시각적 패턴을 빠르게 인식함"
    ],
    challenges: [
      "긴 텍스트만 있는 자료는 집중하기 어려움",
      "구두 설명만으로는 정보를 놓칠 수 있음",
      "시각 자료 없이 추상적 개념 이해가 어려울 수 있음"
    ],
    studyTips: [
      {
        category: "노트 정리",
        tips: [
          "형광펜으로 중요한 부분을 색깔별로 구분하세요",
          "마인드맵으로 개념들의 관계를 시각화하세요",
          "도표, 그래프, 다이어그램을 적극 활용하세요",
          "노트에 간단한 그림이나 아이콘을 추가하세요"
        ]
      },
      {
        category: "암기 방법",
        tips: [
          "플래시카드에 그림과 함께 내용을 정리하세요",
          "공식이나 개념을 시각적 이미지와 연결하세요",
          "색깔 코딩을 활용해 정보를 분류하세요",
          "장소법(기억의 궁전)을 활용해 위치와 연결하세요"
        ]
      },
      {
        category: "수업 시간",
        tips: [
          "필기할 때 도식화하며 정리하세요",
          "교과서의 그림, 도표를 꼼꼼히 살펴보세요",
          "칠판이나 화면이 잘 보이는 자리에 앉으세요",
          "수업 내용을 그림으로 요약하는 습관을 들이세요"
        ]
      }
    ],
    recommendedTools: [
      "마인드맵 도구 (XMind, MindMeister 등)",
      "형광펜과 색연필",
      "플래시카드 앱 (Anki, Quizlet)",
      "교육용 영상 플랫폼 (EBS, 유튜브 강의)",
      "그래픽 노트 앱"
    ],
    avoidTips: [
      "텍스트만 가득한 노트 정리",
      "시각 자료 없이 암기하려고 하기",
      "눈을 감고 듣기만 하는 공부"
    ]
  },
  {
    id: "auditory",
    name: "청각형",
    icon: Ear,
    color: "text-green-600",
    bgColor: "bg-green-50 dark:bg-green-950",
    description: "듣고 말하는 것을 통해 정보를 가장 효과적으로 이해하고 기억하는 학습 유형입니다.",
    characteristics: [
      "설명을 들으면 이해가 잘 됨",
      "소리 내어 읽으면 기억이 잘 됨",
      "토론이나 대화를 통해 학습하는 것을 좋아함",
      "음악이나 리듬에 민감함",
      "전화 통화나 팟캐스트를 즐김"
    ],
    strengths: [
      "강의나 설명을 듣고 핵심을 빠르게 파악함",
      "토론에서 논리적으로 의견을 전달함",
      "언어적 표현력이 뛰어남",
      "음성 정보를 잘 기억함",
      "발표나 프레젠테이션에 강함"
    ],
    challenges: [
      "조용히 읽기만 하면 집중이 어려움",
      "시끄러운 환경에서 학습하기 힘듦",
      "시각적 자료만으로는 이해가 부족할 수 있음"
    ],
    studyTips: [
      {
        category: "노트 정리",
        tips: [
          "수업 내용을 녹음해서 반복해서 들으세요",
          "중요한 내용을 소리 내어 읽으며 정리하세요",
          "자신만의 설명으로 내용을 다시 말해보세요",
          "핵심 개념을 노래나 리듬에 맞춰 외워보세요"
        ]
      },
      {
        category: "암기 방법",
        tips: [
          "암기할 내용을 소리 내어 여러 번 읽으세요",
          "친구나 가족에게 배운 내용을 설명해보세요",
          "두운이나 라임을 활용해 기억하세요",
          "녹음한 내용을 이동 중에 반복 청취하세요"
        ]
      },
      {
        category: "수업 시간",
        tips: [
          "선생님의 설명에 집중하세요",
          "질문을 적극적으로 하세요",
          "수업 내용을 녹음해두세요 (허락 받고)",
          "조용한 환경에서 공부하세요"
        ]
      }
    ],
    recommendedTools: [
      "녹음 앱 (음성 메모)",
      "오디오북, 팟캐스트",
      "EBS 라디오 강의",
      "언어 학습 앱 (음성 기능 활용)",
      "스터디 그룹"
    ],
    avoidTips: [
      "시끄러운 카페에서 공부하기",
      "소리 없이 눈으로만 읽기",
      "혼자서만 공부하기"
    ]
  },
  {
    id: "reading",
    name: "읽기/쓰기형",
    icon: BookMarked,
    color: "text-purple-600",
    bgColor: "bg-purple-50 dark:bg-purple-950",
    description: "글을 읽고 쓰는 활동을 통해 정보를 가장 효과적으로 이해하고 기억하는 학습 유형입니다.",
    characteristics: [
      "책이나 글을 읽는 것을 좋아함",
      "필기를 꼼꼼히 하는 편임",
      "에세이나 보고서 작성에 강함",
      "리스트나 메모를 자주 작성함",
      "사전이나 참고 자료를 자주 찾아봄"
    ],
    strengths: [
      "텍스트 기반 정보를 빠르게 처리함",
      "논리적인 글쓰기 능력이 뛰어남",
      "필기와 요약 정리를 잘함",
      "읽기 속도와 이해력이 좋음",
      "서술형 문제에 강함"
    ],
    challenges: [
      "실습이나 체험 활동에서 어려움을 느낄 수 있음",
      "시각적 자료보다 글을 선호해 도표 해석이 느릴 수 있음",
      "구두 발표보다 글로 표현하는 것을 선호함"
    ],
    studyTips: [
      {
        category: "노트 정리",
        tips: [
          "수업 내용을 자신만의 언어로 다시 정리하세요",
          "요약본을 여러 번 작성하며 압축하세요",
          "핵심 단어와 정의를 리스트로 만드세요",
          "개념을 문장으로 설명하는 연습을 하세요"
        ]
      },
      {
        category: "암기 방법",
        tips: [
          "암기할 내용을 반복해서 쓰세요",
          "자신만의 요약 노트를 만드세요",
          "퀴즈 형식의 문제를 직접 만들어 풀어보세요",
          "개념을 문단으로 정리해서 외우세요"
        ]
      },
      {
        category: "수업 시간",
        tips: [
          "필기를 꼼꼼히 하세요",
          "교과서 미리 읽기(예습)를 하세요",
          "수업 후 복습 노트를 작성하세요",
          "모르는 용어는 바로 찾아서 메모하세요"
        ]
      }
    ],
    recommendedTools: [
      "노트 앱 (Notion, 에버노트)",
      "단어장 앱",
      "디지털 필기 도구",
      "요약 정리 템플릿",
      "문제집 및 워크북"
    ],
    avoidTips: [
      "필기 없이 듣기만 하기",
      "요약 정리 없이 전체 내용 읽기만 하기",
      "복습 노트 없이 넘어가기"
    ]
  },
  {
    id: "kinesthetic",
    name: "체감각형",
    icon: Hand,
    color: "text-orange-600",
    bgColor: "bg-orange-50 dark:bg-orange-950",
    description: "직접 해보고, 움직이고, 만지는 체험을 통해 정보를 가장 효과적으로 이해하고 기억하는 학습 유형입니다.",
    characteristics: [
      "직접 해봐야 이해가 잘 됨",
      "오래 앉아 있기가 힘듦",
      "손으로 만지거나 조작하는 것을 좋아함",
      "실험이나 실습 수업을 좋아함",
      "몸을 움직이면서 생각하는 편임"
    ],
    strengths: [
      "실험, 실습 활동에서 뛰어난 이해력을 보임",
      "손재주가 좋고 만들기를 잘함",
      "운동이나 신체 활동 능력이 좋음",
      "경험을 통해 배운 것을 오래 기억함",
      "문제 해결 시 직접 시도해보는 것을 선호함"
    ],
    challenges: [
      "강의식 수업에서 집중하기 어려움",
      "오래 앉아서 공부하기 힘듦",
      "추상적인 개념을 이해하는 데 시간이 걸림"
    ],
    studyTips: [
      {
        category: "노트 정리",
        tips: [
          "공부하면서 걷거나 움직여보세요",
          "손으로 직접 쓰면서 정리하세요",
          "모형이나 실물을 활용해 개념을 이해하세요",
          "역할극이나 시뮬레이션으로 학습하세요"
        ]
      },
      {
        category: "암기 방법",
        tips: [
          "걸으면서 암기해보세요",
          "손동작이나 제스처와 함께 외우세요",
          "플래시카드를 직접 만들어 사용하세요",
          "실제 상황에 적용해보며 익히세요"
        ]
      },
      {
        category: "수업 시간",
        tips: [
          "필기구를 손에 쥐고 있으세요",
          "짧은 휴식을 자주 취하세요 (포모도로 기법)",
          "실험이나 실습에 적극 참여하세요",
          "공부 사이사이 스트레칭을 하세요"
        ]
      }
    ],
    recommendedTools: [
      "실험 키트, 모형",
      "타이머 (포모도로 앱)",
      "스탠딩 데스크 또는 움직일 수 있는 공간",
      "손으로 조작하는 교구",
      "야외 학습 환경"
    ],
    avoidTips: [
      "한 자리에서 오래 앉아 공부하기",
      "움직임 없이 읽기만 하기",
      "실습 없이 이론만 공부하기"
    ]
  }
];

export default function LearningStyleGuidePage() {
  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3" data-testid="text-title">
          <Sparkles className="h-8 w-8 text-primary" />
          학습 유형별 맞춤 가이드
        </h1>
        <p className="text-muted-foreground">
          VARK 학습 유형에 따른 효과적인 학습 방법을 알아보세요
        </p>
      </div>

      <Tabs defaultValue="visual" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          {LEARNING_STYLE_GUIDES.map((style) => (
            <TabsTrigger 
              key={style.id} 
              value={style.id}
              className="flex items-center gap-2"
              data-testid={`tab-${style.id}`}
            >
              <style.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{style.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {LEARNING_STYLE_GUIDES.map((style) => (
          <TabsContent key={style.id} value={style.id} className="space-y-6">
            <Card className={style.bgColor}>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-full bg-background`}>
                    <style.icon className={`h-10 w-10 ${style.color}`} />
                  </div>
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      {style.name} 학습자
                    </CardTitle>
                    <CardDescription className="text-base mt-1">
                      {style.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                    주요 특징
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {style.characteristics.map((char, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                        <span>{char}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-500" />
                    강점
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {style.strengths.map((strength, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  주의할 점
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {style.challenges.map((challenge, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      <span>{challenge}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  학습 팁
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {style.studyTips.map((tipGroup, idx) => (
                    <AccordionItem key={idx} value={`tip-${idx}`}>
                      <AccordionTrigger data-testid={`accordion-${style.id}-tip-${idx}`}>
                        <span className="font-semibold">{tipGroup.category}</span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ul className="space-y-2 mt-2">
                          {tipGroup.tips.map((tip, tipIdx) => (
                            <li key={tipIdx} className="flex items-start gap-2 text-sm">
                              <span className="text-primary">✓</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">추천 도구</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {style.recommendedTools.map((tool, idx) => (
                      <Badge key={idx} variant="secondary" data-testid={`badge-tool-${style.id}-${idx}`}>
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-destructive flex items-center gap-2">
                    피해야 할 것
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {style.avoidTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-destructive">✗</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>알아두세요</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm leading-relaxed">
            • 대부분의 사람들은 여러 학습 유형을 혼합하여 사용합니다. 자신의 <strong>주요 학습 유형</strong>을 파악하되, 다양한 방법을 시도해보세요.
          </p>
          <p className="text-sm leading-relaxed">
            • 과목이나 상황에 따라 효과적인 학습 방법이 달라질 수 있습니다. <strong>유연하게 적용</strong>하는 것이 중요합니다.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            • 마이페이지에서 '학습 스타일 테스트'를 통해 나의 VARK 학습 유형을 확인해보세요!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
