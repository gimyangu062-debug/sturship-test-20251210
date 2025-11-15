import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Brain, Sparkles } from "lucide-react";

export default function Home() {
  const resources = [
    {
      title: "학습 전략 훈련",
      description: "효과적인 학습 전략을 배우고 적용해보세요",
      icon: BookOpen,
      href: "/learning-strategies",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "MBTI 학습법",
      description: "MBTI 유형별 맞춤 학습 방법을 확인하세요",
      icon: Brain,
      href: "/mbti-recommendations",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "동물 유형 가이드",
      description: "동물 유형별 성격 특징과 팀워크 방법을 알아보세요",
      icon: Sparkles,
      href: "/animal-type-guide",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">
          학습 리소스 센터
        </h1>
        <p className="text-muted-foreground text-base">
          효과적인 학습 전략과 유형별 맞춤 가이드를 확인하세요
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((resource) => (
          <a key={resource.title} href={resource.href}>
            <Card className="hover-elevate h-full">
              <CardHeader className="space-y-4">
                <div className={`p-4 rounded-lg ${resource.bgColor} w-fit`}>
                  <resource.icon className={`h-8 w-8 ${resource.color}`} />
                </div>
                <div className="space-y-2">
                  <CardTitle className="text-xl">
                    {resource.title}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {resource.description}
                  </CardDescription>
                </div>
              </CardHeader>
            </Card>
          </a>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>학습 리소스 활용하기</CardTitle>
          <CardDescription>
            제공되는 리소스를 통해 더 나은 학습 경험을 만들어보세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                1
              </div>
              <div className="space-y-1">
                <div className="font-medium">학습 전략 훈련</div>
                <div className="text-sm text-muted-foreground">
                  검증된 학습 전략들을 배우고 실제로 적용해보세요.
                </div>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                2
              </div>
              <div className="space-y-1">
                <div className="font-medium">MBTI 맞춤 학습법</div>
                <div className="text-sm text-muted-foreground">
                  자신의 MBTI 유형에 맞는 학습 방법을 찾아보세요.
                </div>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                3
              </div>
              <div className="space-y-1">
                <div className="font-medium">동물 유형 이해하기</div>
                <div className="text-sm text-muted-foreground">
                  동물 유형별 성격 특징과 효과적인 협업 방법을 알아보세요.
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
