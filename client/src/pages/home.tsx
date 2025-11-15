import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClipboardList, Lightbulb, Brain, LogIn, LogOut } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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

      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">성격 & 학습 스타일 테스트</h2>
          <p className="text-muted-foreground">
            나의 성격 유형과 학습 스타일을 파악해보세요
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
