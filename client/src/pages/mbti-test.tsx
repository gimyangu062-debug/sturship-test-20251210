import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Check, Home } from "lucide-react";
import { mbtiQuestions, mbtiTypes, mbtiScaleLabels } from "@shared/schema";

export default function MbtiTest() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentAnswer, setCurrentAnswer] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [axisScores, setAxisScores] = useState<Record<string, { left: number; right: number }>>({});

  const calculateMbtiResult = (allAnswers: Record<number, number>) => {
    const scores: Record<string, { left: number; right: number }> = {
      EI: { left: 0, right: 0 },
      SN: { left: 0, right: 0 },
      TF: { left: 0, right: 0 },
      JP: { left: 0, right: 0 },
    };

    mbtiQuestions.forEach((q) => {
      const answer = allAnswers[q.id];
      if (answer !== undefined) {
        if (answer === 1) {
          scores[q.axis].left += 2;
        } else if (answer === 2) {
          scores[q.axis].left += 1;
        } else if (answer === 3) {
          scores[q.axis].left += 0.5;
          scores[q.axis].right += 0.5;
        } else if (answer === 4) {
          scores[q.axis].right += 1;
        } else if (answer === 5) {
          scores[q.axis].right += 2;
        }
      }
    });

    setAxisScores(scores);

    const mbtiType = 
      (scores.EI.left >= scores.EI.right ? 'E' : 'I') +
      (scores.SN.left >= scores.SN.right ? 'S' : 'N') +
      (scores.TF.left >= scores.TF.right ? 'T' : 'F') +
      (scores.JP.left >= scores.JP.right ? 'J' : 'P');

    return mbtiType;
  };

  const handleNext = () => {
    if (currentAnswer !== null) {
      const newAnswers = { ...answers, [mbtiQuestions[currentQuestion].id]: currentAnswer };
      setAnswers(newAnswers);

      if (currentQuestion === mbtiQuestions.length - 1) {
        const mbtiType = calculateMbtiResult(newAnswers);
        setResult(mbtiType);
        setIsComplete(true);
      } else {
        setCurrentQuestion(currentQuestion + 1);
        const nextQId = mbtiQuestions[currentQuestion + 1].id;
        setCurrentAnswer(answers[nextQId] ?? null);
      }
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      const prevQId = mbtiQuestions[currentQuestion - 1].id;
      setCurrentAnswer(answers[prevQId] ?? null);
    }
  };

  const progress = ((currentQuestion + 1) / mbtiQuestions.length) * 100;
  const resultMbti = result ? mbtiTypes.find((m) => m.id === result) : null;

  const getAxisPercentage = (axis: string) => {
    const score = axisScores[axis];
    if (!score) return 50;
    const total = score.left + score.right;
    if (total === 0) return 50;
    return Math.round((score.left / total) * 100);
  };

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

            <div className="bg-muted p-4 rounded-lg space-y-3">
              <h3 className="font-semibold text-sm text-center mb-4">성향 분석</h3>
              {[
                { axis: "EI", left: "E (외향)", right: "I (내향)" },
                { axis: "SN", left: "S (감각)", right: "N (직관)" },
                { axis: "TF", left: "T (사고)", right: "F (감정)" },
                { axis: "JP", left: "J (판단)", right: "P (인식)" },
              ].map(({ axis, left, right }) => {
                const leftPct = getAxisPercentage(axis);
                return (
                  <div key={axis} className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span className={leftPct >= 50 ? "font-semibold text-primary" : ""}>{left}</span>
                      <span className={leftPct < 50 ? "font-semibold text-primary" : ""}>{right}</span>
                    </div>
                    <div className="h-3 bg-background rounded-full overflow-hidden flex">
                      <div 
                        className="h-full bg-primary transition-all" 
                        style={{ width: `${leftPct}%` }}
                      />
                      <div 
                        className="h-full bg-muted-foreground/30 transition-all" 
                        style={{ width: `${100 - leftPct}%` }}
                      />
                    </div>
                    <div className="text-center text-xs text-muted-foreground">
                      {leftPct >= 50 ? `${leftPct}%` : `${100 - leftPct}%`}
                    </div>
                  </div>
                );
              })}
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

            {'personalTips' in resultMbti && resultMbti.personalTips && (
              <div className="bg-muted p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">개인 성장 팁</h3>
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

            <div className="text-center space-y-4">
              <Link href="/">
                <Button variant="outline" className="gap-2">
                  <Home className="h-4 w-4" />
                  홈으로 돌아가기
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                다른 테스트도 해보세요!
              </p>
            </div>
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
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-center" data-testid={`text-question-${question.id}`}>
              {question.question}
            </h3>
            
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
                value={currentAnswer?.toString() ?? ""} 
                onValueChange={(val) => setCurrentAnswer(parseInt(val))}
                className="flex justify-center gap-2"
              >
                {mbtiScaleLabels.map((scale) => (
                  <div key={scale.value} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-12 h-12 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all hover-elevate ${
                        currentAnswer === scale.value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/30 hover:border-primary/50"
                      }`}
                      onClick={() => setCurrentAnswer(scale.value)}
                      data-testid={`scale-${question.id}-${scale.value}`}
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
              disabled={currentAnswer === null}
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
