import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Brain, Heart, BookOpen, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import type { UserTestResult } from "@shared/schema";

const STEPS = [
  { id: 1, title: "동물 유형 테스트 1", icon: Heart, description: "4가지 동물 유형으로 성향 파악" },
  { id: 2, title: "동물 유형 테스트 2", icon: Sparkles, description: "9가지 동물 유형으로 세부 성격 분석" },
  { id: 3, title: "학습 스타일 테스트", icon: BookOpen, description: "VARK 학습 방식 진단" },
  { id: 4, title: "MBTI 테스트", icon: Brain, description: "16가지 성격 유형 분석" },
];

// Animal Type 1 Questions (5 questions)
const ANIMAL_TEST1_QUESTIONS = [
  {
    question: "친구들과 함께 과제를 할 때 나는?",
    options: [
      { text: "팀을 이끌고 역할을 분배한다", type: "lion" },
      { text: "모두의 의견을 듣고 조율한다", type: "dolphin" },
      { text: "계획을 세우고 꼼꼼하게 확인한다", type: "owl" },
      { text: "차분하게 맡은 일을 해낸다", type: "elephant" },
    ],
  },
  {
    question: "새로운 프로젝트를 시작할 때 나는?",
    options: [
      { text: "빠르게 결정하고 실행한다", type: "lion" },
      { text: "다른 사람들과 의논한다", type: "dolphin" },
      { text: "충분히 조사하고 계획한다", type: "owl" },
      { text: "천천히 준비해서 시작한다", type: "elephant" },
    ],
  },
  {
    question: "갈등 상황에서 나는?",
    options: [
      { text: "직접적으로 문제를 해결한다", type: "lion" },
      { text: "타협점을 찾으려고 노력한다", type: "dolphin" },
      { text: "논리적으로 분석하고 대안을 제시한다", type: "owl" },
      { text: "시간을 두고 생각한 뒤 대응한다", type: "elephant" },
    ],
  },
  {
    question: "스트레스를 받을 때 나는?",
    options: [
      { text: "문제의 원인을 찾아 해결한다", type: "lion" },
      { text: "친구들과 이야기하며 푼다", type: "dolphin" },
      { text: "혼자 조용히 생각을 정리한다", type: "owl" },
      { text: "천천히 마음을 가라앉힌다", type: "elephant" },
    ],
  },
  {
    question: "목표를 달성하는 방법은?",
    options: [
      { text: "빠르고 효율적으로 추진한다", type: "lion" },
      { text: "함께 협력하며 달성한다", type: "dolphin" },
      { text: "단계별로 철저히 계획한다", type: "owl" },
      { text: "꾸준히 노력하며 이뤄낸다", type: "elephant" },
    ],
  },
];

// MBTI Questions (12 questions, 4 for each dimension)
const MBTI_QUESTIONS = [
  // E/I
  { question: "새로운 사람을 만나는 것이 즐겁다", dimension: "EI", isPositive: true },
  { question: "혼자 있는 시간이 필요하다", dimension: "EI", isPositive: false },
  { question: "모임에서 먼저 말을 건다", dimension: "EI", isPositive: true },
  // S/N
  { question: "구체적인 사실과 데이터를 중시한다", dimension: "SN", isPositive: true },
  { question: "가능성과 잠재력에 관심이 많다", dimension: "SN", isPositive: false },
  { question: "현실적이고 실용적인 것을 선호한다", dimension: "SN", isPositive: true },
  // T/F
  { question: "논리적 분석이 감정보다 우선이다", dimension: "TF", isPositive: true },
  { question: "타인의 감정을 먼저 고려한다", dimension: "TF", isPositive: false },
  { question: "객관적 기준으로 판단한다", dimension: "TF", isPositive: true },
  // J/P
  { question: "계획을 세워 일정대로 진행한다", dimension: "JP", isPositive: true },
  { question: "융통성 있게 상황에 맞춰 행동한다", dimension: "JP", isPositive: false },
  { question: "정리정돈을 중요하게 생각한다", dimension: "JP", isPositive: true },
];

