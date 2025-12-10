import { Switch, Route, useLocation, Link } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider, useQuery, useMutation } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LogIn, LogOut, Menu, Home as HomeIcon, Calendar as CalendarIcon, ClipboardList, Settings as SettingsIcon, User as UserIcon, HelpCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import CalendarPage from "@/pages/calendar";
import Planner from "@/pages/planner";
import SubjectDetail from "@/pages/subject-detail";
import MyPage from "@/pages/my-page";
import AnimalTest1 from "@/pages/animal-test1";
import AnimalTest2 from "@/pages/animal-test2";
import LearningTest from "@/pages/learning-test";
import MbtiTest from "@/pages/mbti-test";
import LearningStrategies from "@/pages/learning-strategies";
import LearningStyleGuide from "@/pages/learning-style-guide";
import MbtiRecommendations from "@/pages/mbti-recommendations";
import AnimalTypeGuide from "@/pages/animal-type-guide";
import IntegratedTest from "@/pages/integrated-test";
import TestResult from "@/pages/test-result";
import Guide from "@/pages/guide";
import Settings from "@/pages/settings";

type UserData = {
  loggedIn: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    picture: string | null;
  };
};

const mobileMenuItems = [
  { title: "홈", url: "/", icon: HomeIcon },
  { title: "캘린더", url: "/calendar", icon: CalendarIcon },
  { title: "플래너", url: "/planner", icon: ClipboardList },
  { title: "설정", url: "/settings", icon: SettingsIcon },
  { title: "마이페이지", url: "/my-page", icon: UserIcon },
  { title: "사용 가이드", url: "/guide", icon: HelpCircle },
];

function MobileMenuSheet() {
  const [location] = useLocation();
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="fixed bottom-6 right-6 z-50 rounded-full h-14 w-14 shadow-lg"
          data-testid="button-mobile-menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle>메뉴</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-2 mt-6">
          {mobileMenuItems.map((item) => (
            <Button
              key={item.title}
              variant={location === item.url ? "secondary" : "ghost"}
              className="w-full justify-start gap-3"
              data-testid={`mobile-menu-${item.title.toLowerCase()}`}
              asChild
            >
              <Link href={item.url}>
                <item.icon className="h-5 w-5" />
                {item.title}
              </Link>
            </Button>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/calendar" component={CalendarPage} />
      <Route path="/planner" component={Planner} />
      <Route path="/planner/subject/:id" component={SubjectDetail} />
      <Route path="/settings" component={Settings} />
      <Route path="/my-page" component={MyPage} />
      <Route path="/test1" component={AnimalTest1} />
      <Route path="/test2" component={AnimalTest2} />
      <Route path="/learning-test" component={LearningTest} />
      <Route path="/mbti-test" component={MbtiTest} />
      <Route path="/integrated-test" component={IntegratedTest} />
      <Route path="/test-result" component={TestResult} />
      <Route path="/learning-strategies" component={LearningStrategies} />
      <Route path="/learning-style-guide" component={LearningStyleGuide} />
      <Route path="/mbti-recommendations" component={MbtiRecommendations} />
      <Route path="/animal-type-guide" component={AnimalTypeGuide} />
      <Route path="/guide" component={Guide} />
      <Route path="/test-home" component={HomePage} />
      <Route path="/test-calendar" component={CalendarPage} />
      <Route path="/test-planner" component={Planner} />
      <Route path="/test-my-page" component={MyPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function UserMenu() {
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

  if (!userData?.loggedIn) {
    return (
      <Button
        variant="default"
        size="default"
        onClick={() => window.location.href = '/auth/user-login/google'}
        data-testid="button-login"
      >
        <LogIn className="h-4 w-4 mr-2" />
        Google 로그인
      </Button>
    );
  }

  const initials = userData.user?.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase() || 'U';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-user-menu">
          <Avatar className="h-8 w-8">
            <AvatarImage src={userData.user?.picture || undefined} alt={userData.user?.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{userData.user?.name}</p>
            <p className="text-xs leading-none text-muted-foreground">{userData.user?.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          data-testid="menu-item-logout"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>{logoutMutation.isPending ? "로그아웃 중..." : "로그아웃"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function App() {
  const [location] = useLocation();
  const isTestPage = location === "/test1" || 
                     location === "/test2" || 
                     location === "/learning-test" ||
                     location === "/mbti-test" ||
                     location === "/integrated-test";

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isTestPage ? (
          <div className="flex h-screen w-full">
            <main className="flex-1 overflow-auto">
              <Router />
            </main>
            <MobileMenuSheet />
            <Toaster />
          </div>
        ) : (
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center justify-between gap-2 p-4 border-b bg-background sticky top-0 z-40">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <UserMenu />
                </header>
                <main className="flex-1 overflow-auto">
                  <Router />
                </main>
              </div>
            </div>
            <MobileMenuSheet />
            <Toaster />
          </SidebarProvider>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
