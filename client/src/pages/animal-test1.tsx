import { useState } from "react";
import { useRoute } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Check, Heart, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { animalTypes } from "@shared/schema";

const questions = [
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

export default function AnimalTest1() {
  const [, params] = useRoute("/test1/:linkId");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<typeof animalTypes[number] | null>(null);

  const submitMutation = useMutation({
    mutationFn: async (data: { studentId: string; answers: Record<number, string>; animalType: string }) => {
      return await apiRequest("POST", "/api/test1/submit", data);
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

            {/* 궁합 정보 */}
            <div className="bg-muted p-6 rounded-lg space-y-4">
              <h3 className="font-semibold text-lg">궁합 정보</h3>
              
              {/* 좋은 궁합 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-green-600" />
                  <p className="text-sm font-medium text-green-600">좋은 궁합</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {resultAnimal.goodWith.map((animalId) => {
                    const animal = animalTypes.find((a) => a.id === animalId);
                    return animal ? (
                      <button
                        key={animal.id}
                        onClick={() => setSelectedAnimal(animal)}
                        className="flex items-center gap-2 bg-background px-3 py-2 rounded-md hover-elevate active-elevate-2 cursor-pointer"
                        data-testid={`button-compatible-${animal.id}`}
                      >
                        <span className="text-2xl">{animal.emoji}</span>
                        <span className="text-sm font-medium">{animal.name}</span>
                      </button>
                    ) : null;
                  })}
                </div>
              </div>

              {/* 피해야 할 궁합 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <p className="text-sm font-medium text-orange-600">주의가 필요한 궁합</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {resultAnimal.avoidWith.map((animalId) => {
                    const animal = animalTypes.find((a) => a.id === animalId);
                    return animal ? (
                      <button
                        key={animal.id}
                        onClick={() => setSelectedAnimal(animal)}
                        className="flex items-center gap-2 bg-background px-3 py-2 rounded-md hover-elevate active-elevate-2 cursor-pointer"
                        data-testid={`button-avoid-${animal.id}`}
                      >
                        <span className="text-2xl">{animal.emoji}</span>
                        <span className="text-sm font-medium">{animal.name}</span>
                      </button>
                    ) : null;
                  })}
                </div>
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

        {/* 동물 상세 다이얼로그 */}
        <Dialog open={!!selectedAnimal} onOpenChange={(open) => !open && setSelectedAnimal(null)}>
          <DialogContent>
            <DialogHeader>
              <div className="text-center space-y-2">
                <div className="text-5xl">{selectedAnimal?.emoji}</div>
                <DialogTitle className="text-2xl">{selectedAnimal?.name} 유형</DialogTitle>
                <DialogDescription className="text-base">
                  {selectedAnimal?.description}
                </DialogDescription>
              </div>
            </DialogHeader>
            {selectedAnimal && (
              <div className="space-y-4 mt-4">
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">주요 특징</h4>
                  <div className="space-y-1 text-sm">
                    {selectedAnimal.id === "lion" && (
                      <>
                        <p>✨ 강한 리더십과 결단력을 가지고 있어요</p>
                        <p>✨ 목표를 정하면 적극적으로 실행해요</p>
                        <p>✨ 새로운 도전을 두려워하지 않아요</p>
                      </>
                    )}
                    {selectedAnimal.id === "dolphin" && (
                      <>
                        <p>✨ 친구들과 함께하는 것을 좋아해요</p>
                        <p>✨ 밝고 긍정적인 에너지를 가지고 있어요</p>
                        <p>✨ 소통과 협력을 중요하게 생각해요</p>
                      </>
                    )}
                    {selectedAnimal.id === "owl" && (
                      <>
                        <p>✨ 신중하고 분석적으로 생각해요</p>
                        <p>✨ 계획을 세우고 체계적으로 행동해요</p>
                        <p>✨ 완벽함을 추구하는 성향이 있어요</p>
                      </>
                    )}
                    {selectedAnimal.id === "elephant" && (
                      <>
                        <p>✨ 차분하고 침착한 성격이에요</p>
                        <p>✨ 친구들을 배려하고 도와줘요</p>
                        <p>✨ 안정적이고 믿음직스러워요</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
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
              <CardTitle className="text-xl">동물 유형 테스트 1</CardTitle>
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