// Learning Style Questions (12 questions, 3 for each style)
const LEARNING_QUESTIONS = [
  { question: "그림, 도표, 차트를 보며 공부할 때 이해가 잘 된다", style: "visual" },
  { question: "설명을 들으면서 공부하는 것을 선호한다", style: "auditory" },
  { question: "직접 해보며 배우는 것이 효과적이다", style: "kinesthetic" },
  { question: "글로 쓰여진 자료를 읽으며 공부한다", style: "reading" },
  { question: "색깔로 구분하거나 하이라이트를 사용한다", style: "visual" },
  { question: "소리내어 읽거나 토론하며 공부한다", style: "auditory" },
  { question: "실험이나 실습을 통해 배운다", style: "kinesthetic" },
  { question: "요약 노트를 작성하며 공부한다", style: "reading" },
  { question: "시각적 자료(영상, 그림)를 활용한다", style: "visual" },
  { question: "강의나 오디오 자료를 듣는다", style: "auditory" },
  { question: "움직이거나 활동하며 공부한다", style: "kinesthetic" },
  { question: "책이나 글을 많이 읽는다", style: "reading" },
];

export default function IntegratedTest() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [test1Answers, setTest1Answers] = useState<string[]>([]);
  const [mbtiAnswers, setMbtiAnswers] = useState<number[]>(new Array(12).fill(3));
  const [learningAnswers, setLearningAnswers] = useState<number[]>(new Array(12).fill(3));
  const [currentQuestion, setCurrentQuestion] = useState(0);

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
      setMbtiAnswers(new Array(12).fill(3));
      setLearningAnswers(new Array(12).fill(3));
      setCurrentQuestion(0);
      toast({ title: "테스트가 초기화되었습니다" });
    },
  });

  const handleTest1Answer = (type: string) => {
    const newAnswers = [...test1Answers, type];
    setTest1Answers(newAnswers);
    
    if (newAnswers.length === ANIMAL_TEST1_QUESTIONS.length) {
      // Calculate result
      const counts: Record<string, number> = {};
      newAnswers.forEach(answer => {
        counts[answer] = (counts[answer] || 0) + 1;
      });
      const result = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      
      // Move to next step
      setCurrentStep(1);
      setCurrentQuestion(0);
      setTest1Answers([]);
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleMbtiComplete = () => {
    setCurrentStep(2);
    setCurrentQuestion(0);
  };

  const handleLearningComplete = () => {
    setCurrentStep(3);
    setCurrentQuestion(0);
  };

  const handleFinalSubmit = () => {
    // Calculate all results
    const test1Counts: Record<string, number> = {};
    test1Answers.forEach(answer => {
      test1Counts[answer] = (test1Counts[answer] || 0) + 1;
    });
    const animalType1 = Object.entries(test1Counts).sort((a, b) => b[1] - a[1])[0][0];

    // MBTI calculation
    const ei = mbtiAnswers[0] + mbtiAnswers[2] > 6 ? "E" : "I";
    const sn = mbtiAnswers[3] + mbtiAnswers[5] > 6 ? "S" : "N";
    const tf = mbtiAnswers[6] + mbtiAnswers[8] > 6 ? "T" : "F";
    const jp = mbtiAnswers[9] + mbtiAnswers[11] > 6 ? "J" : "P";
    const mbtiType = ei + sn + tf + jp;

    // Learning style calculation
    const visualScore = learningAnswers[0] + learningAnswers[4] + learningAnswers[8];
    const auditoryScore = learningAnswers[1] + learningAnswers[5] + learningAnswers[9];
    const kinestheticScore = learningAnswers[2] + learningAnswers[6] + learningAnswers[10];
    const readingScore = learningAnswers[3] + learningAnswers[7] + learningAnswers[11];

    const styles = [
      { name: "visual", score: visualScore },
      { name: "auditory", score: auditoryScore },
      { name: "kinesthetic", score: kinestheticScore },
      { name: "reading", score: readingScore },
    ];
    const learningStyle = styles.sort((a, b) => b.score - a.score)[0].name;

    saveResultMutation.mutate({
      animalType1,
      animalType2: "tiger",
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
              <p className="text-sm">동물 유형: {existingResult.animalType1}</p>
              <p className="text-sm">MBTI: {existingResult.mbtiType}</p>
              <p className="text-sm">학습 스타일: {existingResult.learningStyle}</p>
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

  const progress = ((currentStep + (currentQuestion / 5)) / 4) * 100;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">통합 성향 테스트</h1>
        <p className="text-muted-foreground">4단계 테스트를 통해 나의 성향과 학습 스타일을 알아보세요</p>
        <Progress value={progress} className="h-2" data-testid="progress-test" />
      </div>

      <div className="grid grid-cols-4 gap-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <Card key={step.id} className={currentStep === index ? "border-primary" : ""}>
              <CardContent className="p-4 text-center space-y-2">
                <Icon className={`h-8 w-8 mx-auto ${currentStep === index ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-sm font-medium">{step.title}</p>
                {currentStep > index && <CheckCircle2 className="h-5 w-5 mx-auto text-green-500" />}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {currentStep === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[0].title}</CardTitle>
            <CardDescription>{STEPS[0].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">질문 {currentQuestion + 1}/5</p>
              <p className="text-lg">{ANIMAL_TEST1_QUESTIONS[currentQuestion].question}</p>
            </div>
            <div className="grid gap-3">
              {ANIMAL_TEST1_QUESTIONS[currentQuestion].options.map((option, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  className="h-auto p-4 justify-start text-left"
                  onClick={() => handleTest1Answer(option.type)}
                  data-testid={`button-answer-${idx}`}
                >
                  {option.text}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[1].title}</CardTitle>
            <CardDescription>가상 결과로 처리됩니다</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleMbtiComplete} data-testid="button-next-step">
              다음 단계로
            </Button>
          </CardContent>
        </Card>
      )}

      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[2].title}</CardTitle>
            <CardDescription>{STEPS[2].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">질문 {currentQuestion + 1}/12</p>
              <p className="text-lg">{LEARNING_QUESTIONS[currentQuestion].question}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm">전혀 아니다</span>
              <input
                type="range"
                min="1"
                max="5"
                value={learningAnswers[currentQuestion]}
                onChange={(e) => {
                  const newAnswers = [...learningAnswers];
                  newAnswers[currentQuestion] = Number(e.target.value);
                  setLearningAnswers(newAnswers);
                }}
                className="flex-1"
                data-testid={`slider-learning-${currentQuestion}`}
              />
              <span className="text-sm">매우 그렇다</span>
            </div>
            <Button
              onClick={() => {
                if (currentQuestion < 11) {
                  setCurrentQuestion(currentQuestion + 1);
                } else {
                  handleLearningComplete();
                }
              }}
              data-testid="button-next-question"
            >
              {currentQuestion < 11 ? "다음" : "완료"}
            </Button>
          </CardContent>
        </Card>
      )}

      {currentStep === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[3].title}</CardTitle>
            <CardDescription>{STEPS[3].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="font-medium">질문 {currentQuestion + 1}/12</p>
              <p className="text-lg">{MBTI_QUESTIONS[currentQuestion].question}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm">전혀 아니다</span>
              <input
                type="range"
                min="1"
                max="5"
                value={mbtiAnswers[currentQuestion]}
                onChange={(e) => {
                  const newAnswers = [...mbtiAnswers];
                  newAnswers[currentQuestion] = Number(e.target.value);
                  setMbtiAnswers(newAnswers);
                }}
                className="flex-1"
                data-testid={`slider-mbti-${currentQuestion}`}
              />
              <span className="text-sm">매우 그렇다</span>
            </div>
            <Button
              onClick={() => {
                if (currentQuestion < 11) {
                  setCurrentQuestion(currentQuestion + 1);
                } else {
                  handleFinalSubmit();
                }
              }}
              data-testid="button-submit-test"
            >
              {currentQuestion < 11 ? "다음" : "테스트 완료"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
