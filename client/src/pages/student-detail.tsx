import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import {
  type Student,
  type AnimalTest1Result,
  type AnimalTest2Result,
  type LearningStyleResult,
  type MbtiTestResult,
  animalTypes,
  animalTypes2,
  learningStyles,
  mbtiTypes,
  mbtiQuestions,
} from "@shared/schema";

export default function StudentDetail() {
  const [, params] = useRoute("/students/:id");
  const studentId = params?.id;

  const { data: students = [], isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const student = students.find((s) => s.id === studentId);

  const { data: animal1Result, isLoading: animal1Loading } = useQuery<AnimalTest1Result>({
    queryKey: [`/api/students/${studentId}/animal-test1-result`],
    enabled: !!studentId && !!student,
  });

  const { data: animal2Result, isLoading: animal2Loading } = useQuery<AnimalTest2Result>({
    queryKey: [`/api/students/${studentId}/animal-test2-result`],
    enabled: !!studentId && !!student,
  });

  const { data: learningResult, isLoading: learningLoading } = useQuery<LearningStyleResult>({
    queryKey: [`/api/students/${studentId}/learning-style-result`],
    enabled: !!studentId && !!student,
  });

  const { data: mbtiResult, isLoading: mbtiLoading } = useQuery<MbtiTestResult>({
    queryKey: [`/api/students/${studentId}/mbti-result`],
    enabled: !!studentId && !!student,
  });

  if (studentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-student">
        <p>로딩 중...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-muted-foreground">학생을 찾을 수 없습니다.</p>
        <Button variant="outline" asChild>
          <Link href="/students">
            <ArrowLeft className="h-4 w-4 mr-2" />
            목록으로 돌아가기
          </Link>
        </Button>
      </div>
    );
  }

  const animalQuestions = [
    {
      id: 1,
      question: "친구들과 놀 때 나는?",
      options: [
        { value: "lion", label: "내가 게임이나 놀이를 정하고 주도해요" },
        { value: "dolphin", label: "친구들과 함께 즐겁게 놀아요" },
        { value: "owl", label: "어떤 놀이를 할지 신중하게 생각해요" },
        { value: "elephant", label: "친구들이 하자는 대로 따라가요" },
      ],
    },
    {
      id: 2,
      question: "새로운 것을 배울 때 나는?",
      options: [
        { value: "lion", label: "빨리 배워서 다른 사람에게 알려주고 싶어요" },
        { value: "dolphin", label: "친구들과 함께 배우면 더 재미있어요" },
        { value: "owl", label: "차근차근 완벽하게 이해하고 싶어요" },
        { value: "elephant", label: "천천히 내 속도에 맞춰 배워요" },
      ],
    },
    {
      id: 3,
      question: "문제가 생겼을 때 나는?",
      options: [
        { value: "lion", label: "빠르게 결정하고 해결해요" },
        { value: "dolphin", label: "친구들과 이야기하며 해결 방법을 찾아요" },
        { value: "owl", label: "여러 가지 방법을 생각해본 후 결정해요" },
        { value: "elephant", label: "시간을 두고 천천히 생각해요" },
      ],
    },
    {
      id: 4,
      question: "팀 프로젝트를 할 때 나는?",
      options: [
        { value: "lion", label: "리더가 되어 팀을 이끌고 싶어요" },
        { value: "dolphin", label: "팀원들과 소통하며 함께 만들어가요" },
        { value: "owl", label: "계획을 세우고 체계적으로 진행해요" },
        { value: "elephant", label: "맡은 역할을 성실하게 수행해요" },
      ],
    },
    {
      id: 5,
      question: "친구가 고민을 얘기할 때 나는?",
      options: [
        { value: "lion", label: "해결 방법을 바로 제시해요" },
        { value: "dolphin", label: "공감하며 함께 이야기를 나눠요" },
        { value: "owl", label: "상황을 분석하고 조언을 해줘요" },
        { value: "elephant", label: "조용히 들어주고 위로해줘요" },
      ],
    },
  ];

  const lines = animalTypes2.map((animal, index) => ({
    id: index + 1,
    animalId: animal.id,
    features: animal.features,
  }));

  const learningQuestions = [
    {
      id: 1,
      question: "새로운 내용을 공부할 때 가장 좋은 방법은?",
      options: [
        { value: "visual", label: "그림, 도표, 영상을 보면서 공부해요", type: "visual" },
        { value: "auditory", label: "설명을 듣거나 소리 내어 읽으면서 공부해요", type: "auditory" },
        { value: "kinesthetic", label: "직접 해보면서 공부해요", type: "kinesthetic" },
        { value: "reading", label: "책이나 자료를 읽으면서 공부해요", type: "reading" },
      ],
    },
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild data-testid="button-back">
          <Link href="/students">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-student-name">{student.name}</h1>
          <p className="text-muted-foreground" data-testid="text-student-info">
            {student.studentNumber} {student.className && `| ${student.className}`}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>학생 정보</CardTitle>
          <CardDescription>기본 정보 및 테스트 결과 요약</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">동물 유형 1</p>
            {student.animalType1 ? (
              <Badge variant="outline" data-testid="badge-animal-type1">{student.animalType1}</Badge>
            ) : (
              <Badge variant="secondary" data-testid="badge-animal-type1-incomplete">미완료</Badge>
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">동물 유형 2</p>
            {student.animalType2 ? (
              <Badge variant="outline" data-testid="badge-animal-type2">{student.animalType2}</Badge>
            ) : (
              <Badge variant="secondary" data-testid="badge-animal-type2-incomplete">미완료</Badge>
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">학습 유형</p>
            {student.learningStyle ? (
              <Badge variant="outline" data-testid="badge-learning-style">{student.learningStyle}</Badge>
            ) : (
              <Badge variant="secondary" data-testid="badge-learning-style-incomplete">미완료</Badge>
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">MBTI</p>
            {student.mbti ? (
              <Badge variant="outline" data-testid="badge-mbti">{student.mbti}</Badge>
            ) : (
              <Badge variant="secondary" data-testid="badge-mbti-incomplete">미완료</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="animal1" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="animal1" data-testid="tab-animal1">동물 유형 1</TabsTrigger>
          <TabsTrigger value="animal2" data-testid="tab-animal2">동물 유형 2</TabsTrigger>
          <TabsTrigger value="learning" data-testid="tab-learning">학습 유형</TabsTrigger>
          <TabsTrigger value="mbti" data-testid="tab-mbti">MBTI</TabsTrigger>
        </TabsList>

        <TabsContent value="animal1" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                동물 유형 테스트 1
                {animal1Result ? (
                  <CheckCircle className="h-5 w-5 text-green-600" data-testid="icon-animal1-complete" />
                ) : (
                  <XCircle className="h-5 w-5 text-muted-foreground" data-testid="icon-animal1-incomplete" />
                )}
              </CardTitle>
              {animal1Result && (
                <CardDescription data-testid="text-animal1-completed">
                  완료일: {new Date(animal1Result.completedAt).toLocaleDateString()}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {animal1Loading && <p data-testid="loading-animal1">로딩 중...</p>}
              {!animal1Loading && !animal1Result && (
                <p className="text-muted-foreground" data-testid="text-animal1-not-completed">아직 테스트를 완료하지 않았습니다.</p>
              )}
              {animal1Result && (
                <>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <h3 className="font-semibold mb-2">결과</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {animalTypes.find((a) => a.id === animal1Result.animalType)?.emoji}
                      </span>
                      <div>
                        <p className="font-medium" data-testid="text-animal1-result">
                          {animalTypes.find((a) => a.id === animal1Result.animalType)?.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {animalTypes.find((a) => a.id === animal1Result.animalType)?.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">질문별 답변</h3>
                    <Accordion type="single" collapsible className="w-full">
                      {animalQuestions.map((q) => {
                        const answersObj = typeof animal1Result.answers === 'object' && animal1Result.answers !== null
                          ? animal1Result.answers as Record<string, string>
                          : {};
                        const answer = answersObj[q.id.toString()];
                        const selectedOption = q.options.find((opt) => opt.value === answer);

                        return (
                          <AccordionItem key={q.id} value={`question-${q.id}`}>
                            <AccordionTrigger data-testid={`accordion-animal1-question-${q.id}`}>
                              질문 {q.id}: {q.question}
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2">
                                <p className="text-sm font-medium">선택한 답변:</p>
                                <Badge variant="outline" data-testid={`badge-animal1-answer-${q.id}`}>
                                  {selectedOption?.label || answer || '답변 없음'}
                                </Badge>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="animal2" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                동물 유형 테스트 2
                {animal2Result ? (
                  <CheckCircle className="h-5 w-5 text-green-600" data-testid="icon-animal2-complete" />
                ) : (
                  <XCircle className="h-5 w-5 text-muted-foreground" data-testid="icon-animal2-incomplete" />
                )}
              </CardTitle>
              {animal2Result && (
                <CardDescription data-testid="text-animal2-completed">
                  완료일: {new Date(animal2Result.completedAt).toLocaleDateString()}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {animal2Loading && <p data-testid="loading-animal2">로딩 중...</p>}
              {!animal2Loading && !animal2Result && (
                <p className="text-muted-foreground" data-testid="text-animal2-not-completed">아직 테스트를 완료하지 않았습니다.</p>
              )}
              {animal2Result && (
                <>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <h3 className="font-semibold mb-2">결과</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {animalTypes2.find((a) => a.id === animal2Result.animalType)?.emoji}
                      </span>
                      <div>
                        <p className="font-medium" data-testid="text-animal2-result">
                          {animalTypes2.find((a) => a.id === animal2Result.animalType)?.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {animalTypes2.find((a) => a.id === animal2Result.animalType)?.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">라인별 점수</h3>
                    <Accordion type="single" collapsible className="w-full">
                      {lines.map((line) => {
                        const answersObj = typeof animal2Result.answers === 'object' && animal2Result.answers !== null
                          ? animal2Result.answers as Record<string, Record<string, number>>
                          : {};
                        const lineAnswers = answersObj[line.id.toString()] || {};
                        const animalInfo = animalTypes2.find((a) => a.id === line.animalId);

                        return (
                          <AccordionItem key={line.id} value={`line-${line.id}`}>
                            <AccordionTrigger data-testid={`accordion-animal2-line-${line.id}`}>
                              라인 {line.id}: {animalInfo?.emoji} {animalInfo?.name}
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {line.features.map((feature, idx) => {
                                  const score = lineAnswers?.[idx.toString()] || 0;
                                  return (
                                    <Badge
                                      key={idx}
                                      variant="outline"
                                      className="justify-between"
                                      data-testid={`badge-animal2-feature-${line.id}-${idx}`}
                                    >
                                      <span>{feature}</span>
                                      <span className="ml-2 font-bold">{score}</span>
                                    </Badge>
                                  );
                                })}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="learning" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                학습 유형 테스트
                {learningResult ? (
                  <CheckCircle className="h-5 w-5 text-green-600" data-testid="icon-learning-complete" />
                ) : (
                  <XCircle className="h-5 w-5 text-muted-foreground" data-testid="icon-learning-incomplete" />
                )}
              </CardTitle>
              {learningResult && (
                <CardDescription data-testid="text-learning-completed">
                  완료일: {new Date(learningResult.completedAt).toLocaleDateString()}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {learningLoading && <p data-testid="loading-learning">로딩 중...</p>}
              {!learningLoading && !learningResult && (
                <p className="text-muted-foreground" data-testid="text-learning-not-completed">아직 테스트를 완료하지 않았습니다.</p>
              )}
              {learningResult && (
                <>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <h3 className="font-semibold mb-2">결과</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {learningStyles.find((ls) => ls.id === learningResult.learningStyle)?.emoji}
                      </span>
                      <div>
                        <p className="font-medium" data-testid="text-learning-result">
                          {learningStyles.find((ls) => ls.id === learningResult.learningStyle)?.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {learningStyles.find((ls) => ls.id === learningResult.learningStyle)?.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">유형별 점수</h3>
                    <div className="space-y-2">
                      {learningStyles.map((style) => {
                        const scoresObj = typeof learningResult.scores === 'object' && learningResult.scores !== null
                          ? learningResult.scores as Record<string, number>
                          : {};
                        const score = scoresObj[style.id] || 0;
                        const scores = Object.values(scoresObj).filter((s): s is number => typeof s === 'number');
                        const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
                        const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;

                        return (
                          <div key={style.id} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span>{style.emoji}</span>
                                <span className="text-sm font-medium">{style.name}</span>
                              </div>
                              <span className="text-sm font-bold" data-testid={`text-learning-score-${style.id}`}>
                                {score}점
                              </span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mbti" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                MBTI 테스트
                {mbtiResult ? (
                  <CheckCircle className="h-5 w-5 text-green-600" data-testid="icon-mbti-complete" />
                ) : (
                  <XCircle className="h-5 w-5 text-muted-foreground" data-testid="icon-mbti-incomplete" />
                )}
              </CardTitle>
              {mbtiResult && (
                <CardDescription data-testid="text-mbti-completed">
                  완료일: {new Date(mbtiResult.completedAt).toLocaleDateString()}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {mbtiLoading && <p data-testid="loading-mbti">로딩 중...</p>}
              {!mbtiLoading && !mbtiResult && (
                <p className="text-muted-foreground" data-testid="text-mbti-not-completed">아직 테스트를 완료하지 않았습니다.</p>
              )}
              {mbtiResult && (
                <>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <h3 className="font-semibold mb-2">결과</h3>
                    <div>
                      <p className="text-4xl font-bold text-primary mb-2" data-testid="text-mbti-result">
                        {mbtiResult.mbtiType}
                      </p>
                      <p className="font-medium">
                        {mbtiTypes.find((m) => m.id === mbtiResult.mbtiType)?.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {mbtiTypes.find((m) => m.id === mbtiResult.mbtiType)?.description}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">차원별 점수</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { dim1: "E", dim2: "I", label: "외향 vs 내향" },
                        { dim1: "S", dim2: "N", label: "감각 vs 직관" },
                        { dim1: "T", dim2: "F", label: "사고 vs 감정" },
                        { dim1: "J", dim2: "P", label: "판단 vs 인식" },
                      ].map((dimension) => {
                        const scoresObj = typeof mbtiResult.scores === 'object' && mbtiResult.scores !== null
                          ? mbtiResult.scores as Record<string, number>
                          : {};
                        const score1 = scoresObj[dimension.dim1] || 0;
                        const score2 = scoresObj[dimension.dim2] || 0;

                        return (
                          <div key={dimension.label} className="space-y-2">
                            <p className="text-sm font-medium">{dimension.label}</p>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" data-testid={`badge-mbti-${dimension.dim1}`}>
                                {dimension.dim1}: {score1}
                              </Badge>
                              <Badge variant="outline" data-testid={`badge-mbti-${dimension.dim2}`}>
                                {dimension.dim2}: {score2}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">질문별 답변</h3>
                    <Accordion type="single" collapsible className="w-full">
                      {mbtiQuestions.map((q) => {
                        const answersObj = typeof mbtiResult.answers === 'object' && mbtiResult.answers !== null
                          ? mbtiResult.answers as Record<string, string>
                          : {};
                        const answer = answersObj[q.id.toString()];
                        const selectedOption = q.options.find((opt) => opt.type === answer);

                        return (
                          <AccordionItem key={q.id} value={`question-${q.id}`}>
                            <AccordionTrigger data-testid={`accordion-mbti-question-${q.id}`}>
                              질문 {q.id}: {q.question}
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2">
                                <p className="text-sm font-medium">선택한 답변:</p>
                                <Badge variant="outline" data-testid={`badge-mbti-answer-${q.id}`}>
                                  {answer ? `[${answer}] ${selectedOption?.text || '답변 없음'}` : '답변 없음'}
                                </Badge>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
