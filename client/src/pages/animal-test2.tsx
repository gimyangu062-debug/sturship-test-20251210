import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Check, Heart, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { animalTypes2 } from "@shared/schema";

const lines = [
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

type Scores = Record<number, Record<number, number>>; // lineId -> featureIndex -> score

export default function AnimalTest2() {
  const [, params] = useRoute("/test2/:linkId");
  const [currentLine, setCurrentLine] = useState(0);
  const [scores, setScores] = useState<Scores>({});
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<typeof animalTypes2[number] | null>(null);

  const submitMutation = useMutation({
    mutationFn: async (data: { studentId: string; answers: Scores; animalType: string }) => {
      return await apiRequest("POST", "/api/test2/submit", data);
    },
    onSuccess: () => {
      setIsComplete(true);
    },
    onError: (error: any) => {
      // If test already completed, still show the result page
      // Error format: "400: {"error":"Test already completed"}"
      if (error?.message?.includes("already completed")) {
        setIsComplete(true);
      }
    },
  });

  // 현재 라인이 변경될 때마다 기본값 1점을 자동으로 설정
  useEffect(() => {
    const lineId = currentLine + 1;
    const currentLineScores = scores[lineId] || {};
    const line = lines[currentLine];
    
    // 현재 라인의 각 특성에 대해 점수가 없으면 기본값 1로 설정
    const needsInitialization = line.features.some((_, idx) => currentLineScores[idx] === undefined);
    
    if (needsInitialization) {
      const initialScores: Record<number, number> = {};
      line.features.forEach((_, idx) => {
        if (currentLineScores[idx] === undefined) {
          initialScores[idx] = 1;
        }
      });
      
      if (Object.keys(initialScores).length > 0) {
        setScores(prev => ({
          ...prev,
          [lineId]: {
            ...currentLineScores,
            ...initialScores
          }
        }));
      }
    }
  }, [currentLine]);

  const handleScoreChange = (featureIndex: number, value: number) => {
    setScores(prev => ({
      ...prev,
      [currentLine + 1]: {
        ...(prev[currentLine + 1] || {}),
        [featureIndex]: value
      }
    }));
  };

  const isCurrentLineComplete = () => {
    const lineScores = scores[currentLine + 1] || {};
    return lines[currentLine].features.every((_, idx) => lineScores[idx] >= 1);
  };

  const handleNext = () => {
    if (currentLine === lines.length - 1) {
      // Calculate result
      const lineTotals = lines.map(line => {
        const lineScores = scores[line.id] || {};
        return {
          lineId: line.id,
          animalId: line.animalId,
          total: line.features.reduce((sum, _, idx) => sum + (lineScores[idx] || 0), 0)
        };
      });

      const highestScore = lineTotals.sort((a, b) => b.total - a.total)[0];
      setResult(highestScore.animalId);

      // Submit
      if (params?.linkId) {
        submitMutation.mutate({
          studentId: params.linkId,
          answers: scores,
          animalType: highestScore.animalId,
        });
      }
    } else {
      setCurrentLine(currentLine + 1);
    }
  };

  const handlePrevious = () => {
    if (currentLine > 0) {
      setCurrentLine(currentLine - 1);
    }
  };

  const progress = ((currentLine + 1) / lines.length) * 100;
  const resultAnimal = result ? animalTypes2.find((a) => a.id === result) : null;

  if (isComplete && resultAnimal) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center space-y-4">
            <div className="text-6xl mx-auto" data-testid="text-result-emoji">{resultAnimal.emoji}</div>
            <CardTitle className="text-3xl" data-testid="text-result-title">
              당신은 {resultAnimal.name} 유형이에요!
            </CardTitle>
            <CardDescription className="text-lg font-medium">
              {resultAnimal.type} - {resultAnimal.profession}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted p-6 rounded-lg space-y-3">
              <h3 className="font-semibold text-lg">{resultAnimal.name}의 특징</h3>
              <p className="text-sm">{resultAnimal.description}</p>
              <div className="space-y-2 text-sm">
                <p><strong>특성:</strong></p>
                <div className="flex flex-wrap gap-2">
                  {resultAnimal.features.map((feature, idx) => (
                    <span key={idx} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm"><strong>관련 직업:</strong> {resultAnimal.jobs}</p>
              <p className="text-sm text-muted-foreground"><strong>주의할 점:</strong> {resultAnimal.warning}</p>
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
                    const animal = animalTypes2.find((a) => a.id === animalId);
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
                    const animal = animalTypes2.find((a) => a.id === animalId);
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

            {/* 팀 활동 가이드 */}
            {'teamGuidelines' in resultAnimal && resultAnimal.teamGuidelines && (
              <div className="bg-muted p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">팀에서 주의할 점</h3>
                <ul className="space-y-2">
                  {resultAnimal.teamGuidelines.map((guideline, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-primary">•</span>
                      <span>{guideline}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 본인이 주의할 점 */}
            {'personalTips' in resultAnimal && resultAnimal.personalTips && (
              <div className="bg-muted p-6 rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">본인이 주의할 점</h3>
                <ul className="space-y-2">
                  {resultAnimal.personalTips.map((tip, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-primary">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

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
                  {selectedAnimal?.type} - {selectedAnimal?.profession}
                </DialogDescription>
              </div>
            </DialogHeader>
            {selectedAnimal && (
              <div className="space-y-4 mt-4">
                <div className="bg-muted p-4 rounded-lg space-y-3">
                  <h4 className="font-semibold">특성</h4>
                  <p className="text-sm">{selectedAnimal.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAnimal.features.map((feature, idx) => (
                      <span key={idx} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p className="text-sm"><strong>관련 직업:</strong> {selectedAnimal.jobs}</p>
                  <p className="text-sm text-muted-foreground"><strong>주의할 점:</strong> {selectedAnimal.warning}</p>
                </div>
                
                {/* 팀 활동 가이드 */}
                {'teamGuidelines' in selectedAnimal && selectedAnimal.teamGuidelines && (
                  <div className="bg-muted p-4 rounded-lg space-y-3">
                    <h4 className="font-semibold">팀에서 주의할 점</h4>
                    <ul className="space-y-2">
                      {selectedAnimal.teamGuidelines.map((guideline, idx) => (
                        <li key={idx} className="text-sm flex gap-2">
                          <span className="text-primary">•</span>
                          <span>{guideline}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 본인이 주의할 점 */}
                {'personalTips' in selectedAnimal && selectedAnimal.personalTips && (
                  <div className="bg-muted p-4 rounded-lg space-y-3">
                    <h4 className="font-semibold">본인이 주의할 점</h4>
                    <ul className="space-y-2">
                      {selectedAnimal.personalTips.map((tip, idx) => (
                        <li key={idx} className="text-sm flex gap-2">
                          <span className="text-primary">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  const line = lines[currentLine];
  const currentLineScores = scores[line.id] || {};

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-3xl w-full">
        <CardHeader>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">동물 유형 테스트 2</CardTitle>
              <span className="text-sm text-muted-foreground">
                {currentLine + 1} / {lines.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-medium mb-2">
              {line.id}번 라인
            </h3>
            <p className="text-sm text-muted-foreground">
              각 특성이 나와 얼마나 관련있는지 1~5점으로 평가하세요
            </p>
          </div>

          <div className="space-y-6">
            {line.features.map((feature, idx) => {
              const score = currentLineScores[idx] || 1;
              return (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center gap-4">
                    <Label className="text-base flex-1">{feature}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={score}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 1;
                          if (value >= 1 && value <= 5) {
                            handleScoreChange(idx, value);
                          }
                        }}
                        className="w-16 text-center"
                        data-testid={`input-feature-${idx}`}
                        aria-label={feature}
                      />
                      <span className="text-sm text-muted-foreground">점</span>
                    </div>
                  </div>
                  <div className="relative">
                    <Slider
                      value={[score]}
                      onValueChange={(value) => handleScoreChange(idx, value[0])}
                      min={1}
                      max={5}
                      step={1}
                      className="w-full"
                      data-testid={`slider-feature-${idx}`}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => handleScoreChange(idx, 1)}
                      className="hover-elevate active-elevate-2 px-2 py-1 rounded"
                      data-testid={`button-score-1-${idx}`}
                    >
                      1점
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScoreChange(idx, 2)}
                      className="hover-elevate active-elevate-2 px-2 py-1 rounded"
                      data-testid={`button-score-2-${idx}`}
                    >
                      2점
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScoreChange(idx, 3)}
                      className="hover-elevate active-elevate-2 px-2 py-1 rounded"
                      data-testid={`button-score-3-${idx}`}
                    >
                      3점
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScoreChange(idx, 4)}
                      className="hover-elevate active-elevate-2 px-2 py-1 rounded"
                      data-testid={`button-score-4-${idx}`}
                    >
                      4점
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScoreChange(idx, 5)}
                      className="hover-elevate active-elevate-2 px-2 py-1 rounded"
                      data-testid={`button-score-5-${idx}`}
                    >
                      5점
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentLine === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              이전
            </Button>
            <Button
              onClick={handleNext}
              disabled={!isCurrentLineComplete() || submitMutation.isPending}
              data-testid="button-next"
            >
              {currentLine === lines.length - 1 ? (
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
