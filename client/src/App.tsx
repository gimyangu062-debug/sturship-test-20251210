import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Calendar from "@/pages/calendar";
import Planner from "@/pages/planner";
import MyPage from "@/pages/my-page";
import AnimalTest1 from "@/pages/animal-test1";
import AnimalTest2 from "@/pages/animal-test2";
import LearningTest from "@/pages/learning-test";
import MbtiTest from "@/pages/mbti-test";
import LearningStrategies from "@/pages/learning-strategies";
import MbtiRecommendations from "@/pages/mbti-recommendations";
import AnimalTypeGuide from "@/pages/animal-type-guide";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/planner" component={Planner} />
      <Route path="/my-page" component={MyPage} />
      <Route path="/test1" component={AnimalTest1} />
      <Route path="/test2" component={AnimalTest2} />
      <Route path="/learning-test" component={LearningTest} />
      <Route path="/mbti-test" component={MbtiTest} />
      <Route path="/learning-strategies" component={LearningStrategies} />
      <Route path="/mbti-recommendations" component={MbtiRecommendations} />
      <Route path="/animal-type-guide" component={AnimalTypeGuide} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const isTestPage = location === "/test1" || 
                     location === "/test2" || 
                     location === "/learning-test" ||
                     location === "/mbti-test";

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
            <Toaster />
          </div>
        ) : (
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center gap-2 p-4 border-b bg-background">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                </header>
                <main className="flex-1 overflow-auto">
                  <Router />
                </main>
              </div>
            </div>
            <Toaster />
          </SidebarProvider>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
