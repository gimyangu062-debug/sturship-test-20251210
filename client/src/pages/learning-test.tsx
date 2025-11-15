import { useState } from "react";
import { useRoute } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ChevronLeft, ChevronRight, Check, TrendingUp, TrendingDown, Brain, BookOpen, Clock, Lightbulb, Target, Users, ExternalLink, Video } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { learningStyles } from "@shared/schema";
import { learningStrategyVideos, learningStyleVideos } from "@shared/learningVideos";

// 학습 스타일 질문 (기존)
const styleQuestions = [
  {
    id: 1,
    question: "새로운 내용을 공부할 때 가장 좋은 방법은?",
    category: "style",
    options: [
      { value: "visual", label: "그림, 도표, 영상을 보면서 공부해요", type: "visual" },
      { value: "auditory", label: "설명을 듣거나 소리 내어 읽으면서 공부해요", type: "auditory" },
      { value: "kinesthetic", label: "직접 해보면서 공부해요", type: "kinesthetic" },
      { value: "reading", label: "책이나 자료를 읽으면서 공부해요", type: "reading" },
      { value: "none", label: "특별히 공부를 잘 안 해요 / 잘 모르겠어요", type: "none" },
    ],
  },
  {
    id: 2,
    question: "수업 시간에 가장 집중이 잘 될 때는?",
    category: "style",
    options: [
      { value: "visual", label: "선생님이 칠판에 그림이나 표를 그릴 때", type: "visual" },
      { value: "auditory", label: "선생님의 설명을 들을 때", type: "auditory" },
      { value: "kinesthetic", label: "직접 실험이나 활동을 할 때", type: "kinesthetic" },
      { value: "reading", label: "교과서나 프린트를 읽을 때", type: "reading" },
      { value: "none", label: "수업에 집중이 잘 안 돼요 / 잘 모르겠어요", type: "none" },
    ],
  },
  {
    id: 3,
    question: "중요한 내용을 기억하기 위해 나는?",
    category: "style",
    options: [
      { value: "visual", label: "형광펜으로 표시하거나 그림을 그려요", type: "visual" },
      { value: "auditory", label: "소리 내어 읽거나 녹음해서 들어요", type: "auditory" },
      { value: "kinesthetic", label: "직접 써보거나 몸으로 표현해요", type: "kinesthetic" },
      { value: "reading", label: "여러 번 읽고 요약해요", type: "reading" },
      { value: "none", label: "특별히 하는 게 없어요 / 잘 모르겠어요", type: "none" },
    ],
  },
  {
    id: 4,
    question: "시험 공부를 할 때 나는?",
    category: "style",
    options: [
      { value: "visual", label: "마인드맵이나 도표를 만들어요", type: "visual" },
      { value: "auditory", label: "친구들과 서로 설명해줘요", type: "auditory" },
      { value: "kinesthetic", label: "문제를 직접 풀면서 공부해요", type: "kinesthetic" },
      { value: "reading", label: "노트를 정리하고 반복해서 읽어요", type: "reading" },
      { value: "none", label: "시험 공부를 거의 안 해요 / 잘 모르겠어요", type: "none" },
    ],
  },
  {
    id: 5,
    question: "가장 재미있는 수업 방식은?",
    category: "style",
    options: [
      { value: "visual", label: "영상이나 사진 자료를 보는 수업", type: "visual" },
      { value: "auditory", label: "토론하거나 발표하는 수업", type: "auditory" },
      { value: "kinesthetic", label: "실험이나 만들기 활동 수업", type: "kinesthetic" },
      { value: "reading", label: "책이나 자료를 읽고 분석하는 수업", type: "reading" },
      { value: "none", label: "수업이 재미없어요 / 잘 모르겠어요", type: "none" },
    ],
  },
  {
    id: 6,
    question: "복습을 할 때 나는?",
    category: "style",
    options: [
      { value: "visual", label: "그림이나 표를 다시 그려봐요", type: "visual" },
      { value: "auditory", label: "누군가에게 설명하듯이 말해봐요", type: "auditory" },
      { value: "kinesthetic", label: "문제를 다시 풀어봐요", type: "kinesthetic" },
      { value: "reading", label: "노트를 다시 읽어봐요", type: "reading" },
      { value: "none", label: "복습을 거의 안 해요 / 잘 모르겠어요", type: "none" },
    ],
  },
];

