import { Home, Users, FileText, UsersRound, ClipboardList, BarChart3, BookOpen, Brain, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "홈",
    url: "/",
    icon: Home,
  },
  {
    title: "학생 관리",
    url: "/students",
    icon: Users,
  },
  {
    title: "테스트 관리",
    url: "/tests",
    icon: FileText,
  },
  {
    title: "모둠 관리",
    url: "/groups",
    icon: UsersRound,
  },
  {
    title: "활동 기록",
    url: "/activities",
    icon: ClipboardList,
  },
  {
    title: "결과 대시보드",
    url: "/dashboard",
    icon: BarChart3,
  },
  {
    title: "학습 전략 훈련",
    url: "/learning-strategies",
    icon: BookOpen,
  },
  {
    title: "MBTI 학습법",
    url: "/mbti-recommendations",
    icon: Brain,
  },
  {
    title: "동물 유형 가이드",
    url: "/animal-type-guide",
    icon: Sparkles,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-semibold px-2 py-4">
            Classmate Match
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
