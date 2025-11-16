import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, Brain, Sparkles, Calendar, ClipboardList, Clock, GraduationCap, CheckCircle2, Circle, TrendingUp, Lightbulb, Heart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { animalTypes, animalTypes2 } from "@shared/schema";

type UserTestResult = {
  id: string;
  userId: string;
  animalType1: string | null;
  animalType2: string | null;
  learningStyle: string | null;
  mbtiType: string | null;
  visualScore: number | null;
  auditoryScore: number | null;
  kinestheticScore: number | null;
  readingScore: number | null;
  completedAt: string;
};

type Subject = {
  id: string;
  name: string;
  color: string;
  icon: string | null;
};

type TimetableEntry = {
  id: string;
  subjectId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string | null;
};

type StudyTodo = {
  id: string;
  subjectId: string | null;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  isCompleted: number;
};

type StudyRecord = {
  id: string;
  subjectId: string;
  studyDate: string;
  startTime: string;
  endTime: string;
  duration: number;
  notes: string | null;
  rating: number | null;
};

const animalTypeNames: Record<string, string> = {
  lion: "사자",
  dolphin: "돌고래",
  owl: "올빼미",
  elephant: "코끼리",
  tiger: "호랑이",
  cow: "소",
  dog: "개",
  eagle: "독수리",
  peacock: "공작",
  deer: "사슴",
  monkey: "원숭이",
};

const learningStyleNames: Record<string, string> = {
  visual: "시각형",
  auditory: "청각형",
  kinesthetic: "체감각형",
  reading: "읽기/쓰기형",
};

const LEARNING_STYLES: Record<string, { name: string; description: string; methods: string[] }> = {
  visual: {
    name: "시각적 학습",
    description: "그림, 도표, 차트 등 시각 자료를 통해 가장 잘 학습합니다.",
    methods: [
      "마인드맵과 다이어그램을 활용하세요",
      "색깔 구분과 하이라이트를 사용하세요",
      "시각적 자료와 영상을 활용하세요",
      "노트에 그림과 도식을 그려가며 정리하세요",
    ],
  },
  auditory: {
    name: "청각적 학습",
    description: "듣고 말하는 것을 통해 가장 잘 학습합니다.",
    methods: [
      "강의를 듣거나 오디오 자료를 활용하세요",
      "소리 내어 읽으며 학습하세요",
      "토론과 발표를 통해 학습하세요",
      "학습 내용을 녹음하여 반복 청취하세요",
    ],
  },
  kinesthetic: {
    name: "체험적 학습",
    description: "직접 경험하고 행동하며 가장 잘 학습합니다.",
    methods: [
      "실험과 실습을 통해 학습하세요",
      "움직이며 학습 내용을 암기하세요",
      "실제로 만들고 조작하며 학습하세요",
      "자주 휴식을 취하며 활동적으로 학습하세요",
    ],
  },
  reading: {
    name: "읽기/쓰기 학습",
    description: "글을 읽고 쓰는 것을 통해 가장 잘 학습합니다.",
    methods: [
      "책과 교재를 정독하세요",
      "요약 노트를 작성하세요",
      "글로 정리하며 학습하세요",
      "참고 자료를 많이 읽으세요",
    ],
  },
};

const MBTI_RECOMMENDATIONS: Record<string, { title: string; tips: string[] }> = {
  E: {
    title: "외향형 (E)",
    tips: [
      "그룹 스터디를 활용하여 학습 효과를 높이세요",
      "토론과 발표를 통해 학습 내용을 정리하세요",
      "학습 내용을 다른 사람에게 설명하며 복습하세요",
    ],
  },
  I: {
    title: "내향형 (I)",
    tips: [
      "조용한 환경에서 집중 학습 시간을 확보하세요",
      "혼자만의 학습 공간을 만드세요",
      "충분한 사색 시간을 가지고 깊이 있게 학습하세요",
    ],
  },
  S: {
    title: "감각형 (S)",
    tips: [
      "구체적인 예시와 실습을 통해 학습하세요",
      "단계별로 체계적인 학습 계획을 세우세요",
      "실제 적용 가능한 지식에 집중하세요",
    ],
  },
  N: {
    title: "직관형 (N)",
    tips: [
      "전체적인 맥락과 큰 그림을 먼저 파악하세요",
      "창의적인 방법으로 학습 내용을 재구성하세요",
      "다양한 분야를 연결하여 통합적으로 이해하세요",
    ],
  },
  T: {
    title: "사고형 (T)",
    tips: [
      "논리적 체계와 원리를 이해하는데 집중하세요",
      "분석과 추론 능력을 활용하세요",
      "객관적 기준으로 학습 성과를 평가하세요",
    ],
  },
  F: {
    title: "감정형 (F)",
    tips: [
      "학습 내용에 개인적 의미를 부여하세요",
      "긍정적 동기부여를 통해 학습하세요",
      "협력적 학습 환경을 만드세요",
    ],
  },
  J: {
    title: "판단형 (J)",
    tips: [
      "명확한 학습 계획과 일정을 세우세요",
      "정리정돈된 학습 환경을 유지하세요",
      "마감 기한을 설정하고 준수하세요",
    ],
  },
  P: {
    title: "인식형 (P)",
    tips: [
      "유연한 학습 방식을 활용하세요",
      "다양한 방법을 시도하며 학습하세요",
      "흥미에 따라 자유롭게 탐구하세요",
    ],
  },
};

