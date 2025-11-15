import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Brain, Sparkles } from "lucide-react";

export default function MyPage() {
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
          마이페이지
        </h1>
        <p className="text-muted-foreground text-base">
          나만의 학습 가이드를 확인하세요
        </p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">학습 가이드</h2>
          <p className="text-muted-foreground">
            효과적인 학습 방법과 유형별 맞춤 가이드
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
      </div>
    </div>
  );
}
