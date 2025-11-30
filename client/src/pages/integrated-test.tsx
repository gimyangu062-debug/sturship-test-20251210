import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Brain, Heart, BookOpen, Sparkles, Lightbulb, Pencil } from "lucide-react";
import { useLocation } from "wouter";
import type { UserTestResult, UserSettings } from "@shared/schema";
import { mbtiQuestions, mbtiScaleLabels, mbtiTypes, animalTypes, animalTypes2, learningStyles } from "@shared/schema";

type SchoolLevel = "elementary" | "middle" | "high";

const GRADE_LEVEL_HINTS: Record<SchoolLevel, {
  testExplanation: string;
  animalTest1Tip: string;
  animalTest2Tip: string;
  learningStyleTip: string;
  mbtiTip: string;
}> = {
  elementary: {
    testExplanation: "이 테스트는 너의 성격과 공부 스타일을 알아보는 거야! 정답은 없으니까 솔직하게 대답해줘!",
    animalTest1Tip: "동물들처럼 우리도 모두 다른 성격을 가지고 있어요. 나와 가장 비슷한 동물을 찾아볼까요?",
    animalTest2Tip: "이번에는 조금 더 자세히 알아볼 거예요. 각 특징이 나와 얼마나 비슷한지 점수로 표시해보세요!",
    learningStyleTip: "우리는 눈으로 보거나, 귀로 듣거나, 직접 해보면서 배워요. 너는 어떤 방법이 좋을까?",
    mbtiTip: "성격에는 여러 가지 스타일이 있어요. 나는 어떤 스타일인지 알아보자!"
  },
  middle: {
    testExplanation: "이 테스트로 나의 성향과 학습 스타일을 파악해보세요. 솔직하게 답변하면 더 정확한 결과를 얻을 수 있어요.",
    animalTest1Tip: "4가지 동물 유형으로 기본적인 성향을 파악합니다. 직감적으로 가장 가까운 선택지를 골라주세요.",
    animalTest2Tip: "9가지 동물 유형으로 세부 성격을 분석합니다. 각 특성에 대해 1~5점으로 평가해주세요.",
    learningStyleTip: "VARK 학습 스타일 테스트입니다. 시각, 청각, 읽기/쓰기, 실천형 중 나의 주요 학습 방식을 알아보세요.",
    mbtiTip: "MBTI는 4가지 성향 축으로 16가지 성격 유형을 분류합니다. 평소 나의 경향을 떠올리며 답해보세요."
  },
  high: {
    testExplanation: "통합 성향 테스트를 통해 자신의 성격 유형과 최적의 학습 방법을 파악할 수 있습니다. 결과를 바탕으로 효과적인 학습 전략을 수립해보세요.",
    animalTest1Tip: "4가지 동물 유형(사자, 돌고래, 올빼미, 코끼리)으로 리더십, 협력, 분석력, 안정성 중심의 기본 성향을 진단합니다.",
    animalTest2Tip: "9가지 동물 유형을 통해 세부적인 성격 특성을 분석합니다. 54개 항목에 대해 자기 평가를 진행합니다.",
    learningStyleTip: "VARK 모델 기반 학습 스타일 진단입니다. 결과에 따라 시각자료, 청각학습, 실습, 읽기/쓰기 중심의 학습법을 추천받을 수 있습니다.",
    mbtiTip: "MBTI 4개 축(E/I, S/N, T/F, J/P)에서 자신의 선호를 파악합니다. 진로 탐색과 학습 계획 수립에 활용해보세요."
  }
};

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
  
  // Step 4: MBTI (5-step scale)
  const [mbtiAnswers, setMbtiAnswers] = useState<Record<number, number>>({});
  const [mbtiCurrentQ, setMbtiCurrentQ] = useState(0);
  const [mbtiCurrentAnswer, setMbtiCurrentAnswer] = useState<number | null>(null);

  // Direct score input
  const [directInputOpen, setDirectInputOpen] = useState(false);
  const [directAnimalType1, setDirectAnimalType1] = useState("lion");
  const [directAnimalType2, setDirectAnimalType2] = useState("tiger");
  const [directLearningStyle, setDirectLearningStyle] = useState("visual");
  const [directMbtiType, setDirectMbtiType] = useState("INTJ");
  const [directVisualScore, setDirectVisualScore] = useState(2);
  const [directAuditoryScore, setDirectAuditoryScore] = useState(2);
  const [directKinestheticScore, setDirectKinestheticScore] = useState(1);
  const [directReadingScore, setDirectReadingScore] = useState(1);

  const { data: existingResult } = useQuery<UserTestResult>({
    queryKey: ["/api/user-test-result"],
  });

  const { data: settings } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
  });

  const schoolLevel: SchoolLevel = (settings?.schoolLevel as SchoolLevel) || "high";
  const hints = GRADE_LEVEL_HINTS[schoolLevel];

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
      setMbtiAnswers({});
      setMbtiCurrentQ(0);
      setMbtiCurrentAnswer(null);
      toast({ title: "테스트가 초기화되었습니다" });
    },
  });

  const handleDirectInputSubmit = () => {
    saveResultMutation.mutate({
      animalType1: directAnimalType1,
      animalType2: directAnimalType2,
      learningStyle: directLearningStyle,
      mbtiType: directMbtiType,
      visualScore: directVisualScore,
      auditoryScore: directAuditoryScore,
      kinestheticScore: directKinestheticScore,
      readingScore: directReadingScore,
      completedAt: new Date().toISOString(),
    });
    setDirectInputOpen(false);
  };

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
    if (mbtiCurrentAnswer !== null) {
      const questionId = mbtiQuestions[mbtiCurrentQ].id;
      const newAnswers = { ...mbtiAnswers, [questionId]: mbtiCurrentAnswer };
      setMbtiAnswers(newAnswers);
      
      if (Object.keys(newAnswers).length === mbtiQuestions.length) {
        handleFinalSubmit(newAnswers);
      } else {
        setMbtiCurrentQ(mbtiCurrentQ + 1);
        const nextQId = mbtiQuestions[mbtiCurrentQ + 1]?.id;
        setMbtiCurrentAnswer(newAnswers[nextQId] ?? null);
      }
    }
  };

  const handleFinalSubmit = (finalMbtiAnswers: Record<number, number>) => {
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

    // Calculate MBTI from 5-step scale
    const axisScores: Record<string, { left: number; right: number }> = {
      EI: { left: 0, right: 0 },
      SN: { left: 0, right: 0 },
      TF: { left: 0, right: 0 },
      JP: { left: 0, right: 0 },
    };
    mbtiQuestions.forEach((q) => {
      const answer = finalMbtiAnswers[q.id];
      if (answer !== undefined) {
        if (answer === 1) {
          axisScores[q.axis].left += 2;
        } else if (answer === 2) {
          axisScores[q.axis].left += 1;
        } else if (answer === 3) {
          axisScores[q.axis].left += 0.5;
          axisScores[q.axis].right += 0.5;
        } else if (answer === 4) {
          axisScores[q.axis].right += 1;
        } else if (answer === 5) {
          axisScores[q.axis].right += 2;
        }
      }
    });
    const mbtiType = 
      (axisScores.EI.left >= axisScores.EI.right ? 'E' : 'I') +
      (axisScores.SN.left >= axisScores.SN.right ? 'S' : 'N') +
      (axisScores.TF.left >= axisScores.TF.right ? 'T' : 'F') +
      (axisScores.JP.left >= axisScores.JP.right ? 'J' : 'P');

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
    Object.keys(mbtiAnswers).length;
  
  const progress = (completedQuestions / totalQuestions) * 100;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold">통합 성향 테스트</h1>
            <p className="text-muted-foreground">{hints.testExplanation}</p>
          </div>
          <Dialog open={directInputOpen} onOpenChange={setDirectInputOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-direct-input">
                <Pencil className="h-4 w-4 mr-2" />
                점수 직접 입력
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>테스트 점수 직접 입력</DialogTitle>
                <DialogDescription>
                  이미 알고 있는 테스트 결과를 직접 입력하세요
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <Label>동물 유형 1 (4가지)</Label>
                  <Select value={directAnimalType1} onValueChange={setDirectAnimalType1}>
                    <SelectTrigger data-testid="select-animal-type1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {animalTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>동물 유형 2 (9가지)</Label>
                  <Select value={directAnimalType2} onValueChange={setDirectAnimalType2}>
                    <SelectTrigger data-testid="select-animal-type2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {animalTypes2.map((type) => (
                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>학습 스타일</Label>
                  <Select value={directLearningStyle} onValueChange={setDirectLearningStyle}>
                    <SelectTrigger data-testid="select-learning-style">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {learningStyles.map((style) => (
                        <SelectItem key={style.id} value={style.id}>{style.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>MBTI 유형</Label>
                  <Select value={directMbtiType} onValueChange={setDirectMbtiType}>
                    <SelectTrigger data-testid="select-mbti-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mbtiTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>{type.id} - {type.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-4">
                  <Label>학습 스타일 점수 (VARK)</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm text-muted-foreground">시각형</Label>
                      <Input 
                        type="number" 
                        min={0} 
                        max={6}
                        value={directVisualScore} 
                        onChange={(e) => setDirectVisualScore(Number(e.target.value))}
                        data-testid="input-visual-score"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm text-muted-foreground">청각형</Label>
                      <Input 
                        type="number" 
                        min={0} 
                        max={6}
                        value={directAuditoryScore} 
                        onChange={(e) => setDirectAuditoryScore(Number(e.target.value))}
                        data-testid="input-auditory-score"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm text-muted-foreground">실천형</Label>
                      <Input 
                        type="number" 
                        min={0} 
                        max={6}
                        value={directKinestheticScore} 
                        onChange={(e) => setDirectKinestheticScore(Number(e.target.value))}
                        data-testid="input-kinesthetic-score"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm text-muted-foreground">읽기/쓰기형</Label>
                      <Input 
                        type="number" 
                        min={0} 
                        max={6}
                        value={directReadingScore} 
                        onChange={(e) => setDirectReadingScore(Number(e.target.value))}
                        data-testid="input-reading-score"
                      />
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleDirectInputSubmit} 
                  className="w-full"
                  disabled={saveResultMutation.isPending}
                  data-testid="button-submit-direct-input"
                >
                  {saveResultMutation.isPending ? "저장 중..." : "저장하기"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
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
            <div className="p-3 rounded-lg bg-primary/5 border-l-4 border-primary">
              <div className="flex items-start gap-2">
                <Lightbulb className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-primary/90">{hints.animalTest1Tip}</p>
              </div>
            </div>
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
            <div className="p-3 rounded-lg bg-primary/5 border-l-4 border-primary">
              <div className="flex items-start gap-2">
                <Lightbulb className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-primary/90">{hints.animalTest2Tip}</p>
              </div>
            </div>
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
            <div className="p-3 rounded-lg bg-primary/5 border-l-4 border-primary">
              <div className="flex items-start gap-2">
                <Lightbulb className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-primary/90">{hints.learningStyleTip}</p>
              </div>
            </div>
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

      {/* Step 4: MBTI - 5-step scale */}
      {currentStep === 3 && mbtiCurrentQ < mbtiQuestions.length && (() => {
        const question = mbtiQuestions[mbtiCurrentQ];
        return (
          <Card>
            <CardHeader>
              <CardTitle>{STEPS[3].title}</CardTitle>
              <CardDescription>{STEPS[3].description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {mbtiCurrentQ === 0 && (
                <div className="p-3 rounded-lg bg-primary/5 border-l-4 border-primary">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-primary/90">{hints.mbtiTip}</p>
                  </div>
                </div>
              )}
              <div className="space-y-4">
                <p className="font-medium">질문 {mbtiCurrentQ + 1}/{mbtiQuestions.length}</p>
                <p className="text-lg text-center">{question.question}</p>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <div className="max-w-[40%] text-left p-3 rounded-lg bg-primary/5 border-l-4 border-primary">
                    {question.leftText}
                  </div>
                  <div className="max-w-[40%] text-right p-3 rounded-lg bg-muted border-r-4 border-muted-foreground">
                    {question.rightText}
                  </div>
                </div>
                
                <RadioGroup 
                  value={mbtiCurrentAnswer?.toString() ?? ""} 
                  onValueChange={(val) => setMbtiCurrentAnswer(parseInt(val))}
                  className="flex justify-center gap-2"
                >
                  {mbtiScaleLabels.map((scale) => (
                    <div key={scale.value} className="flex flex-col items-center gap-2">
                      <div
                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all hover-elevate ${
                          mbtiCurrentAnswer === scale.value
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30 hover:border-primary/50"
                        }`}
                        onClick={() => setMbtiCurrentAnswer(scale.value)}
                        data-testid={`scale-${mbtiCurrentQ}-${scale.value}`}
                      >
                        <RadioGroupItem 
                          value={scale.value.toString()} 
                          id={`scale-${scale.value}`}
                          className="sr-only"
                        />
                        <span className="text-lg font-semibold">{scale.value}</span>
                      </div>
                      <Label 
                        htmlFor={`scale-${scale.value}`}
                        className="text-xs text-muted-foreground text-center max-w-[60px]"
                      >
                        {scale.value === 1 && "매우\n왼쪽"}
                        {scale.value === 2 && "약간\n왼쪽"}
                        {scale.value === 3 && "중립"}
                        {scale.value === 4 && "약간\n오른쪽"}
                        {scale.value === 5 && "매우\n오른쪽"}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              
              <Button onClick={handleMbtiNext} disabled={mbtiCurrentAnswer === null} data-testid="button-submit">
                {mbtiCurrentQ === mbtiQuestions.length - 1 ? "테스트 완료" : "다음"}
              </Button>
            </CardContent>
          </Card>
        );
      })()}
    </div>
  );
}