// 학습 전략 질문 (신규 - 5가지 효과적인 학습 전략)
const strategyQuestions = [
  // 분산학습 (Spaced Learning)
  {
    id: 7,
    question: "시험 2주 전, 나의 공부 방법은?",
    category: "strategy",
    options: [
      { value: "spaced", label: "지금부터 조금씩 매일 공부해요", type: "spaced", score: 3 },
      { value: "neutral", label: "1주일 전부터 집중적으로 공부해요", type: "spaced", score: 1 },
      { value: "cramming", label: "시험 1-2일 전에 몰아서 공부해요", type: "spaced", score: 0 },
      { value: "none", label: "시험 공부를 거의 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 8,
    question: "배운 내용을 복습하는 방법은?",
    category: "strategy",
    options: [
      { value: "spaced", label: "당일, 3일 후, 1주 후처럼 간격을 두고 여러 번 복습해요", type: "spaced", score: 3 },
      { value: "neutral", label: "며칠 동안 집중적으로 여러 번 복습해요", type: "spaced", score: 1 },
      { value: "cramming", label: "시험 직전에 한 번 복습해요", type: "spaced", score: 0 },
      { value: "none", label: "복습을 거의 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  // 인출연습 (Retrieval Practice)
  {
    id: 9,
    question: "공부한 내용을 확인하는 방법은?",
    category: "strategy",
    options: [
      { value: "retrieval", label: "책을 덮고 머릿속에서 기억해내요", type: "retrieval", score: 3 },
      { value: "neutral", label: "중요한 부분을 다시 읽어봐요", type: "retrieval", score: 1 },
      { value: "reread", label: "형광펜 친 부분을 여러 번 읽어요", type: "retrieval", score: 0 },
      { value: "none", label: "확인을 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 10,
    question: "시험 준비를 할 때 나는?",
    category: "strategy",
    options: [
      { value: "retrieval", label: "백지 테스트나 문제 풀이로 확인해요", type: "retrieval", score: 3 },
      { value: "neutral", label: "노트를 보면서 문제를 풀어요", type: "retrieval", score: 1 },
      { value: "reread", label: "교과서와 노트를 반복해서 읽어요", type: "retrieval", score: 0 },
      { value: "none", label: "시험 준비를 거의 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 11,
    question: "새로 배운 용어를 외울 때 나는?",
    category: "strategy",
    options: [
      { value: "retrieval", label: "플래시카드로 맞춰보면서 외워요", type: "retrieval", score: 3 },
      { value: "neutral", label: "노트에 여러 번 써보면서 외워요", type: "retrieval", score: 1 },
      { value: "reread", label: "계속 읽으면서 외워요", type: "retrieval", score: 0 },
      { value: "none", label: "외우지 않아요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  // 정교화 (Elaboration)
  {
    id: 12,
    question: "새로운 개념을 배울 때 나는?",
    category: "strategy",
    options: [
      { value: "elaboration", label: "'왜 그럴까?', '어떻게 연결될까?' 질문하며 이해해요", type: "elaboration", score: 3 },
      { value: "neutral", label: "예시를 찾아보면서 이해해요", type: "elaboration", score: 1 },
      { value: "memorize", label: "일단 외우고 나중에 이해해요", type: "elaboration", score: 0 },
      { value: "none", label: "이해하려고 노력 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 13,
    question: "여러 과목을 공부할 때 나는?",
    category: "strategy",
    options: [
      { value: "elaboration", label: "과목 간 비슷한 점이나 차이점을 찾아봐요", type: "elaboration", score: 3 },
      { value: "neutral", label: "가끔 연결되는 부분을 생각해봐요", type: "elaboration", score: 1 },
      { value: "separate", label: "각 과목을 따로따로 공부해요", type: "elaboration", score: 0 },
      { value: "none", label: "여러 과목을 공부하지 않아요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  // 자기조절학습 (Self-Regulated Learning)
  {
    id: 14,
    question: "공부를 시작하기 전에 나는?",
    category: "strategy",
    options: [
      { value: "selfregulation", label: "오늘의 목표와 계획을 세워요", type: "selfregulation", score: 3 },
      { value: "neutral", label: "대략적인 순서를 정해요", type: "selfregulation", score: 1 },
      { value: "noplan", label: "바로 시작해요", type: "selfregulation", score: 0 },
      { value: "none", label: "공부를 거의 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 15,
    question: "공부하는 중에 나는?",
    category: "strategy",
    options: [
      { value: "selfregulation", label: "이해되는지, 시간은 잘 지키는지 점검해요", type: "selfregulation", score: 3 },
      { value: "neutral", label: "가끔 진도를 확인해요", type: "selfregulation", score: 1 },
      { value: "nocheck", label: "계획 없이 끝까지 공부해요", type: "selfregulation", score: 0 },
      { value: "none", label: "공부를 거의 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 16,
    question: "공부가 끝난 후 나는?",
    category: "strategy",
    options: [
      { value: "selfregulation", label: "무엇을 배웠는지, 다음엔 어떻게 할지 평가해요", type: "selfregulation", score: 3 },
      { value: "neutral", label: "오늘 한 내용을 간단히 정리해요", type: "selfregulation", score: 1 },
      { value: "noreflection", label: "그냥 끝내요", type: "selfregulation", score: 0 },
      { value: "none", label: "공부를 거의 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  // 능동학습 (Active Learning)
  {
    id: 17,
    question: "수업 시간에 나는?",
    category: "strategy",
    options: [
      { value: "active", label: "질문하고, 메모하고, 생각하며 참여해요", type: "active", score: 3 },
      { value: "neutral", label: "중요한 부분만 메모해요", type: "active", score: 1 },
      { value: "passive", label: "듣기만 해요", type: "active", score: 0 },
      { value: "none", label: "수업에 집중을 안 해요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
  {
    id: 18,
    question: "친구들과 공부할 때 나는?",
    category: "strategy",
    options: [
      { value: "active", label: "서로 가르쳐주고 토론해요", type: "active", score: 3 },
      { value: "neutral", label: "모르는 문제를 물어봐요", type: "active", score: 1 },
      { value: "passive", label: "주로 듣기만 해요", type: "active", score: 0 },
      { value: "none", label: "친구들과 공부하지 않아요 / 잘 모르겠어요", type: "none", score: 0 },
    ],
  },
];

const questions = [...styleQuestions, ...strategyQuestions];

export default function LearningTest() {
  const [, params] = useRoute("/learning-test/:linkId");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});

  const [strategyScores, setStrategyScores] = useState<Record<string, number>>({});
  const [noneStyleCount, setNoneStyleCount] = useState(0);
  const [noneStrategyCount, setNoneStrategyCount] = useState(0);

  const submitMutation = useMutation({
    mutationFn: async (data: { 
      studentId: string; 
      answers: Record<number, string>; 
      learningStyle: string;
      scores: Record<string, number>;
      strategyScores: Record<string, number>;
    }) => {
      return await apiRequest("POST", "/api/learning-test/submit", data);
    },
    onSuccess: () => {
      setIsComplete(true);
    },
  });

  const handleNext = () => {
    if (currentAnswer) {
      const newAnswers = { ...answers, [currentQuestion]: currentAnswer };
      setAnswers(newAnswers);

      if (currentQuestion === questions.length - 1) {
        // Calculate learning style scores (questions 1-6)
        const allStyleScores: Record<string, number> = {
          visual: 0,
          auditory: 0,
          kinesthetic: 0,
          reading: 0,
          none: 0,
        };
        
        styleQuestions.forEach((q) => {
          const answer = newAnswers[q.id - 1];
          if (answer) {
            allStyleScores[answer] = (allStyleScores[answer] || 0) + 1;
          }
        });
        
        // Separate 'none' count and regular scores
        const styleNoneCount = allStyleScores.none;
        const newScores: Record<string, number> = {
          visual: allStyleScores.visual,
          auditory: allStyleScores.auditory,
          kinesthetic: allStyleScores.kinesthetic,
          reading: allStyleScores.reading,
        };
        
        setScores(newScores);
        setNoneStyleCount(styleNoneCount);
        
        // Find dominant learning style (excluding 'none')
        const validStyles = Object.entries(newScores)
          .sort((a, b) => b[1] - a[1]);
        
        let learningStyle = 'visual'; // default
        
        // If more than half answers are 'none', mark as unknown
        if (styleNoneCount >= styleQuestions.length / 2) {
          learningStyle = 'unknown';
        } else if (validStyles.length > 0 && validStyles[0][1] > 0) {
          learningStyle = validStyles[0][0];
        }
        
        console.log('[Learning Test] Style calculation:', {
          styleNoneCount,
          newScores,
          learningStyle,
          threshold: styleQuestions.length / 2
        });
        
        setResult(learningStyle);

        // Calculate strategy scores (questions 7-18)
        const newStrategyScores: Record<string, number> = {
          spaced: 0,
          retrieval: 0,
          elaboration: 0,
          selfregulation: 0,
          active: 0,
        };
        
        let strategyNoneCount = 0;

        strategyQuestions.forEach((q) => {
          const answerValue = newAnswers[q.id - 1];
          if (answerValue !== undefined) {
            if (answerValue === 'none') {
              strategyNoneCount++;
            } else {
              const selectedOption = q.options.find(opt => opt.value === answerValue);
              if (selectedOption && selectedOption.type && selectedOption.score !== undefined) {
                newStrategyScores[selectedOption.type] = 
                  (newStrategyScores[selectedOption.type] || 0) + selectedOption.score;
              }
            }
          }
        });

        setStrategyScores(newStrategyScores);
        setNoneStrategyCount(strategyNoneCount);

        // Submit
        if (params?.linkId) {
          submitMutation.mutate({
            studentId: params.linkId,
            answers: newAnswers,
            learningStyle,
            scores: newScores,
            strategyScores: newStrategyScores,
          });
        }
      } else {
        setCurrentQuestion(currentQuestion + 1);
        setCurrentAnswer(answers[currentQuestion + 1] || "");
      }
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setCurrentAnswer(answers[currentQuestion - 1] || "");
    }
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const resultStyle = result ? learningStyles.find((s) => s.id === result) : null;

  // Define strategy information
  const strategyInfo: Record<string, { name: string; icon: any; description: string; maxScore: number }> = {
    spaced: { 
      name: "분산학습", 
      icon: Clock,
      description: "시간을 두고 나누어 복습하는 능력",
      maxScore: 6
    },
    retrieval: { 
      name: "인출연습", 
      icon: Brain,
      description: "머릿속에서 기억을 꺼내는 능력",
      maxScore: 9
    },
    elaboration: { 
      name: "정교화", 
      icon: Lightbulb,
      description: "깊이 이해하고 연결하는 능력",
      maxScore: 6
    },
    selfregulation: { 
      name: "자기조절학습", 
      icon: Target,
      description: "계획하고 점검하는 능력",
      maxScore: 9
    },
    active: { 
      name: "능동학습", 
      icon: Users,
      description: "적극적으로 참여하는 능력",
      maxScore: 6
    },
  };

  // Generate personalized recommendations
  const getRecommendations = () => {
    const recommendations: { strategy: string; level: string; tips: string[] }[] = [];
    
    Object.entries(strategyScores).forEach(([strategy, score]) => {
      const info = strategyInfo[strategy];
      if (!info) return;
      
      const percentage = (score / info.maxScore) * 100;
      let level = "";
      let tips: string[] = [];
      
      if (percentage >= 67) {
        level = "우수";
        tips = [
          `${info.name}을(를) 이미 잘 활용하고 있어요!`,
          "현재의 좋은 습관을 계속 유지하세요.",
          "다른 과목이나 다른 사람들에게도 이 방법을 공유해보세요."
        ];
      } else if (percentage >= 34) {
        level = "보통";
        tips = getImprovementTips(strategy, "moderate");
      } else {
        level = "개선 필요";
        tips = getImprovementTips(strategy, "high");
      }
      
      recommendations.push({ strategy, level, tips });
    });
    
    return recommendations;
  };

  const getImprovementTips = (strategy: string, priority: "moderate" | "high") => {
    const tips: Record<string, Record<string, string[]>> = {
      spaced: {
        moderate: [
          "시험 1주일 전부터 매일 조금씩 복습 계획을 세워보세요",
          "당일, 3일 후, 1주 후로 복습 일정을 달력에 표시해보세요",
          "하루에 몰아하지 말고 30분씩 여러 날에 나누어 공부하세요"
        ],
        high: [
          "벼락치기를 피하고, 최소 3일 이상 시간을 두고 공부하세요",
          "배운 날 + 다음 날 + 1주 후 패턴으로 복습해보세요",
          "플래너나 앱으로 복습 일정을 미리 정해두세요"
        ]
      },
      retrieval: {
        moderate: [
          "책을 덮고 머릿속에서 기억해내는 연습을 더 자주 해보세요",
          "공부 후 백지 테스트로 확인하는 습관을 만드세요",
          "문제집을 풀 때 답을 보지 말고 먼저 풀어보세요"
        ],
        high: [
          "다시 읽기보다 '백지에 써보기'로 바꾸세요",
          "플래시카드를 만들어 맞춰보는 연습을 하세요",
          "친구에게 설명해주거나 혼자 가르치는 시늉을 해보세요"
        ]
      },
      elaboration: {
        moderate: [
          "'왜 이럴까?', '어떻게 연결될까?' 질문하는 습관을 기르세요",
          "새로운 개념을 배우면 이전에 배운 것과 연결해보세요",
          "마인드맵으로 개념 간 관계를 그려보세요"
        ],
        high: [
          "단순 암기 대신 이해하고 내 말로 설명해보세요",
          "예시를 찾고 '왜 그럴까?' 질문하며 공부하세요",
          "과목 간 비슷한 점과 다른 점을 찾아보세요"
        ]
      },
      selfregulation: {
        moderate: [
          "공부 전 오늘의 목표를 3가지 정도 적어보세요",
          "중간중간 '지금 잘하고 있나?' 스스로 점검하세요",
          "공부 후 '무엇을 배웠나?' 간단히 평가해보세요"
        ],
        high: [
          "공부 시작 전 반드시 계획을 세우는 습관을 만드세요",
          "타이머를 사용해 계획한 시간을 지키는 연습을 하세요",
          "하루 공부 후 체크리스트로 달성도를 확인하세요"
        ]
      },
      active: {
        moderate: [
          "수업 시간에 질문을 1개 이상 하려고 노력하세요",
          "중요한 내용은 메모하면서 듣는 습관을 기르세요",
          "친구들과 서로 문제를 내고 맞춰보세요"
        ],
        high: [
          "수동적으로 듣기만 하지 말고 질문하며 참여하세요",
          "친구에게 설명해주거나 토론하는 시간을 만드세요",
          "노트 필기를 하고, 의문점을 표시하며 공부하세요"
        ]
      }
    };
    
    return tips[strategy]?.[priority] || [];
  };

  if (isComplete && resultStyle) {
    const recommendations = getRecommendations();
    
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 py-8">
        <div className="max-w-4xl w-full space-y-4">
          <Card>
            <CardHeader className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3">
                <Check className="h-12 w-12 text-green-600" />
                <div className="text-left">
                  <CardTitle className="text-2xl" data-testid="text-result-title">
                    학습법 분석 완료
                  </CardTitle>
                  <CardDescription>
                    학습 스타일과 전략을 분석했습니다
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            {(noneStyleCount >= 3 || noneStrategyCount >= 6) && (
              <CardContent>
                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4" data-testid="alert-low-engagement">
                  <div className="flex gap-3">
                    <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <h4 className="font-semibold text-amber-900 dark:text-amber-100">학습 습관 형성이 필요해요</h4>
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        {noneStyleCount >= 3 && noneStrategyCount >= 6 
                          ? `학습 스타일 질문 ${noneStyleCount}개, 학습 전략 질문 ${noneStrategyCount}개에 "공부를 잘 안 함" 또는 "잘 모르겠어요"로 응답하셨습니다.`
                          : noneStyleCount >= 3
                          ? `학습 스타일 질문 ${noneStyleCount}개에 "공부를 잘 안 함" 또는 "잘 모르겠어요"로 응답하셨습니다.`
                          : `학습 전략 질문 ${noneStrategyCount}개에 "공부를 잘 안 함" 또는 "잘 모르겠어요"로 응답하셨습니다.`
                        }
                      </p>
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        {noneStyleCount >= 3 
                          ? "아래 학습 스타일 결과는 응답하신 질문들만을 바탕으로 한 제한적인 분석입니다. "
                          : ""
                        }
                        현재 학습 습관이 충분히 형성되지 않았거나, 자신에게 맞는 학습 방법을 아직 찾지 못한 상태일 수 있습니다.
                      </p>
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        <strong>선생님과 상담을 통해 학습 습관을 형성하고, 자신에게 맞는 학습 방법을 찾아보는 것을 권장합니다.</strong>
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>

          <Tabs defaultValue="style" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="style" data-testid="tab-style">학습 스타일</TabsTrigger>
              <TabsTrigger value="strategies" data-testid="tab-strategies">학습 전략</TabsTrigger>
              <TabsTrigger value="recommendations" data-testid="tab-recommendations">맞춤 추천</TabsTrigger>
            </TabsList>

            <TabsContent value="style" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-6 w-6 text-primary" />
                    <div>
                      <CardTitle>주요 학습 스타일: {resultStyle.name}</CardTitle>
                      <CardDescription>{resultStyle.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    {Object.entries(scores)
                      .filter(([type]) => type !== 'none')
                      .map(([type, score]) => {
                        const style = learningStyles.find((s) => s.id === type);
                        // Calculate percentage based on non-"none" answers only
                        const validAnswerCount = styleQuestions.length - noneStyleCount;
                        const percentage = validAnswerCount > 0 
                          ? (score / validAnswerCount) * 100 
                          : 0;
                        return (
                          <div key={type} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium">{style?.name}</span>
                              <span className="text-muted-foreground">
                                {score}/{validAnswerCount > 0 ? validAnswerCount : styleQuestions.length}
                              </span>
                            </div>
                            <div className="h-3 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${percentage}%` }}
                                data-testid={`progress-${type}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      {resultStyle.name} 특성
                    </h4>
                    <ul className="space-y-1 text-sm">
                      {resultStyle.id === "visual" && (
                        <>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>그림, 도표, 마인드맵 등 시각 자료 활용</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>색깔 펜으로 중요한 부분 표시</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>교육 영상과 이미지 자료 선호</span>
                          </li>
                        </>
                      )}
                      {resultStyle.id === "auditory" && (
                        <>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>소리 내어 읽거나 녹음해서 복습</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>친구들과 토론하고 설명하기</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>강의를 듣고 음성 자료 활용</span>
                          </li>
                        </>
                      )}
                      {resultStyle.id === "kinesthetic" && (
                        <>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>직접 문제를 풀고 실험하기</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>체험 활동과 실습 참여</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>손으로 쓰고 몸으로 익히기</span>
                          </li>
                        </>
                      )}
                      {resultStyle.id === "reading" && (
                        <>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>책과 자료를 읽으며 학습</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>노트 필기를 꼼꼼히 작성</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>요약하고 정리하는 습관</span>
                          </li>
                        </>
                      )}
                      {resultStyle.id === "unknown" && (
                        <div className="text-sm text-muted-foreground">
                          <p>응답하신 질문이 부족하여 명확한 학습 스타일을 파악하기 어렵습니다.</p>
                          <p className="mt-2">다양한 학습 방법을 시도해보면서 자신에게 맞는 스타일을 찾아가세요:</p>
                          <ul className="mt-2 space-y-1 ml-4">
                            <li>• 시각 자료(그림, 도표)로 공부해보기</li>
                            <li>• 소리 내어 읽거나 설명해보기</li>
                            <li>• 직접 문제를 풀고 실습해보기</li>
                            <li>• 노트 정리와 요약해보기</li>
                          </ul>
                        </div>
                      )}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="strategies" className="space-y-4">
              {Object.entries(strategyScores).map(([strategy, score]) => {
                const info = strategyInfo[strategy];
                if (!info) return null;
                
                const Icon = info.icon;
                const percentage = (score / info.maxScore) * 100;
                let level = "";
                let variant: "default" | "secondary" | "destructive" = "default";
                
                if (percentage >= 67) {
                  level = "우수";
                  variant = "default";
                } else if (percentage >= 34) {
                  level = "보통";
                  variant = "secondary";
                } else {
                  level = "개선 필요";
                  variant = "destructive";
                }
                
                return (
                  <Card key={strategy}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{info.name}</CardTitle>
                            <CardDescription className="text-sm">{info.description}</CardDescription>
                          </div>
                        </div>
                        <Badge variant={variant} data-testid={`badge-${strategy}`}>
                          {level}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">활용도</span>
                          <span className="font-medium">{score}/{info.maxScore}</span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${percentage}%` }}
                            data-testid={`progress-${strategy}`}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>

            <TabsContent value="recommendations" className="space-y-4">
              {recommendations.map(({ strategy, level, tips }) => {
                const info = strategyInfo[strategy];
                if (!info) return null;
                
                const Icon = info.icon;
                const isStrong = level === "우수";
                
                return (
                  <Card key={strategy}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isStrong ? "bg-green-100 dark:bg-green-900" : "bg-orange-100 dark:bg-orange-900"}`}>
                          <Icon className={`h-5 w-5 ${isStrong ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"}`} />
                        </div>
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {info.name}
                            {isStrong ? (
                              <TrendingUp className="h-4 w-4 text-green-600" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-orange-600" />
                            )}
                          </CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {tips.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>
          </Tabs>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Video className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>학습 자료 및 훈련 동영상</CardTitle>
                  <CardDescription>학습 전략과 스타일별 추천 자료를 확인하세요</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full">
                <AccordionItem value="strategies" data-testid="accordion-strategies">
                  <AccordionTrigger className="text-lg font-semibold" data-testid="trigger-strategies">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      <span>학습 전략 훈련 자료</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-4">
                    {Object.entries(learningStrategyVideos).map(([key, strategy]) => (
                      <div key={key} className="border-l-4 border-primary pl-4 space-y-3" data-testid={`strategy-${key}`}>
                        <div>
                          <h4 className="font-semibold text-base">{strategy.title}</h4>
                          <p className="text-sm text-muted-foreground">{strategy.description}</p>
                        </div>
                        <div className="space-y-2">
                          {strategy.resources.map((resource, idx) => (
                            <a
                              key={idx}
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-start gap-3 p-3 rounded-lg border hover-elevate active-elevate-2 group"
                              data-testid={`link-strategy-${key}-${idx}`}
                            >
                              <Badge variant={resource.type === "concept" ? "default" : "secondary"} className="text-xs px-2 py-0.5 no-default-active-elevate">
                                {resource.type === "concept" ? "개념" : "실습"}
                              </Badge>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">{resource.title}</span>
                                  <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{resource.description}</p>
                              </div>
                            </a>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Video className="h-4 w-4" />
                          <span>YouTube 검색: {strategy.youtubeSearch}</span>
                        </div>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="styles" data-testid="accordion-styles">
                  <AccordionTrigger className="text-lg font-semibold" data-testid="trigger-styles">
                    <div className="flex items-center gap-2">
                      <Brain className="h-5 w-5 text-primary" />
                      <span>학습 스타일별 자료</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-4">
                    {Object.entries(learningStyleVideos).map(([key, style]) => (
                      <div key={key} className="border-l-4 border-secondary pl-4 space-y-3" data-testid={`style-${key}`}>
                        <div>
                          <h4 className="font-semibold text-base">{style.title}</h4>
                          <p className="text-sm text-muted-foreground">{style.description}</p>
                        </div>
                        <div className="space-y-2">
                          {style.resources.map((resource, idx) => (
                            <a
                              key={idx}
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-start gap-3 p-3 rounded-lg border hover-elevate active-elevate-2 group"
                              data-testid={`link-style-${key}-${idx}`}
                            >
                              <Badge variant={resource.type === "strategy" ? "default" : "secondary"} className="text-xs px-2 py-0.5 no-default-active-elevate">
                                {resource.type === "strategy" ? "전략" : "실습"}
                              </Badge>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">{resource.title}</span>
                                  <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{resource.description}</p>
                              </div>
                            </a>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Video className="h-4 w-4" />
                          <span>YouTube 검색: {style.youtubeSearch}</span>
                        </div>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Check className="h-5 w-5 text-green-600" />
                <span>테스트 결과가 저장되었습니다</span>
              </div>
              <p className="text-sm text-muted-foreground">
                이 창을 닫으셔도 됩니다
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">학습법 분석 테스트</CardTitle>
              <span className="text-sm text-muted-foreground">
                {currentQuestion + 1} / {questions.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-center mb-6">
              {question.question}
            </h3>
            <RadioGroup value={currentAnswer} onValueChange={setCurrentAnswer}>
              <div className="space-y-3">
                {question.options.map((option) => (
                  <div
                    key={option.value}
                    className="flex items-start space-x-3 p-4 rounded-lg border hover-elevate cursor-pointer"
                    onClick={() => setCurrentAnswer(option.value)}
                  >
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label
                      htmlFor={option.value}
                      className="flex-1 cursor-pointer font-normal"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              이전
            </Button>
            <Button
              onClick={handleNext}
              disabled={!currentAnswer || submitMutation.isPending}
              data-testid="button-next"
            >
              {currentQuestion === questions.length - 1 ? (
                submitMutation.isPending ? (
                  "제출 중..."
                ) : (
                  <>
                    완료
                    <Check className="h-4 w-4 ml-2" />
                  </>
                )
              ) : (
                <>
                  다음
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
