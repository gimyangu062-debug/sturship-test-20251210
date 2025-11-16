import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Brain, Heart, BookOpen, Sparkles, Lightbulb } from "lucide-react";
import { useLocation } from "wouter";
import type { UserTestResult } from "@shared/schema";
import { mbtiQuestions } from "@shared/schema";

const STEPS = [
  { id: 1, title: "동물 유형 1", icon: Heart, description: "기본 성향 파악 (5문제)" },
  { id: 2, title: "동물 유형 2", icon: Sparkles, description: "세부 성격 분석 (54문제)" },
  { id: 3, title: "학습 스타일", icon: BookOpen, description: "VARK 학습 방식 진단 (6문제)" },
  { id: 4, title: "MBTI", icon: Brain, description: "성격 유형 분석 (12문제)" },
  { id: 5, title: "완료", icon: CheckCircle2, description: "결과 확인" },
];

// Animal Type 1 Questions (기존 테스트 1에서 가져옴)
const ANIMAL_TEST1_QUESTIONS = [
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

// Animal Type 2 Lines (기존 테스트 2에서 가져옴)
const ANIMAL_TEST2_LINES = [
  {
    id: 1,
    animalId: "tiger",
    features: ["추진력 있는", "주도적인", "도전적인", "결단력 있는", "통솔력 있는", "카리스마 있는"]
  },
  {
    id: 2,
    animalId: "elephant2",
    features: ["평화로운", "여유로운", "안정적인", "주변에 공평한", "인내심 강한", "갈등을 조정하는"]
  },
  {
    id: 3,
    animalId: "cow",
    features: ["규칙 잘지키는", "모범적인", "정확한", "책임감 있는", "의무를 다하는", "기본에 충실한"]
  },
  {
    id: 4,
    animalId: "dog",
    features: ["정이 많은", "관계 지향적인", "칭찬을 잘하는", "배려심 있는", "도움을 잘 주는", "친절한"]
  },
  {
    id: 5,
    animalId: "eagle",
    features: ["성공을 중시하는", "목표 지향적", "기회를 놓치지 않는", "효율적인", "설득력 있는", "경쟁을 즐기는"]
  },
  {
    id: 6,
    animalId: "peacock",
    features: ["특별함을 가진", "창조력 있는", "자유로운", "자연스러운", "개성 있는", "감성적인"]
  },
  {
    id: 7,
    animalId: "owl2",
    features: ["통찰력 있는", "분석적인", "집중력 있는", "수집·정리 잘하는", "독립적인", "꾸준히 관찰하는"]
  },
  {
    id: 8,
    animalId: "deer",
    features: ["신중한", "안전을 중시하는", "거듭 확인하는", "절제·조절하는", "성실한", "신뢰받는"]
  },
  {
    id: 9,
    animalId: "monkey",
    features: ["재미있는", "활발한", "호기심 강한", "창의적인", "유쾌한", "다재다능한"]
  },
];

// Learning Style Questions (기존 학습 테스트에서 가져옴)
const LEARNING_QUESTIONS = [
  {
    id: 1,
    question: "새로운 내용을 공부할 때 가장 좋은 방법은?",
    options: [
      { value: "visual", label: "그림, 도표, 영상을 보면서 공부해요" },
      { value: "auditory", label: "설명을 듣거나 소리 내어 읽으면서 공부해요" },
      { value: "kinesthetic", label: "직접 해보면서 공부해요" },
      { value: "reading", label: "책이나 자료를 읽으면서 공부해요" },
    ],
  },
  {
    id: 2,
    question: "수업 시간에 가장 집중이 잘 될 때는?",
    options: [
      { value: "visual", label: "선생님이 칠판에 그림이나 표를 그릴 때" },
      { value: "auditory", label: "선생님의 설명을 들을 때" },
      { value: "kinesthetic", label: "직접 실험이나 활동을 할 때" },
      { value: "reading", label: "교과서나 프린트를 읽을 때" },
    ],
  },
  {
    id: 3,
    question: "중요한 내용을 기억하기 위해 나는?",
    options: [
      { value: "visual", label: "형광펜으로 표시하거나 그림을 그려요" },
      { value: "auditory", label: "소리 내어 읽거나 녹음해서 들어요" },
      { value: "kinesthetic", label: "직접 써보거나 몸으로 표현해요" },
      { value: "reading", label: "여러 번 읽고 요약해요" },
    ],
  },
  {
    id: 4,
    question: "시험 공부를 할 때 나는?",
    options: [
      { value: "visual", label: "마인드맵이나 도표를 만들어요" },
      { value: "auditory", label: "친구들과 서로 설명해줘요" },
      { value: "kinesthetic", label: "문제를 직접 풀면서 공부해요" },
      { value: "reading", label: "노트를 정리하고 반복해서 읽어요" },
    ],
  },
  {
    id: 5,
    question: "가장 재미있는 수업 방식은?",
    options: [
      { value: "visual", label: "영상이나 사진 자료를 보는 수업" },
      { value: "auditory", label: "토론하거나 발표하는 수업" },
      { value: "kinesthetic", label: "실험이나 만들기 활동 수업" },
      { value: "reading", label: "책이나 자료를 읽고 분석하는 수업" },
    ],
  },
  {
    id: 6,
    question: "복습을 할 때 나는?",
    options: [
      { value: "visual", label: "그림이나 표를 다시 그려봐요" },
      { value: "auditory", label: "누군가에게 설명하듯이 말해봐요" },
      { value: "kinesthetic", label: "문제를 다시 풀어봐요" },
      { value: "reading", label: "노트를 다시 읽어봐요" },
    ],
  },
];

type Test2Scores = Record<number, Record<number, number>>; // lineId -> featureIndex -> score

export default function IntegratedTest() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  
  // Step 1: Animal Test 1
  const [test1Answers, setTest1Answers] = useState<string[]>([]);
  const [test1CurrentQ, setTest1CurrentQ] = useState(0);
  const [test1CurrentAnswer, setTest1CurrentAnswer] = useState("");
  
  // Step 2: Animal Test 2
  const [test2Scores, setTest2Scores] = useState<Test2Scores>({});
  const [test2CurrentLine, setTest2CurrentLine] = useState(0);
  
  // Step 3: Learning Style
  const [learningAnswers, setLearningAnswers] = useState<string[]>([]);
  const [learningCurrentQ, setLearningCurrentQ] = useState(0);
  const [learningCurrentAnswer, setLearningCurrentAnswer] = useState("");
  
  // Step 4: MBTI
  const [mbtiAnswers, setMbtiAnswers] = useState<string[]>([]);
  const [mbtiCurrentQ, setMbtiCurrentQ] = useState(0);
  const [mbtiCurrentAnswer, setMbtiCurrentAnswer] = useState("");

  const { data: existingResult } = useQuery<UserTestResult>({
    queryKey: ["/api/user-test-result"],
  });

  const saveResultMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/user-test-result", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-test-result"] });
      toast({ title: "테스트 결과가 저장되었습니다!" });
      navigate("/test-result");
    },
  });

  const resetTestMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", "/api/user-test-result", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-test-result"] });
      setCurrentStep(0);
      setTest1Answers([]);
      setTest1CurrentQ(0);
      setTest1CurrentAnswer("");
      setTest2Scores({});
      setTest2CurrentLine(0);
      setLearningAnswers([]);
      setLearningCurrentQ(0);
      setLearningCurrentAnswer("");
      setMbtiAnswers([]);
      setMbtiCurrentQ(0);
      setMbtiCurrentAnswer("");
      toast({ title: "테스트가 초기화되었습니다" });
    },
  });

  // Initialize Test 2 scores when line changes
  useEffect(() => {
    if (currentStep === 1) {
      const lineId = test2CurrentLine + 1;
      const currentLineScores = test2Scores[lineId] || {};
      const line = ANIMAL_TEST2_LINES[test2CurrentLine];
      
      const needsInitialization = line.features.some((_, idx) => currentLineScores[idx] === undefined);
      
      if (needsInitialization) {
        const initialScores: Record<number, number> = {};
        line.features.forEach((_, idx) => {
          if (currentLineScores[idx] === undefined) {
            initialScores[idx] = 3;
          }
        });
        
        if (Object.keys(initialScores).length > 0) {
          setTest2Scores(prev => ({
            ...prev,
            [lineId]: {
              ...currentLineScores,
              ...initialScores
            }
          }));
        }
      }
    }
  }, [currentStep, test2CurrentLine]);

  // Step 1 handlers
  const handleTest1Next = () => {
    if (test1CurrentAnswer) {
      const newAnswers = [...test1Answers, test1CurrentAnswer];
      setTest1Answers(newAnswers);
      
      if (newAnswers.length === ANIMAL_TEST1_QUESTIONS.length) {
        setCurrentStep(1);
        setTest1CurrentQ(0);
        setTest1CurrentAnswer("");
      } else {
        setTest1CurrentQ(test1CurrentQ + 1);
        setTest1CurrentAnswer("");
      }
    }
  };

  // Step 2 handlers
  const handleTest2ScoreChange = (featureIndex: number, value: number) => {
    setTest2Scores(prev => ({
      ...prev,
      [test2CurrentLine + 1]: {
        ...(prev[test2CurrentLine + 1] || {}),
        [featureIndex]: value
      }
    }));
  };

  const handleTest2Next = () => {
    if (test2CurrentLine === ANIMAL_TEST2_LINES.length - 1) {
      setCurrentStep(2);
      setTest2CurrentLine(0);
    } else {
      setTest2CurrentLine(test2CurrentLine + 1);
    }
  };

  const handleTest2Previous = () => {
    if (test2CurrentLine > 0) {
      setTest2CurrentLine(test2CurrentLine - 1);
    }
  };

  // Step 3 handlers
  const handleLearningNext = () => {
    if (learningCurrentAnswer) {
      const newAnswers = [...learningAnswers, learningCurrentAnswer];
      setLearningAnswers(newAnswers);
      
      if (newAnswers.length === LEARNING_QUESTIONS.length) {
        setCurrentStep(3);
        setLearningCurrentQ(0);
        setLearningCurrentAnswer("");
      } else {
        setLearningCurrentQ(learningCurrentQ + 1);
        setLearningCurrentAnswer("");
      }
    }
  };

  // Step 4 handlers
  const handleMbtiNext = () => {
    if (mbtiCurrentAnswer) {
      const newAnswers = [...mbtiAnswers, mbtiCurrentAnswer];
      setMbtiAnswers(newAnswers);
      
      if (newAnswers.length === mbtiQuestions.length) {
        handleFinalSubmit(newAnswers);
      } else {
        setMbtiCurrentQ(mbtiCurrentQ + 1);
        setMbtiCurrentAnswer("");
      }
    }
  };

  const handleFinalSubmit = (finalMbtiAnswers: string[]) => {
    // Calculate Animal Type 1
    const test1Counts: Record<string, number> = {};
    test1Answers.forEach(answer => {
      test1Counts[answer] = (test1Counts[answer] || 0) + 1;
    });
    const animalType1Entries = Object.entries(test1Counts).sort((a, b) => b[1] - a[1]);
    const animalType1 = animalType1Entries.length > 0 ? animalType1Entries[0][0] : 'lion';

    // Calculate Animal Type 2
    const lineTotals = ANIMAL_TEST2_LINES.map(line => {
      const lineScores = test2Scores[line.id] || {};
      return {
        lineId: line.id,
        animalId: line.animalId,
        total: line.features.reduce((sum, _, idx) => sum + (lineScores[idx] || 0), 0)
      };
    });
    const animalType2Sorted = lineTotals.sort((a, b) => b.total - a.total);
    const animalType2 = animalType2Sorted.length > 0 ? animalType2Sorted[0].animalId : 'tiger';

    // Calculate Learning Style
    const learningCounts: Record<string, number> = {};
    learningAnswers.forEach(answer => {
      learningCounts[answer] = (learningCounts[answer] || 0) + 1;
    });
    const learningStyleEntries = Object.entries(learningCounts).sort((a, b) => b[1] - a[1]);
    const learningStyle = learningStyleEntries.length > 0 ? learningStyleEntries[0][0] : 'visual';

    // Calculate MBTI
    const mbtiScores: Record<string, number> = {
      E: 0, I: 0,
      S: 0, N: 0,
      T: 0, F: 0,
      J: 0, P: 0,
    };
    finalMbtiAnswers.forEach((answer) => {
      mbtiScores[answer] = (mbtiScores[answer] || 0) + 1;
    });
    const mbtiType = 
      (mbtiScores.E >= mbtiScores.I ? 'E' : 'I') +
      (mbtiScores.S >= mbtiScores.N ? 'S' : 'N') +
      (mbtiScores.T >= mbtiScores.F ? 'T' : 'F') +
      (mbtiScores.J >= mbtiScores.P ? 'J' : 'P');

    // Calculate learning scores (approximate from style answers)
    const visualScore = learningCounts.visual || 0;
    const auditoryScore = learningCounts.auditory || 0;
    const kinestheticScore = learningCounts.kinesthetic || 0;
    const readingScore = learningCounts.reading || 0;

    saveResultMutation.mutate({
      animalType1,
      animalType2,
      learningStyle,
      mbtiType,
      visualScore,
      auditoryScore,
      kinestheticScore,
      readingScore,
      completedAt: new Date().toISOString(),
    });
  };

  if (existingResult) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              테스트 완료
            </CardTitle>
            <CardDescription>이미 통합 테스트를 완료하셨습니다</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <p className="text-sm text-muted-foreground">완료 시간: {new Date(existingResult.completedAt).toLocaleString()}</p>
              <p className="text-sm">동물 유형 1: {existingResult.animalType1}</p>
              <p className="text-sm">동물 유형 2: {existingResult.animalType2}</p>
              <p className="text-sm">학습 스타일: {existingResult.learningStyle}</p>
              <p className="text-sm">MBTI: {existingResult.mbtiType}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => navigate("/test-result")} data-testid="button-view-result">
                결과 확인
              </Button>
              <Button variant="outline" onClick={() => resetTestMutation.mutate()} data-testid="button-reset-test">
                테스트 다시하기
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalQuestions = 
    ANIMAL_TEST1_QUESTIONS.length + 
    (ANIMAL_TEST2_LINES.length * 6) + 
    LEARNING_QUESTIONS.length + 
    mbtiQuestions.length;
  
  const completedQuestions = 
    test1Answers.length + 
    (test2CurrentLine * 6) + 
    learningAnswers.length + 
    mbtiAnswers.length;
  
  const progress = (completedQuestions / totalQuestions) * 100;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">통합 성향 테스트</h1>
        <p className="text-muted-foreground">5단계 테스트를 통해 나의 성향과 학습 스타일을 알아보세요</p>
        <Progress value={progress} className="h-2" data-testid="progress-test" />
        <p className="text-sm text-muted-foreground">
          {completedQuestions}/{totalQuestions} 문제 완료
        </p>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <Card key={step.id} className={currentStep === index ? "border-primary" : ""}>
              <CardContent className="p-4 text-center space-y-2">
                <Icon className={`h-6 w-6 mx-auto ${currentStep === index ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-xs font-medium">{step.title}</p>
                {currentStep > index && <CheckCircle2 className="h-5 w-5 mx-auto text-green-500" />}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Step 1: Animal Test 1 */}
      {currentStep === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[0].title}</CardTitle>
            <CardDescription>{STEPS[0].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">질문 {test1CurrentQ + 1}/{ANIMAL_TEST1_QUESTIONS.length}</p>
              <p className="text-lg">{ANIMAL_TEST1_QUESTIONS[test1CurrentQ].question}</p>
            </div>
            <RadioGroup value={test1CurrentAnswer} onValueChange={setTest1CurrentAnswer}>
              <div className="space-y-3">
                {ANIMAL_TEST1_QUESTIONS[test1CurrentQ].options.map((option, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={`q${test1CurrentQ}-${idx}`} data-testid={`radio-answer-${idx}`} />
                    <Label htmlFor={`q${test1CurrentQ}-${idx}`} className="flex-1 cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
            <Button onClick={handleTest1Next} disabled={!test1CurrentAnswer} data-testid="button-next">
              다음
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Animal Test 2 */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[1].title}</CardTitle>
            <CardDescription>{STEPS[1].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">라인 {test2CurrentLine + 1}/{ANIMAL_TEST2_LINES.length}</p>
              <p className="text-sm text-muted-foreground">각 특성에 대해 자신에게 해당하는 정도를 선택하세요 (1=전혀 아님, 5=매우 그렇다)</p>
            </div>
            <div className="space-y-6">
              {ANIMAL_TEST2_LINES[test2CurrentLine].features.map((feature, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label>{feature}</Label>
                    <span className="text-sm font-medium">{test2Scores[test2CurrentLine + 1]?.[idx] || 3}</span>
                  </div>
                  <Slider
                    value={[test2Scores[test2CurrentLine + 1]?.[idx] || 3]}
                    onValueChange={(values) => handleTest2ScoreChange(idx, values[0])}
                    min={1}
                    max={5}
                    step={1}
                    data-testid={`slider-feature-${idx}`}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>전혀 아님</span>
                    <span>매우 그렇다</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              {test2CurrentLine > 0 && (
                <Button variant="outline" onClick={handleTest2Previous} data-testid="button-previous">
                  이전
                </Button>
              )}
              <Button onClick={handleTest2Next} data-testid="button-next">
                {test2CurrentLine === ANIMAL_TEST2_LINES.length - 1 ? "다음 단계" : "다음 라인"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Learning Style */}
      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[2].title}</CardTitle>
            <CardDescription>{STEPS[2].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">질문 {learningCurrentQ + 1}/{LEARNING_QUESTIONS.length}</p>
              <p className="text-lg">{LEARNING_QUESTIONS[learningCurrentQ].question}</p>
            </div>
            <RadioGroup value={learningCurrentAnswer} onValueChange={setLearningCurrentAnswer}>
              <div className="space-y-3">
                {LEARNING_QUESTIONS[learningCurrentQ].options.map((option, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={`learning-${learningCurrentQ}-${idx}`} data-testid={`radio-answer-${idx}`} />
                    <Label htmlFor={`learning-${learningCurrentQ}-${idx}`} className="flex-1 cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
            <Button onClick={handleLearningNext} disabled={!learningCurrentAnswer} data-testid="button-next">
              다음
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 4: MBTI */}
      {currentStep === 3 && mbtiCurrentQ < mbtiQuestions.length && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[3].title}</CardTitle>
            <CardDescription>{STEPS[3].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">질문 {mbtiCurrentQ + 1}/{mbtiQuestions.length}</p>
              <p className="text-lg">{mbtiQuestions[mbtiCurrentQ].question}</p>
            </div>
            <RadioGroup value={mbtiCurrentAnswer} onValueChange={setMbtiCurrentAnswer}>
              <div className="space-y-3">
                {mbtiQuestions[mbtiCurrentQ].options.map((option: any, idx: number) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.type} id={`mbti-${mbtiCurrentQ}-${idx}`} data-testid={`radio-answer-${idx}`} />
                    <Label htmlFor={`mbti-${mbtiCurrentQ}-${idx}`} className="flex-1 cursor-pointer">
                      {option.text}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
            <Button onClick={handleMbtiNext} disabled={!mbtiCurrentAnswer} data-testid="button-submit">
              {mbtiCurrentQ === mbtiQuestions.length - 1 ? "테스트 완료" : "다음"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
