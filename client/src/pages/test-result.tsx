import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, Brain, Heart, BookOpen, Sparkles, RotateCcw } from "lucide-react";
import type { UserTestResult } from "@shared/schema";

const ANIMAL_DESCRIPTIONS: Record<string, { name: string; description: string; traits: string[] }> = {
  lion: {
    name: "사자형",
    description: "리더십이 강하고 목표 지향적인 성향입니다. 빠른 결정과 추진력이 강점입니다.",
    traits: ["리더십", "추진력", "목표 지향적", "결단력"],
  },
  dolphin: {
    name: "돌고래형",
    description: "사교적이고 협력을 중시하는 성향입니다. 타인과의 조화와 의사소통이 강점입니다.",
    traits: ["사교성", "협력", "의사소통", "친화력"],
  },
  owl: {
    name: "올빼미형",
    description: "분석적이고 체계적인 성향입니다. 논리적 사고와 계획성이 강점입니다.",
    traits: ["분석력", "체계성", "논리적 사고", "계획성"],
  },
  elephant: {
    name: "코끼리형",
    description: "차분하고 안정적인 성향입니다. 꾸준함과 신중함이 강점입니다.",
    traits: ["안정성", "꾸준함", "신중함", "인내심"],
  },
};

const MBTI_RECOMMENDATIONS: Record<string, { title: string; tips: string[] }> = {
  E: {
    title: "외향형 (E)",
    tips: [
      "그룹 스터디를 활용하여 학습 효과를 높이세요",
      "토론과 발표를 통해 학습 내용을 정리하세요",
      "학습 내용을 다른 사람에게 설명하며 복습하세요",
    ],
  },
  I: {
    title: "내향형 (I)",
    tips: [
      "조용한 환경에서 집중 학습 시간을 확보하세요",
      "혼자만의 학습 공간을 만드세요",
      "충분한 사색 시간을 가지고 깊이 있게 학습하세요",
    ],
  },
  S: {
    title: "감각형 (S)",
    tips: [
      "구체적인 예시와 실습을 통해 학습하세요",
      "단계별로 체계적인 학습 계획을 세우세요",
      "실제 적용 가능한 지식에 집중하세요",
    ],
  },
  N: {
    title: "직관형 (N)",
    tips: [
      "전체적인 맥락과 큰 그림을 먼저 파악하세요",
      "창의적인 방법으로 학습 내용을 재구성하세요",
      "다양한 분야를 연결하여 통합적으로 이해하세요",
    ],
  },
  T: {
    title: "사고형 (T)",
    tips: [
      "논리적 체계와 원리를 이해하는데 집중하세요",
      "분석과 추론 능력을 활용하세요",
      "객관적 기준으로 학습 성과를 평가하세요",
    ],
  },
  F: {
    title: "감정형 (F)",
    tips: [
      "학습 내용에 개인적 의미를 부여하세요",
      "긍정적 동기부여를 통해 학습하세요",
      "협력적 학습 환경을 만드세요",
    ],
  },
  J: {
    title: "판단형 (J)",
    tips: [
      "명확한 학습 계획과 일정을 세우세요",
      "정리정돈된 학습 환경을 유지하세요",
      "마감 기한을 설정하고 준수하세요",
    ],
  },
  P: {
    title: "인식형 (P)",
    tips: [
      "유연한 학습 방식을 활용하세요",
      "다양한 방법을 시도하며 학습하세요",
      "흥미에 따라 자유롭게 탐구하세요",
    ],
  },
};

const LEARNING_STYLES: Record<string, { name: string; description: string; methods: string[] }> = {
  visual: {
    name: "시각적 학습",
    description: "그림, 도표, 차트 등 시각 자료를 통해 가장 잘 학습합니다.",
    methods: [
      "마인드맵과 다이어그램을 활용하세요",
      "색깔 구분과 하이라이트를 사용하세요",
      "시각적 자료와 영상을 활용하세요",
      "노트에 그림과 도식을 그려가며 정리하세요",
    ],
  },
  auditory: {
    name: "청각적 학습",
    description: "듣고 말하는 것을 통해 가장 잘 학습합니다.",
    methods: [
      "강의를 듣거나 오디오 자료를 활용하세요",
      "소리 내어 읽으며 학습하세요",
      "토론과 발표를 통해 학습하세요",
      "학습 내용을 녹음하여 반복 청취하세요",
    ],
  },
  kinesthetic: {
    name: "체험적 학습",
    description: "직접 경험하고 행동하며 가장 잘 학습합니다.",
    methods: [
      "실험과 실습을 통해 학습하세요",
      "움직이며 학습 내용을 암기하세요",
      "실제로 만들고 조작하며 학습하세요",
      "자주 휴식을 취하며 활동적으로 학습하세요",
    ],
  },
  reading: {
    name: "읽기/쓰기 학습",
    description: "글을 읽고 쓰는 것을 통해 가장 잘 학습합니다.",
    methods: [
      "책과 교재를 정독하세요",
      "요약 노트를 작성하세요",
      "글로 정리하며 학습하세요",
      "참고 자료를 많이 읽으세요",
    ],
  },
};

