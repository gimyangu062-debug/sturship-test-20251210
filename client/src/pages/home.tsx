import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, FileText, UsersRound, BarChart3, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { Student } from "@shared/schema";

export default function Home() {
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const completedTest1 = students.filter((s) => s.animalType1).length;
  const completedTest2 = students.filter((s) => s.animalType2).length;
  const completedLearning = students.filter((s) => s.learningStyle).length;

  const stats = [
    {
      title: "학생 관리",
      description: "학생 정보 등록 및 관리",
      icon: Users,
      value: students.length,
      label: "명 등록",
      href: "/students",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "동물 유형 테스트",
      description: "성격 유형 검사 및 결과",
      icon: FileText,
      value: `${completedTest1}/${students.length}`,
      label: "테스트1 완료",
      href: "/tests",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "모둠 관리",
      description: "모둠1, 모둠2 편성 관리",
      icon: UsersRound,
      value: "2",
      label: "개 모둠",
      href: "/groups",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "결과 대시보드",
      description: "통계 및 분석 결과",
      icon: BarChart3,
      value: `${completedLearning}/${students.length}`,
      label: "학습법 완료",
      href: "/dashboard",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">
          Classmate Match
        </h1>
        <p className="text-muted-foreground text-base">
          동물 유형 기반 학생 매칭 및 모둠 관리 시스템
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle className="text-base font-medium">
                  {stat.title}
                </CardTitle>
                <CardDescription className="text-sm">
                  {stat.description}
                </CardDescription>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-baseline gap-2">
                  <div className="text-3xl font-bold" data-testid={`text-stat-${stat.title}`}>
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
                <Link href={stat.href}>
                  <Button
                    variant="ghost"
                    className="w-full justify-between"
                    data-testid={`button-goto-${stat.title}`}
                  >
                    바로가기
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>시작하기</CardTitle>
          <CardDescription>
            Classmate Match를 처음 사용하시나요? 아래 단계를 따라해보세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                1
              </div>
              <div className="space-y-1">
                <div className="font-medium">학생 정보 등록</div>
                <div className="text-sm text-muted-foreground">
                  학생 관리 페이지에서 학생 이름과 학번을 등록하세요.
                </div>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                2
              </div>
              <div className="space-y-1">
                <div className="font-medium">테스트 링크 공유</div>
                <div className="text-sm text-muted-foreground">
                  각 학생의 QR 코드나 링크를 공유하여 테스트를 진행하세요.
                </div>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                3
              </div>
              <div className="space-y-1">
                <div className="font-medium">모둠 자동 편성</div>
                <div className="text-sm text-muted-foreground">
                  테스트 결과를 바탕으로 모둠을 자동으로 편성하세요.
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
