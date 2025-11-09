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
import { learningStyles } from "@shared/schema";

const questions = [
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
  {
    id: 2,
    question: "수업 시간에 가장 집중이 잘 될 때는?",
    options: [
      { value: "visual", label: "선생님이 칠판에 그림이나 표를 그릴 때", type: "visual" },
      { value: "auditory", label: "선생님의 설명을 들을 때", type: "auditory" },
      { value: "kinesthetic", label: "직접 실험이나 활동을 할 때", type: "kinesthetic" },
      { value: "reading", label: "교과서나 프린트를 읽을 때", type: "reading" },
    ],
  },
  {
    id: 3,
    question: "중요한 내용을 기억하기 위해 나는?",
    options: [
      { value: "visual", label: "형광펜으로 표시하거나 그림을 그려요", type: "visual" },
      { value: "auditory", label: "소리 내어 읽거나 녹음해서 들어요", type: "auditory" },
      { value: "kinesthetic", label: "직접 써보거나 몸으로 표현해요", type: "kinesthetic" },
      { value: "reading", label: "여러 번 읽고 요약해요", type: "reading" },
    ],
  },
  {
    id: 4,
    question: "시험 공부를 할 때 나는?",
    options: [
      { value: "visual", label: "마인드맵이나 도표를 만들어요", type: "visual" },
      { value: "auditory", label: "친구들과 서로 설명해줘요", type: "auditory" },
      { value: "kinesthetic", label: "문제를 직접 풀면서 공부해요", type: "kinesthetic" },
      { value: "reading", label: "노트를 정리하고 반복해서 읽어요", type: "reading" },
    ],
  },
  {
    id: 5,
    question: "가장 재미있는 수업 방식은?",
    options: [
      { value: "visual", label: "영상이나 사진 자료를 보는 수업", type: "visual" },
      { value: "auditory", label: "토론하거나 발표하는 수업", type: "auditory" },
      { value: "kinesthetic", label: "실험이나 만들기 활동 수업", type: "kinesthetic" },
      { value: "reading", label: "책이나 자료를 읽고 분석하는 수업", type: "reading" },
    ],
  },
  {
    id: 6,
    question: "복습을 할 때 나는?",
    options: [
      { value: "visual", label: "그림이나 표를 다시 그려봐요", type: "visual" },
      { value: "auditory", label: "누군가에게 설명하듯이 말해봐요", type: "auditory" },
      { value: "kinesthetic", label: "문제를 다시 풀어봐요", type: "kinesthetic" },
      { value: "reading", label: "노트를 다시 읽어봐요", type: "reading" },
    ],
  },
];

export default function LearningTest() {
  const [, params] = useRoute("/learning-test/:linkId");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});

  const submitMutation = useMutation({
    mutationFn: async (data: { 
      studentId: string; 
      answers: Record<number, string>; 
      learningStyle: string;
      scores: Record<string, number>;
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
        // Calculate scores
        const newScores: Record<string, number> = {
          visual: 0,
          auditory: 0,
          kinesthetic: 0,
          reading: 0,
        };
        
        Object.values(newAnswers).forEach((answer) => {
          newScores[answer] = (newScores[answer] || 0) + 1;
        });
        
        setScores(newScores);
        
        // Find dominant learning style
        const learningStyle = Object.entries(newScores)
          .sort((a, b) => b[1] - a[1])[0][0];
        setResult(learningStyle);

        // Submit
        if (params?.linkId) {
          submitMutation.mutate({
            studentId: params.linkId,
            answers: newAnswers,
            learningStyle,
            scores: newScores,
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

  if (isComplete && resultStyle) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center space-y-4">
            <div className="text-6xl mx-auto" data-testid="text-result-emoji">{resultStyle.emoji}</div>
            <CardTitle className="text-3xl" data-testid="text-result-title">
              당신은 {resultStyle.name}이에요!
            </CardTitle>
            <CardDescription className="text-lg" data-testid="text-result-description">
              {resultStyle.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">학습 유형별 점수</h3>
              <div className="space-y-3">
                {Object.entries(scores).map(([type, score]) => {
                  const style = learningStyles.find((s) => s.id === type);
                  const percentage = (score / questions.length) * 100;
                  return (
                    <div key={type} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>
                          {style?.emoji} {style?.name}
                        </span>
                        <span className="font-medium">{score}점</span>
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

            <div className="bg-muted p-6 rounded-lg space-y-3">
              <h3 className="font-semibold text-lg">{resultStyle.name} 학습 전략</h3>
              <div className="space-y-2 text-sm">
                {resultStyle.id === "visual" && (
                  <>
                    <p>📌 그림, 도표, 마인드맵을 활용하세요</p>
                    <p>📌 색깔 펜으로 중요한 부분을 표시하세요</p>
                    <p>📌 교육 영상이나 이미지 자료를 활용하세요</p>
                    <p>📌 노트 정리를 시각적으로 예쁘게 하세요</p>
                  </>
                )}
                {resultStyle.id === "auditory" && (
                  <>
                    <p>📌 소리 내어 읽으면서 공부하세요</p>
                    <p>📌 친구들과 토론하고 설명해주세요</p>
                    <p>📌 강의를 듣거나 녹음해서 복습하세요</p>
                    <p>📌 중요한 내용을 노래나 리듬으로 만들어보세요</p>
                  </>
                )}
                {resultStyle.id === "kinesthetic" && (
                  <>
                    <p>📌 직접 문제를 풀면서 공부하세요</p>
                    <p>📌 실험이나 체험 활동에 적극 참여하세요</p>
                    <p>📌 걸으면서 공부하거나 손으로 쓰면서 외우세요</p>
                    <p>📌 모형을 만들거나 역할극을 해보세요</p>
                  </>
                )}
                {resultStyle.id === "reading" && (
                  <>
                    <p>📌 책과 자료를 많이 읽으세요</p>
                    <p>📌 노트 필기를 꼼꼼히 하세요</p>
                    <p>📌 요약하고 정리하는 습관을 기르세요</p>
                    <p>📌 참고 자료를 찾아 읽으며 깊이 있게 공부하세요</p>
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
