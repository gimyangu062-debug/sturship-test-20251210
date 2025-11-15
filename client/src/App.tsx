import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Students from "@/pages/students";
import StudentDetail from "@/pages/student-detail";
import Tests from "@/pages/tests";
import Groups from "@/pages/groups";
import Activities from "@/pages/activities";
import Dashboard from "@/pages/dashboard";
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
      <Route path="/students" component={Students} />
      <Route path="/students/:id" component={StudentDetail} />
      <Route path="/tests" component={Tests} />
      <Route path="/groups" component={Groups} />
      <Route path="/activities" component={Activities} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/test1/:linkId" component={AnimalTest1} />
      <Route path="/test2/:linkId" component={AnimalTest2} />
      <Route path="/learning-test/:linkId" component={LearningTest} />
      <Route path="/mbti-test/:linkId" component={MbtiTest} />
      <Route path="/learning-strategies" component={LearningStrategies} />
      <Route path="/mbti-recommendations" component={MbtiRecommendations} />
      <Route path="/animal-type-guide" component={AnimalTypeGuide} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const isTestPage = location.startsWith("/test1/") || 
                     location.startsWith("/test2/") || 
                     location.startsWith("/learning-test/") ||
                     location.startsWith("/mbti-test/");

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
