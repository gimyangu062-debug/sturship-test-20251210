import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  Calendar, 
  ClipboardList, 
  User, 
  BookOpen, 
  Brain, 
  Target, 
  Trophy, 
  Clock, 
  RefreshCw,
  Lightbulb,
  CheckCircle2,
  PenTool,
  BarChart3,
  Settings,
  Sparkles
} from "lucide-react";

export default function GuidePage() {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="text-guide-title">
          Classmate Match 사용 가이드
        </h1>
        <p className="text-muted-foreground">
          앱의 모든 기능을 효과적으로 활용하는 방법을 알아보세요
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>앱 소개</CardTitle>
            </div>
            <CardDescription>
              Classmate Match는 학습 관리와 자기 개발을 위한 종합 플랫폼입니다
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">
              이 앱은 학생들이 자신의 학습 스타일과 성격 유형을 파악하고, 
              효과적인 학습 전략을 활용하여 학습 효율을 높일 수 있도록 도와줍니다.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <Brain className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                <p className="text-xs font-medium">성격 분석</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <BookOpen className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                <p className="text-xs font-medium">학습 스타일</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <Target className="h-6 w-6 mx-auto mb-2 text-green-500" />
                <p className="text-xs font-medium">목표 관리</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <Trophy className="h-6 w-6 mx-auto mb-2 text-amber-500" />
                <p className="text-xs font-medium">성취 시스템</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Accordion type="single" collapsible className="space-y-2">
          <AccordionItem value="home" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <Home className="h-5 w-5 text-primary" />
                <span className="font-semibold">홈 화면</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <p className="text-sm text-muted-foreground">
                앱의 시작 화면으로, 주요 기능에 빠르게 접근할 수 있습니다.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">로그인/로그아웃</p>
                    <p className="text-xs text-muted-foreground">Google 계정으로 로그인하여 데이터를 저장하고 관리할 수 있습니다.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">대시보드</p>
                    <p className="text-xs text-muted-foreground">학습 현황과 오늘의 할 일을 한눈에 확인할 수 있습니다.</p>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="calendar" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-blue-500" />
                <span className="font-semibold">캘린더</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <p className="text-sm text-muted-foreground">
                월별/주별 일정을 관리하고 시간표를 설정할 수 있습니다.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">시간표 관리</p>
                    <p className="text-xs text-muted-foreground">요일별 수업 시간표를 등록하고 관리합니다. 과목, 시간, 장소를 설정할 수 있습니다.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">일정 등록</p>
                    <p className="text-xs text-muted-foreground">시험, 과제 마감일, 특별 일정 등을 캘린더에 추가할 수 있습니다.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">월별 보기</p>
                    <p className="text-xs text-muted-foreground">월 전체 일정을 한눈에 파악하고 계획을 세울 수 있습니다.</p>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="planner" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <ClipboardList className="h-5 w-5 text-green-500" />
                <span className="font-semibold">플래너</span>
                <Badge variant="secondary" className="text-xs">핵심 기능</Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <p className="text-sm text-muted-foreground">
                학습 계획을 세우고 실행하는 핵심 기능입니다. 다양한 유형의 플래너를 활용할 수 있습니다.
              </p>
              
              <div className="space-y-4">
                <div className="border-l-4 border-primary pl-4">
                  <h4 className="font-semibold mb-2">플래너 유형</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Badge variant="outline">일일 플래너</Badge>
                    <Badge variant="outline">주간 플래너</Badge>
                    <Badge variant="outline">월간 플래너</Badge>
                    <Badge variant="outline">시험 플래너</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <Target className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">타임블록 생성</p>
                      <p className="text-xs text-muted-foreground">
                        과목, 학습 내용, 시간을 설정하여 학습 블록을 만듭니다. 
                        학습 전략과 학습 스타일에 맞는 맞춤 팁이 제공됩니다.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <RefreshCw className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">자동 복습/예습 생성</p>
                      <p className="text-xs text-muted-foreground">
                        타임블록을 완료하면 1일, 3일, 7일, 14일 후 복습 일정이 자동 생성됩니다.
                        다음 날 예습 일정도 함께 생성됩니다.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <Brain className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">학습 전략 시스템</p>
                      <p className="text-xs text-muted-foreground">
                        5가지 과학적 학습 전략(분산학습, 인출연습, 정교화, 교차학습, 구체적 예시)을 
                        활용합니다. 타임블록 완료 시 전략 포인트가 적립됩니다.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <Trophy className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">전략 레벨업 시스템</p>
                      <p className="text-xs text-muted-foreground">
                        집중도에 따라 포인트가 차등 지급됩니다 (집중도 × 10 ÷ 3). 
                        100포인트마다 레벨이 올라가며 전략 숙달도를 확인할 수 있습니다.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                    <PenTool className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">AI 학습 퀴즈</p>
                      <p className="text-xs text-muted-foreground">
                        학습한 내용을 바탕으로 AI가 자동으로 퀴즈를 생성합니다. 
                        학습 점검과 복습에 활용할 수 있습니다.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                    <Lightbulb className="h-5 w-5 text-amber-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">일일 회고</p>
                      <p className="text-xs text-muted-foreground">
                        하루를 되돌아보며 잘한 점, 아쉬운 점, 내일 바꿀 것을 기록합니다. 
                        메타인지 능력 향상에 도움됩니다.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="mypage" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-purple-500" />
                <span className="font-semibold">마이페이지</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <p className="text-sm text-muted-foreground">
                나만의 학습 프로필과 설정을 관리합니다.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <Brain className="h-5 w-5 text-purple-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">성격 유형 테스트</p>
                    <p className="text-xs text-muted-foreground">
                      동물 성격 테스트(4유형, 9유형)와 MBTI 테스트를 통해 나의 성격을 파악합니다.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <BookOpen className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">학습 스타일 테스트</p>
                    <p className="text-xs text-muted-foreground">
                      VARK 학습 스타일(시각형, 청각형, 읽기/쓰기형, 운동감각형)을 파악하여 
                      효과적인 학습 방법을 추천받습니다.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <Settings className="h-5 w-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">과목 관리</p>
                    <p className="text-xs text-muted-foreground">
                      내가 공부하는 과목들을 등록하고 관리합니다. 색상과 아이콘을 설정할 수 있습니다.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">학습 통계</p>
                    <p className="text-xs text-muted-foreground">
                      과목별 학습 시간, 완료율, 전략별 사용 현황 등을 그래프로 확인합니다.
                    </p>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="strategies" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <span className="font-semibold">5가지 학습 전략</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <p className="text-sm text-muted-foreground">
                과학적으로 검증된 5가지 효과적인 학습 전략을 알아보세요.
              </p>
              <div className="space-y-3">
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-blue-500">분산학습</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    한 번에 몰아서 공부하는 것보다 여러 번 나누어 공부하면 장기 기억에 더 효과적입니다.
                    복습 주기(1일, 3일, 7일, 14일)가 이 원리를 적용합니다.
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-green-500">인출연습</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    단순히 읽는 것보다 배운 내용을 떠올려보는 것이 더 효과적입니다.
                    책을 덮고 핵심 내용을 떠올려보세요.
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-purple-500">정교화</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    새로운 정보를 기존 지식과 연결하면 이해가 깊어집니다.
                    "왜 그럴까?", "어떻게 연결될까?" 질문하며 공부하세요.
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-500">교차학습</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    여러 주제나 문제 유형을 섞어서 공부하면 응용력이 높아집니다.
                    같은 유형만 반복하지 말고 다양하게 섞어보세요.
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-pink-500">구체적 예시</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    추상적인 개념을 구체적인 예시로 바꾸면 이해가 쉬워집니다.
                    실생활 예시를 찾아보거나 직접 만들어보세요.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="tips" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="font-semibold">효과적인 사용 팁</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pb-4">
              <div className="space-y-3">
                <div className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg">
                  <h4 className="font-semibold mb-2">1. 매일 플래너 작성하기</h4>
                  <p className="text-sm text-muted-foreground">
                    하루를 시작할 때 오늘의 학습 계획을 세우고, 
                    하루가 끝나면 회고를 작성하세요.
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-r from-blue-500/10 to-blue-500/5 rounded-lg">
                  <h4 className="font-semibold mb-2">2. 복습 알림 놓치지 않기</h4>
                  <p className="text-sm text-muted-foreground">
                    "오늘의 복습"에 표시된 항목들을 꼭 확인하고 완료하세요. 
                    이것이 장기 기억의 핵심입니다.
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-r from-green-500/10 to-green-500/5 rounded-lg">
                  <h4 className="font-semibold mb-2">3. 학습 전략 다양하게 활용하기</h4>
                  <p className="text-sm text-muted-foreground">
                    5가지 학습 전략을 골고루 활용하세요. 
                    전략 레벨을 균형 있게 올리면 학습 효율이 높아집니다.
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-r from-purple-500/10 to-purple-500/5 rounded-lg">
                  <h4 className="font-semibold mb-2">4. 집중도 정직하게 기록하기</h4>
                  <p className="text-sm text-muted-foreground">
                    타임블록 완료 시 집중도를 솔직하게 기록하세요. 
                    이 데이터가 학습 패턴 분석에 활용됩니다.
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-r from-amber-500/10 to-amber-500/5 rounded-lg">
                  <h4 className="font-semibold mb-2">5. AI 퀴즈로 점검하기</h4>
                  <p className="text-sm text-muted-foreground">
                    학습 후 AI 퀴즈를 풀어보며 이해도를 점검하세요. 
                    틀린 문제는 복습 목록에 추가됩니다.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <Lightbulb className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">도움이 필요하신가요?</h3>
                <p className="text-sm text-muted-foreground">
                  앱 사용 중 문제가 있거나 추가 기능이 필요하시면 
                  피드백을 남겨주세요. 지속적으로 개선하겠습니다.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
