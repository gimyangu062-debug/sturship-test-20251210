import { useState } from "react";
import { useRoute } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { animalTypes } from "@shared/schema";

const questions = [
  {
    id: 1,
    question: "쉬는 시간에 나는?",
    options: [
      { value: "lion", label: "친구들과 활동적인 놀이를 해요" },
      { value: "dolphin", label: "여러 친구들과 수다를 떨어요" },
      { value: "owl", label: "책을 읽거나 조용히 생각해요" },
      { value: "elephant", label: "편하게 쉬거나 친한 친구와 이야기해요" },
    ],
  },
  {
    id: 2,
    question: "숙제를 할 때 나는?",
    options: [
      { value: "lion", label: "빨리 끝내고 다른 일을 해요" },
      { value: "dolphin", label: "친구들과 함께 하면서 해요" },
      { value: "owl", label: "완벽하게 하려고 시간을 들여요" },
      { value: "elephant", label: "꾸준히 천천히 해나가요" },
    ],
  },
  {
    id: 3,
    question: "발표를 준비할 때 나는?",
    options: [
      { value: "lion", label: "자신 있게 나서서 발표해요" },
      { value: "dolphin", label: "친구들과 협력해서 준비해요" },
      { value: "owl", label: "철저히 준비하고 연습해요" },
      { value: "elephant", label: "조용히 준비하고 차분히 발표해요" },
    ],
  },
  {
    id: 4,
    question: "새로운 친구를 만났을 때 나는?",
    options: [
      { value: "lion", label: "먼저 다가가서 말을 걸어요" },
      { value: "dolphin", label: "환하게 웃으며 친해지려고 해요" },
      { value: "owl", label: "관찰하다가 천천히 친해져요" },
      { value: "elephant", label: "상대방이 편하게 다가올 때까지 기다려요" },
    ],
  },
  {
    id: 5,
    question: "좋아하는 일을 할 때 나는?",
    options: [
      { value: "lion", label: "목표를 정하고 열심히 해요" },
      { value: "dolphin", label: "친구들과 즐겁게 함께 해요" },
      { value: "owl", label: "더 잘하기 위해 연구하고 공부해요" },
      { value: "elephant", label: "꾸준히 내 방식대로 해요" },
    ],
  },
];

export default function AnimalTest2() {
  const [, params] = useRoute("/test2/:linkId");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const submitMutation = useMutation({
    mutationFn: async (data: { studentId: string; answers: Record<number, string>; animalType: string }) => {
      return await apiRequest("POST", "/api/test2/submit", data);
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
        // Calculate result
        const counts: Record<string, number> = {};
        Object.values(newAnswers).forEach((answer) => {
          counts[answer] = (counts[answer] || 0) + 1;
        });
        const animalType = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
        setResult(animalType);

        // Submit
        if (params?.linkId) {
          submitMutation.mutate({
            studentId: params.linkId,
            answers: newAnswers,
            animalType,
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
  const resultAnimal = result ? animalTypes.find((a) => a.id === result) : null;

  if (isComplete && resultAnimal) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center space-y-4">
            <div className="text-6xl mx-auto" data-testid="text-result-emoji">{resultAnimal.emoji}</div>
            <CardTitle className="text-3xl" data-testid="text-result-title">
              당신은 {resultAnimal.name} 유형이에요!
            </CardTitle>
            <CardDescription className="text-lg" data-testid="text-result-description">
              {resultAnimal.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-6 rounded-lg space-y-3">
              <h3 className="font-semibold text-lg">{resultAnimal.name}의 특징</h3>
              <div className="space-y-2 text-sm">
                {resultAnimal.id === "lion" && (
                  <>
                    <p>✨ 강한 리더십과 결단력을 가지고 있어요</p>
                    <p>✨ 목표를 정하면 적극적으로 실행해요</p>
                    <p>✨ 새로운 도전을 두려워하지 않아요</p>
                  </>
                )}
                {resultAnimal.id === "dolphin" && (
                  <>
                    <p>✨ 친구들과 함께하는 것을 좋아해요</p>
                    <p>✨ 밝고 긍정적인 에너지를 가지고 있어요</p>
                    <p>✨ 소통과 협력을 중요하게 생각해요</p>
                  </>
                )}
                {resultAnimal.id === "owl" && (
                  <>
                    <p>✨ 신중하고 분석적으로 생각해요</p>
                    <p>✨ 계획을 세우고 체계적으로 행동해요</p>
                    <p>✨ 완벽함을 추구하는 성향이 있어요</p>
                  </>
                )}
                {resultAnimal.id === "elephant" && (
                  <>
                    <p>✨ 차분하고 침착한 성격이에요</p>
                    <p>✨ 친구들을 배려하고 도와줘요</p>
                    <p>✨ 안정적이고 믿음직스러워요</p>
                  </>
                )}
              </div>
            </div>
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Check className="h-5 w-5 text-green-600" />
                <span>테스트 결과가 저장되었습니다</span>
              </div>
              <p className="text-sm text-muted-foreground">
                이 창을 닫으셔도 됩니다
              </p>
            </div>
          </CardContent>
        </Card>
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
              <CardTitle className="text-xl">동물 유형 테스트 2</CardTitle>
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