const dayNames = ["월", "화", "수", "목", "금", "토", "일"];

const priorityColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

export default function MyPage() {
  const { data: testResult, isLoading: testResultLoading } = useQuery<UserTestResult>({
    queryKey: ["/api/user-test-result"],
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: timetable = [], isLoading: timetableLoading } = useQuery<TimetableEntry[]>({
    queryKey: ["/api/timetable"],
  });

  const { data: todos = [], isLoading: todosLoading } = useQuery<StudyTodo[]>({
    queryKey: ["/api/study-todos"],
  });

  const { data: records = [], isLoading: recordsLoading } = useQuery<StudyRecord[]>({
    queryKey: ["/api/study-records"],
  });

  const getSubjectName = (subjectId: string | null) => {
    if (!subjectId) return "기타";
    const subject = subjects.find(s => s.id === subjectId);
    return subject?.name || "알 수 없음";
  };

  const groupedTimetable = timetable.reduce((acc, entry) => {
    if (!acc[entry.dayOfWeek]) {
      acc[entry.dayOfWeek] = [];
    }
    acc[entry.dayOfWeek].push(entry);
    return acc;
  }, {} as Record<number, TimetableEntry[]>);

  // Sort timetable entries by start time
  Object.keys(groupedTimetable).forEach(day => {
    groupedTimetable[parseInt(day)].sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  const resources = [
    {
      title: "학습 전략 훈련",
      description: "효과적인 학습 전략을 배우고 적용해보세요",
      icon: BookOpen,
      href: "/learning-strategies",
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "MBTI 학습법",
      description: "MBTI 유형별 맞춤 학습 방법을 확인하세요",
      icon: Brain,
      href: "/mbti-recommendations",
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "동물 유형 가이드",
      description: "동물 유형별 성격 특징과 팀워크 방법을 알아보세요",
      icon: Sparkles,
      href: "/animal-type-guide",
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">
          마이페이지
        </h1>
        <p className="text-muted-foreground text-base">
          나의 학습 데이터와 가이드를 확인하세요
        </p>
      </div>

      {/* 테스트 결과 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Brain className="h-6 w-6" />
          테스트 결과
        </h2>
        {testResultLoading ? (
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ) : testResult ? (
          <div className="space-y-4">
            {/* 동물 유형 테스트 1 */}
            {testResult.animalType1 && (() => {
              const animalInfo = animalTypes.find(a => a.id === testResult.animalType1);
              return animalInfo ? (
                <Card data-testid="card-test-result-animal1">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{animalInfo.emoji}</span>
                      <div>
                        <CardTitle className="text-xl">동물 유형 테스트 1</CardTitle>
                        <CardDescription className="mt-1">{animalInfo.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="details">
                        <AccordionTrigger className="text-sm font-medium" data-testid="accordion-trigger-animal1-details">
                          <span className="flex items-center gap-2">
                            <Lightbulb className="h-4 w-4" />
                            상세 분석 보기
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-sm flex items-center gap-2 text-green-600 dark:text-green-400 mb-2">
                              <Heart className="h-4 w-4" />
                              잘 어울리는 유형
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {animalInfo.goodWith.map((type) => {
                                const partner = animalTypes.find((a) => a.id === type);
                                return partner ? (
                                  <Badge key={type} variant="secondary" data-testid={`badge-animal1-partner-${type}`}>
                                    {partner.emoji} {partner.name}
                                  </Badge>
                                ) : null;
                              })}
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </CardContent>
                </Card>
              ) : null;
            })()}

            {/* 동물 유형 테스트 2 */}
            {testResult.animalType2 && (() => {
              const animalInfo = animalTypes2.find(a => a.id === testResult.animalType2);
              return animalInfo ? (
                <Card data-testid="card-test-result-animal2">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <span className="text-5xl">{animalInfo.emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <CardTitle className="text-xl">동물 유형 테스트 2</CardTitle>
                          <Badge variant="default" data-testid="badge-animal2-type">{animalInfo.type}</Badge>
                          <Badge variant="secondary" data-testid="badge-animal2-profession">{animalInfo.profession}</Badge>
                        </div>
                        <CardDescription className="text-base">{animalInfo.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="details">
                        <AccordionTrigger className="text-sm font-medium" data-testid="accordion-trigger-animal2-details">
                          <span className="flex items-center gap-2">
                            <Lightbulb className="h-4 w-4" />
                            상세 분석 보기
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-sm flex items-center gap-2 mb-2">
                              <TrendingUp className="h-4 w-4" />
                              주요 특징
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {animalInfo.features.map((feature, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs" data-testid={`badge-animal2-feature-${idx}`}>
                                  {feature}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <Separator />
                          <div>
                            <h4 className="font-semibold text-sm mb-2">팀워크 가이드</h4>
                            <ul className="space-y-1 text-sm text-muted-foreground">
                              {animalInfo.teamGuidelines.map((guideline, idx) => (
                                <li key={idx} className="flex gap-2">
                                  <span>•</span>
                                  <span>{guideline}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <Separator />
                          <div>
                            <h4 className="font-semibold text-sm mb-2">개인 성장 팁</h4>
                            <ul className="space-y-1 text-sm text-muted-foreground">
                              {animalInfo.personalTips.map((tip, idx) => (
                                <li key={idx} className="flex gap-2">
                                  <span>•</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </CardContent>
                </Card>
              ) : null;
            })()}

            {/* 학습 스타일 */}
            {testResult.learningStyle && (() => {
              const styleInfo = LEARNING_STYLES[testResult.learningStyle];
              return styleInfo ? (
                <Card data-testid="card-test-result-learning">
                  <CardHeader>
                    <CardTitle className="text-xl">{styleInfo.name}</CardTitle>
                    <CardDescription className="text-base">{styleInfo.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {(testResult.visualScore !== null || testResult.auditoryScore !== null || 
                      testResult.kinestheticScore !== null || testResult.readingScore !== null) && (
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">학습 스타일 점수</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>시각형</span>
                            <span className="font-semibold">{testResult.visualScore || 0}점</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>청각형</span>
                            <span className="font-semibold">{testResult.auditoryScore || 0}점</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>체감각형</span>
                            <span className="font-semibold">{testResult.kinestheticScore || 0}점</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>읽기/쓰기형</span>
                            <span className="font-semibold">{testResult.readingScore || 0}점</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        추천 학습 방법
                      </h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {styleInfo.methods.map((method, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-primary">✓</span>
                            <span>{method}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ) : null;
            })()}

            {/* MBTI */}
            {testResult.mbtiType && (
              <Card data-testid="card-test-result-mbti">
                <CardHeader>
                  <CardTitle className="text-xl">MBTI: {testResult.mbtiType}</CardTitle>
                  <CardDescription>나의 성격 유형별 학습 전략</CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {testResult.mbtiType.split("").map((char, idx) => {
                      const recommendation = MBTI_RECOMMENDATIONS[char];
                      return recommendation ? (
                        <AccordionItem key={idx} value={`mbti-${char}`}>
                          <AccordionTrigger className="text-sm font-medium" data-testid={`accordion-trigger-mbti-${char}`}>
                            {recommendation.title}
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                              {recommendation.tips.map((tip, tipIdx) => (
                                <li key={tipIdx} className="flex gap-2">
                                  <span className="text-primary">✓</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ) : null;
                    })}
                  </Accordion>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              아직 완료된 테스트 결과가 없습니다.
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* 과목 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <GraduationCap className="h-6 w-6" />
          내 과목
        </h2>
        {subjectsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : subjects.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {subjects.map(subject => (
              <Card key={subject.id} data-testid={`card-subject-${subject.id}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: subject.color }}
                  />
                  <div className="flex items-center gap-2">
                    {subject.icon && <span className="text-lg">{subject.icon}</span>}
                    <span className="font-medium">{subject.name}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              등록된 과목이 없습니다.
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* 시간표 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Calendar className="h-6 w-6" />
          주간 시간표
        </h2>
        {timetableLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : Object.keys(groupedTimetable).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(day => (
              <Card key={day} data-testid={`card-timetable-day-${day}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-center">{dayNames[day - 1]}요일</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {groupedTimetable[day]?.map(entry => {
                    const subject = subjects.find(s => s.id === entry.subjectId);
                    return (
                      <div 
                        key={entry.id} 
                        className="p-2 rounded-md text-sm"
                        style={{ 
                          backgroundColor: subject?.color ? `${subject.color}20` : '#f3f4f6',
                          borderLeft: `3px solid ${subject?.color || '#9ca3af'}`
                        }}
                        data-testid={`timetable-entry-${entry.id}`}
                      >
                        <div className="font-medium">{subject?.name || "알 수 없음"}</div>
                        <div className="text-xs text-muted-foreground">
                          {entry.startTime} - {entry.endTime}
                        </div>
                        {entry.room && (
                          <div className="text-xs text-muted-foreground">{entry.room}</div>
                        )}
                      </div>
                    );
                  }) || (
                    <div className="text-sm text-muted-foreground text-center py-4">
                      수업 없음
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              등록된 시간표가 없습니다.
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* 할일 목록과 학습 기록을 두 컬럼으로 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 할일 목록 섹션 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <ClipboardList className="h-6 w-6" />
            할일 목록
          </h2>
          {todosLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : todos.length > 0 ? (
            <Card>
              <CardContent className="p-6 space-y-3">
                {todos.slice(0, 5).map(todo => (
                  <div 
                    key={todo.id} 
                    className="flex items-start gap-3 p-3 rounded-md hover-elevate"
                    data-testid={`todo-item-${todo.id}`}
                  >
                    {todo.isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-medium ${todo.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                          {todo.title}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${priorityColors[todo.priority] || priorityColors.medium}`} />
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {getSubjectName(todo.subjectId)}
                        {todo.dueDate && ` · ${new Date(todo.dueDate).toLocaleDateString('ko-KR')}`}
                      </div>
                    </div>
                  </div>
                ))}
                {todos.length > 5 && (
                  <div className="text-sm text-muted-foreground text-center pt-2">
                    외 {todos.length - 5}개 항목
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                등록된 할일이 없습니다.
              </CardContent>
            </Card>
          )}
        </div>

        {/* 학습 기록 섹션 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Clock className="h-6 w-6" />
            최근 학습 기록
          </h2>
          {recordsLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : records.length > 0 ? (
            <Card>
              <CardContent className="p-6 space-y-3">
                {records.slice(0, 5).map(record => {
                  const subject = subjects.find(s => s.id === record.subjectId);
                  return (
                    <div 
                      key={record.id} 
                      className="p-3 rounded-md hover-elevate"
                      style={{ 
                        backgroundColor: subject?.color ? `${subject.color}15` : '#f9fafb',
                      }}
                      data-testid={`record-item-${record.id}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{subject?.name || "알 수 없음"}</span>
                        <Badge variant="outline">{record.duration}분</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(record.studyDate).toLocaleDateString('ko-KR')} · {record.startTime} - {record.endTime}
                      </div>
                      {record.notes && (
                        <div className="text-sm mt-2">{record.notes}</div>
                      )}
                      {record.rating && (
                        <div className="text-sm mt-2">
                          {"⭐".repeat(record.rating)}
                        </div>
                      )}
                    </div>
                  );
                })}
                {records.length > 5 && (
                  <div className="text-sm text-muted-foreground text-center pt-2">
                    외 {records.length - 5}개 기록
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                등록된 학습 기록이 없습니다.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Separator />

      {/* 학습 가이드 섹션 */}
      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">학습 가이드</h2>
          <p className="text-muted-foreground">
            효과적인 학습 방법과 유형별 맞춤 가이드
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <a key={resource.title} href={resource.href} data-testid={`link-resource-${resource.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <Card className="hover-elevate h-full">
                <CardHeader className="space-y-4">
                  <div className={`p-4 rounded-lg ${resource.bgColor} w-fit`}>
                    <resource.icon className={`h-8 w-8 ${resource.color}`} />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl">
                      {resource.title}
                    </CardTitle>
                    <CardDescription className="text-base">
                      {resource.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