export default function TestResult() {
  const [, navigate] = useLocation();

  const { data: result, isLoading } = useQuery<UserTestResult>({
    queryKey: ["/api/user-test-result"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">결과를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-yellow-500" />
              테스트 결과 없음
            </CardTitle>
            <CardDescription>아직 통합 테스트를 완료하지 않았습니다</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/integrated-test")} data-testid="button-take-test">
              테스트 시작하기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const animalInfo = result.animalType1 ? ANIMAL_DESCRIPTIONS[result.animalType1] : null;
  const mbtiChars = result.mbtiType?.split("") || [];
  const learningStyle = result.learningStyle ? LEARNING_STYLES[result.learningStyle] : null;

  const maxScore = 15;
  const visualPercent = ((result.visualScore || 0) / maxScore) * 100;
  const auditoryPercent = ((result.auditoryScore || 0) / maxScore) * 100;
  const kinestheticPercent = ((result.kinestheticScore || 0) / maxScore) * 100;
  const readingPercent = ((result.readingScore || 0) / maxScore) * 100;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">나의 통합 성향 분석 결과</h1>
        <p className="text-muted-foreground">
          완료일: {new Date(result.completedAt).toLocaleDateString('ko-KR')}
        </p>
      </div>

      <div className="flex justify-end">
        <Button variant="outline" onClick={() => navigate("/integrated-test")} data-testid="button-retake-test">
          <RotateCcw className="h-4 w-4 mr-2" />
          테스트 다시하기
        </Button>
      </div>

      <div className="grid gap-6">
        {animalInfo && (
          <Card data-testid="card-animal-type">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-6 w-6 text-red-500" />
                동물 유형: {animalInfo.name}
              </CardTitle>
              <CardDescription>{animalInfo.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">주요 특성</p>
                <div className="flex flex-wrap gap-2">
                  {animalInfo.traits.map((trait, idx) => (
                    <Badge key={idx} variant="secondary" data-testid={`badge-trait-${idx}`}>
                      {trait}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {result.mbtiType && (
          <Card data-testid="card-mbti">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-6 w-6 text-purple-500" />
                MBTI 성격 유형: {result.mbtiType}
              </CardTitle>
              <CardDescription>학습 성향에 맞는 추천 방법</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {mbtiChars.map((char, idx) => {
                const recommendation = MBTI_RECOMMENDATIONS[char];
                if (!recommendation) return null;
                return (
                  <div key={idx} className="space-y-2">
                    <h4 className="font-semibold">{recommendation.title}</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      {recommendation.tips.map((tip, tipIdx) => (
                        <li key={tipIdx}>{tip}</li>
                      ))}
                    </ul>
                    {idx < mbtiChars.length - 1 && <Separator className="mt-4" />}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {learningStyle && (
          <Card data-testid="card-learning-style">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-blue-500" />
                주요 학습 스타일: {learningStyle.name}
              </CardTitle>
              <CardDescription>{learningStyle.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold">추천 학습 방법</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {learningStyle.methods.map((method, idx) => (
                    <li key={idx}>{method}</li>
                  ))}
                </ul>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">학습 스타일 점수 분포</h4>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>시각적 (Visual)</span>
                      <span className="text-muted-foreground">{result.visualScore || 0}/{maxScore}</span>
                    </div>
                    <Progress value={visualPercent} className="h-2" data-testid="progress-visual" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>청각적 (Auditory)</span>
                      <span className="text-muted-foreground">{result.auditoryScore || 0}/{maxScore}</span>
                    </div>
                    <Progress value={auditoryPercent} className="h-2" data-testid="progress-auditory" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>체험적 (Kinesthetic)</span>
                      <span className="text-muted-foreground">{result.kinestheticScore || 0}/{maxScore}</span>
                    </div>
                    <Progress value={kinestheticPercent} className="h-2" data-testid="progress-kinesthetic" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>읽기/쓰기 (Reading/Writing)</span>
                      <span className="text-muted-foreground">{result.readingScore || 0}/{maxScore}</span>
                    </div>
                    <Progress value={readingPercent} className="h-2" data-testid="progress-reading" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
