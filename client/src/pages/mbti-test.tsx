import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { mbtiQuestions, mbtiTypes } from "@shared/schema";

export default function MbtiTest() {
  const [, params] = useRoute("/mbti-test/:linkId");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  // Fetch student data to check if test is already completed
  const { data: students } = useQuery({
    queryKey: ['/api/students'],
  });

  useEffect(() => {
    if (students && params?.linkId) {
      const student = students.find((s: any) => s.mbtiTestLink === params.linkId);
      if (student?.mbti) {
        setResult(student.mbti);
        setIsComplete(true);
      }
    }
  }, [students, params?.linkId]);

  const submitMutation = useMutation({
    mutationFn: async (data: { studentId: string; answers: Record<number, string>; mbtiType: string; scores: Record<string, number> }) => {
      return await apiRequest("POST", "/api/mbti-test/submit", data);
    },
    onSuccess: () => {
      setIsComplete(true);
    },
  });

  const handleNext = () => {
    if (currentAnswer) {
      const newAnswers = { ...answers, [currentQuestion]: currentAnswer };
      setAnswers(newAnswers);

      if (currentQuestion === mbtiQuestions.length - 1) {
        // Calculate MBTI result
        const scores: Record<string, number> = {
          E: 0, I: 0,
          S: 0, N: 0,
          T: 0, F: 0,
          J: 0, P: 0,
        };

        Object.values(newAnswers).forEach((answer) => {
          scores[answer] = (scores[answer] || 0) + 1;
        });

        const mbtiType = 
          (scores.E >= scores.I ? 'E' : 'I') +
          (scores.S >= scores.N ? 'S' : 'N') +
          (scores.T >= scores.F ? 'T' : 'F') +
          (scores.J >= scores.P ? 'J' : 'P');

        setResult(mbtiType);

        if (params?.linkId) {
          submitMutation.mutate({
            studentId: params.linkId,
            answers: newAnswers,
            mbtiType,
            scores,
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

  const progress = ((currentQuestion + 1) / mbtiQuestions.length) * 100;
  const resultMbti = result ? mbtiTypes.find((m) => m.id === result) : null;

  if (isComplete && resultMbti) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="h-8 w-8 text-primary" data-testid="icon-complete" />
              </div>
            </div>
            <CardTitle className="text-3xl" data-testid="text-complete-title">테스트 완료!</CardTitle>
            <CardDescription data-testid="text-complete-description">
              MBTI 성격 유형 검사를 완료했어요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-6xl font-bold text-primary" data-testid="text-mbti-type">
                {resultMbti.id}
              </div>
              <div className="text-2xl font-semibold" data-testid="text-mbti-name">
                {resultMbti.name}
              </div>
              <p className="text-muted-foreground" data-testid="text-mbti-description">
                {resultMbti.description}
              </p>
            </div>

            <div className="grid gap-4">
              <div className="p-4 bg-primary/5 rounded-lg">
                <h3 className="font-semibold mb-2 text-primary">강점</h3>
                <p className="text-sm" data-testid="text-mbti-strengths">{resultMbti.strengths}</p>
              </div>
              <div className="p-4 bg-destructive/5 rounded-lg">
                <h3 className="font-semibold mb-2 text-destructive">약점</h3>
                <p className="text-sm" data-testid="text-mbti-weaknesses">{resultMbti.weaknesses}</p>
              </div>
            </div>

            {/* 궁합 정보 */}
            {'goodWith' in resultMbti && resultMbti.goodWith && (
              <div className="bg-muted p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">궁합 정보</h3>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-green-600">잘 맞는 유형</p>
                    <div className="flex gap-2 flex-wrap">
                      {resultMbti.goodWith.map((mbtiId) => (
                        <span key={mbtiId} className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs">
                          {mbtiId}
                        </span>
                      ))}
                    </div>
                  </div>
                  {'avoidWith' in resultMbti && resultMbti.avoidWith && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-orange-600">주의가 필요한 유형</p>
                      <div className="flex gap-2 flex-wrap">
                        {resultMbti.avoidWith.map((mbtiId) => (
                          <span key={mbtiId} className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs">
                            {mbtiId}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 팀 활동 가이드 */}
            {'teamGuidelines' in resultMbti && resultMbti.teamGuidelines && (
              <div className="bg-muted p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">팀에서 주의할 점</h3>
                <ul className="space-y-2">
                  {resultMbti.teamGuidelines.map((guideline, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-primary">•</span>
                      <span>{guideline}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 본인이 주의할 점 */}
            {'personalTips' in resultMbti && resultMbti.personalTips && (
              <div className="bg-muted p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">본인이 주의할 점</h3>
                <ul className="space-y-2">
                  {resultMbti.personalTips.map((tip, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-primary">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-center text-sm text-muted-foreground">
              결과는 자동으로 저장되었습니다. 이 창을 닫아도 됩니다.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = mbtiQuestions[currentQuestion];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle data-testid="text-test-title">MBTI 성격 유형 검사</CardTitle>
            <span className="text-sm text-muted-foreground" data-testid="text-question-progress">
              {currentQuestion + 1} / {mbtiQuestions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-bar" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold" data-testid={`text-question-${question.id}`}>
              {question.question}
            </h3>
            <RadioGroup value={currentAnswer} onValueChange={setCurrentAnswer}>
              <div className="space-y-3">
                {question.options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate cursor-pointer"
                    onClick={() => setCurrentAnswer(option.type)}
                    data-testid={`option-${question.id}-${index}`}
                  >
                    <RadioGroupItem value={option.type} id={`option-${index}`} />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer"
                    >
                      {option.text}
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
              {currentQuestion === mbtiQuestions.length - 1 ? (
                <>
                  완료
                  <Check className="h-4 w-4 ml-2" />
                </>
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
