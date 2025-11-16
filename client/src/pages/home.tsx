import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClipboardList, Lightbulb, Brain, LogIn, LogOut, Sparkles, Database } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

type UserData = {
  loggedIn: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    picture: string | null;
  };
};

export default function Home() {
  const { toast } = useToast();

  const { data: userData } = useQuery<UserData>({
    queryKey: ["/api/user/me"],
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/user/logout", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      toast({
        title: "로그아웃 완료",
        description: "성공적으로 로그아웃되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "로그아웃 실패",
        description: "오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const generateSampleDataMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/generate-sample-data", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      toast({
        title: "샘플 데이터 생성 완료",
        description: "고등학교 1학년 학생의 플래너와 캘린더 데이터가 생성되었습니다.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "샘플 데이터 생성 실패",
        description: error.message || "로그인이 필요합니다.",
        variant: "destructive",
      });
    },
  });

  const generateSampleTestResultMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/sample-test-result", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-test-result"] });
      toast({
        title: "샘플 테스트 결과 생성 완료",
        description: "테스트 결과 페이지로 이동합니다.",
      });
      setTimeout(() => {
        window.location.href = "/test-result";
      }, 500);
    },
    onError: (error: any) => {
      toast({
        title: "샘플 테스트 결과 생성 실패",
        description: error.message || "로그인이 필요합니다.",
        variant: "destructive",
      });
    },
  });

  const tests = [
    {
      title: "동물 유형 테스트 1",
      description: "친구들과의 관계와 학습 태도를 파악하는 테스트",
      icon: ClipboardList,
      href: "/test1",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "동물 유형 테스트 2",
      description: "일상생활과 학습 방식을 파악하는 테스트",
      icon: ClipboardList,
      href: "/test2",
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "학습 스타일 테스트",
      description: "평소 학습 방법과 습관을 분석하는 테스트",
      icon: Lightbulb,
      href: "/learning-test",
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      title: "MBTI 테스트",
      description: "성격 유형을 파악하는 MBTI 테스트",
      icon: Brain,
      href: "/mbti-test",
      color: "text-violet-600",
      bgColor: "bg-violet-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-title">
            학습 리소스 센터
          </h1>
          <p className="text-muted-foreground text-base">
            성격 유형 테스트와 효과적인 학습 전략을 확인하세요
          </p>
        </div>

        <div className="flex items-center gap-3">
          {userData?.loggedIn ? (
            <>
              <div className="flex items-center gap-2" data-testid="user-info">
                {userData.user?.picture && (
                  <img 
                    src={userData.user.picture} 
                    alt={userData.user.name}
                    className="w-8 h-8 rounded-full"
                  />
                )}
                <span className="text-sm font-medium">{userData.user?.name}</span>
              </div>
              <Button
                variant="outline"
                size="default"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                {logoutMutation.isPending ? "로그아웃 중..." : "로그아웃"}
              </Button>
            </>
          ) : (
            <Button
              variant="default"
              size="default"
              onClick={() => window.location.href = '/auth/user-login/google'}
              data-testid="button-login"
            >
              <LogIn className="h-4 w-4 mr-2" />
              Google 로그인
            </Button>
          )}
        </div>
      </div>

      <Link href="/integrated-test">
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-primary hover-elevate" data-testid="card-integrated-test">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">통합 성향 테스트</CardTitle>
                    <CardDescription className="text-base mt-1">
                      4가지 테스트를 한 번에! 나만의 학습 전략을 찾아보세요
                    </CardDescription>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">동물 유형 1</span>
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">동물 유형 2</span>
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">학습 스타일</span>
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">MBTI</span>
                </div>
              </div>
              <Button variant="default" size="lg" className="ml-4" data-testid="button-start-integrated-test">
                시작하기 →
              </Button>
            </div>
          </CardHeader>
        </Card>
      </Link>

      {userData?.loggedIn && (
        <Card className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-green-500/10">
                    <Database className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <CardTitle>샘플 데이터 생성</CardTitle>
                    <CardDescription className="mt-1">
                      고등학교 1학년 학생의 플래너와 캘린더 데이터를 자동으로 생성합니다
                    </CardDescription>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => generateSampleTestResultMutation.mutate()}
                  disabled={generateSampleTestResultMutation.isPending}
                  data-testid="button-generate-sample-test-result"
                >
                  {generateSampleTestResultMutation.isPending ? "생성 중..." : "테스트 결과 보기"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => generateSampleDataMutation.mutate()}
                  disabled={generateSampleDataMutation.isPending}
                  data-testid="button-generate-sample-data"
                >
                  {generateSampleDataMutation.isPending ? "생성 중..." : "플래너 데이터 생성"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              <strong>테스트 결과:</strong> 샘플 테스트 결과를 생성하고 결과 페이지로 이동합니다
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              <strong>플래너 데이터:</strong> 과목 8개 · 시간표 25개 · 할 일 10개 · 학습 기록 5개 · 캘린더 일정 10개
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">개별 테스트</h2>
          <p className="text-muted-foreground">
            원하는 테스트만 따로 진행할 수도 있습니다
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tests.map((test) => (
            <a key={test.title} href={test.href}>
              <Card className="hover-elevate h-full">
                <CardHeader className="space-y-4">
                  <div className={`p-4 rounded-lg ${test.bgColor} w-fit`}>
                    <test.icon className={`h-8 w-8 ${test.color}`} />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-lg">
                      {test.title}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {test.description}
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
