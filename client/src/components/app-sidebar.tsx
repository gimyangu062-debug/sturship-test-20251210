import { Home, Calendar, ClipboardList, User, FlaskConical, HelpCircle } from "lucide-react";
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
    title: "캘린더",
    url: "/calendar",
    icon: Calendar,
  },
  {
    title: "플래너",
    url: "/planner",
    icon: ClipboardList,
  },
  {
    title: "마이페이지",
    url: "/my-page",
    icon: User,
  },
  {
    title: "사용 가이드",
    url: "/guide",
    icon: HelpCircle,
  },
];

const testMenuItems = [
  {
    title: "테스트홈",
    url: "/test-home",
    icon: Home,
  },
  {
    title: "테스트캘린더",
    url: "/test-calendar",
    icon: Calendar,
  },
  {
    title: "테스트플래너",
    url: "/test-planner",
    icon: ClipboardList,
  },
  {
    title: "테스트 마이페이지",
    url: "/test-my-page",
    icon: User,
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

        <SidebarGroup>
          <SidebarGroupLabel className="text-sm font-medium px-2 py-2 flex items-center gap-2">
            <FlaskConical className="h-4 w-4" />
            테스트 메뉴
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {testMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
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
