import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCalendarTaskSchema, type CalendarTask, type DailyPlan, type StudyTodo } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, ChevronLeft, ChevronRight, RefreshCw, Link as LinkIcon, Unlink, AlertCircle, Star } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, addMonths, subMonths, isSameMonth, isSameDay } from "date-fns";
import { ko } from "date-fns/locale";
import type { z } from "zod";
import { useLocation } from "wouter";

type InsertCalendarTask = z.infer<typeof insertCalendarTaskSchema>;

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const { toast } = useToast();
  const [location] = useLocation();

  const yearMonth = format(currentMonth, "yyyy-MM");

  // URL 파라미터 확인 (OAuth 콜백 처리)
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1] || '');
    const connected = params.get('connected');
    const error = params.get('error');

    if (connected === 'true') {
      toast({
        title: "Google Calendar 연결 완료",
        description: "이제 일정을 동기화할 수 있습니다.",
      });
      // URL 파라미터 제거
      window.history.replaceState({}, '', '/calendar');
      // 연결 상태 다시 확인
      queryClient.invalidateQueries({ queryKey: ["/api/google/status"] });
    }

    if (error === 'auth_failed') {
      toast({
        title: "Google Calendar 연결 실패",
        description: "인증에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
      window.history.replaceState({}, '', '/calendar');
    }
  }, [location, toast]);

  // Google 연동 상태 확인
  const { data: googleStatus } = useQuery<{ 
    connected: boolean; 
    expiryDate?: string;
    isExpired?: boolean;
    requiresReauth?: boolean;
  }>({
    queryKey: ["/api/google/status"],
    queryFn: async () => {
      const res = await fetch("/api/google/status", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch Google status");
      return await res.json();
    },
  });

  // 월별 태스크 가져오기 (공유된 일정 포함)
  const { data: monthTasks = [], isLoading } = useQuery<CalendarTask[]>({
    queryKey: ["/api/calendar-tasks", yearMonth, { includeShared: true }],
    queryFn: async () => {
      const res = await fetch(`/api/calendar-tasks?month=${yearMonth}&includeShared=true`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to fetch calendar tasks");
      }
      return await res.json();
    },
  });

  // 일간 계획 가져오기
  const { data: dailyPlans = [] } = useQuery<DailyPlan[]>({
    queryKey: ["/api/daily-plans"],
  });

  // 할 일 목록 가져오기
  const { data: studyTodos = [] } = useQuery<StudyTodo[]>({
    queryKey: ["/api/study-todos"],
  });

  // 날짜별로 태스크와 플래너 데이터 통합
  const tasksByDate = useMemo(() => {
    const grouped: Record<string, { tasks: CalendarTask[]; plans: DailyPlan[]; todos: StudyTodo[] }> = {};
    
    // 캘린더 태스크 그룹화
    monthTasks.forEach((task) => {
      if (!grouped[task.dueDate]) {
        grouped[task.dueDate] = { tasks: [], plans: [], todos: [] };
      }
      grouped[task.dueDate].tasks.push(task);
    });
    
    // 일간 계획 그룹화
    dailyPlans.forEach((plan) => {
      if (!grouped[plan.planDate]) {
        grouped[plan.planDate] = { tasks: [], plans: [], todos: [] };
      }
      grouped[plan.planDate].plans.push(plan);
    });
    
    // 할 일 목록 그룹화 (마감일 기준)
    studyTodos.forEach((todo) => {
      if (todo.dueDate) {
        if (!grouped[todo.dueDate]) {
          grouped[todo.dueDate] = { tasks: [], plans: [], todos: [] };
        }
        grouped[todo.dueDate].todos.push(todo);
      }
    });
    
    return grouped;
  }, [monthTasks, dailyPlans, studyTodos]);

  const selectedDateData = selectedDate
    ? tasksByDate[format(selectedDate, "yyyy-MM-dd")] || { tasks: [], plans: [], todos: [] }
    : { tasks: [], plans: [], todos: [] };

  const form = useForm<InsertCalendarTask>({
    resolver: zodResolver(insertCalendarTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      dueDate: selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      isDday: 0,
      scope: "personal",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCalendarTask) => {
      return await apiRequest("POST", "/api/calendar-tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks", yearMonth, { includeShared: true }] });
      toast({
        title: "일정이 추가되었습니다",
        description: "새로운 일정이 성공적으로 추가되었습니다.",
      });
      setIsAddDialogOpen(false);
      form.reset({
        title: "",
        description: "",
        dueDate: selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        scope: "personal",
      });
    },
    onError: () => {
      toast({
        title: "오류가 발생했습니다",
        description: "일정 추가에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertCalendarTask) => {
    createMutation.mutate(data);
  };

  const toggleDdayMutation = useMutation({
    mutationFn: async ({ id, isDday }: { id: string; isDday: number }) => {
      return await apiRequest("PATCH", `/api/calendar-tasks/${id}/dday`, { isDday });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks/dday"] });
      toast({
        title: "D-day 설정이 변경되었습니다",
      });
    },
    onError: () => {
      toast({
        title: "오류가 발생했습니다",
        description: "D-day 설정 변경에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  // Google Calendar 동기화
  const syncMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/google/sync", {});
      return await res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      const message = data.updatedCount > 0
        ? `${data.syncedCount}개의 새 일정을 추가하고 ${data.updatedCount}개를 업데이트했습니다.`
        : `${data.syncedCount}개의 일정을 가져왔습니다.`;
      toast({
        title: "동기화 완료",
        description: message,
      });
    },
    onError: (error: any) => {
      const errorData = error?.response?.data;
      
      if (errorData?.requiresReauth) {
        toast({
          title: "재인증 필요",
          description: "토큰이 만료되었습니다. Google Calendar를 다시 연결해주세요.",
          variant: "destructive",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/google/status"] });
      } else {
        toast({
          title: "동기화 실패",
          description: errorData?.error || "Google Calendar와의 동기화에 실패했습니다.",
          variant: "destructive",
        });
      }
    },
  });

  // Google Calendar 연결 해제
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/google/disconnect", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/google/status"] });
      toast({
        title: "연결 해제 완료",
        description: "Google Calendar 연결이 해제되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "연결 해제 실패",
        description: "오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  // 캘린더 그리드를 위한 날짜 배열 생성
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { locale: ko });
  const calendarEnd = endOfWeek(monthEnd, { locale: ko });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-title">
            캘린더
          </h1>
          <p className="text-muted-foreground text-base">
            학습 일정을 관리하세요
          </p>
        </div>

        <div className="flex items-center gap-2">
          {googleStatus?.connected ? (
            <>
              {googleStatus?.requiresReauth && (
                <Button
                  variant="destructive"
                  size="default"
                  onClick={() => window.location.href = '/auth/google'}
                  data-testid="button-reconnect-google"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  재연결 필요
                </Button>
              )}
              <Button
                variant="outline"
                size="default"
                onClick={() => syncMutation.mutate()}
                disabled={syncMutation.isPending || googleStatus?.requiresReauth}
                data-testid="button-sync-google"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
                {syncMutation.isPending ? "동기화 중..." : "Google 동기화"}
              </Button>
              <Button
                variant="outline"
                size="default"
                onClick={() => disconnectMutation.mutate()}
                disabled={disconnectMutation.isPending}
                data-testid="button-disconnect-google"
              >
                <Unlink className="h-4 w-4 mr-2" />
                연결 해제
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="default"
              onClick={() => window.location.href = '/auth/google'}
              data-testid="button-connect-google"
            >
              <LinkIcon className="h-4 w-4 mr-2" />
              Google Calendar 연결
            </Button>
          )}

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-task">
                <Plus className="h-4 w-4 mr-2" />
                일정 추가
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-add-task">
            <DialogHeader>
              <DialogTitle>새 일정 추가</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>제목</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="일정 제목을 입력하세요"
                          {...field}
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>설명 (선택)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="일정 설명을 입력하세요"
                          {...field}
                          value={field.value ?? ""}
                          data-testid="input-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>기한</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          data-testid="input-dueDate"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isDday"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>중요도 (선택)</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          {[0, 1, 2, 3].map((level) => (
                            <Button
                              key={level}
                              type="button"
                              variant={field.value === level ? "default" : "outline"}
                              size="sm"
                              onClick={() => field.onChange(level)}
                              data-testid={`button-importance-${level}`}
                            >
                              {level === 0 ? "없음" : "★".repeat(level)}
                            </Button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="scope"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>공유 설정</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "personal"}>
                        <FormControl>
                          <SelectTrigger data-testid="select-scope">
                            <SelectValue placeholder="공유 범위 선택" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="personal">개인 일정</SelectItem>
                          <SelectItem value="shared">반 공유 일정</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        {field.value === "shared" 
                          ? "같은 학교/학년/반 학생과 공유됩니다" 
                          : "나만 볼 수 있는 개인 일정입니다"}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    취소
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit"
                  >
                    {createMutation.isPending ? "추가 중..." : "추가"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <p className="text-muted-foreground">일정을 불러오는 중...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 월 네비게이션 */}
              <div className="flex items-center justify-between px-2 gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={previousMonth}
                  data-testid="button-prev-month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2">
                  <Select
                    value={currentMonth.getFullYear().toString()}
                    onValueChange={(year) => {
                      const newDate = new Date(currentMonth);
                      newDate.setFullYear(parseInt(year));
                      setCurrentMonth(newDate);
                    }}
                  >
                    <SelectTrigger className="w-24" data-testid="select-year">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}년
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={(currentMonth.getMonth() + 1).toString()}
                    onValueChange={(month) => {
                      const newDate = new Date(currentMonth);
                      newDate.setMonth(parseInt(month) - 1);
                      setCurrentMonth(newDate);
                    }}
                  >
                    <SelectTrigger className="w-20" data-testid="select-month">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                        <SelectItem key={month} value={month.toString()}>
                          {month}월
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextMonth}
                  data-testid="button-next-month"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* 요일 헤더 */}
              <div className="grid grid-cols-7 gap-1">
                {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm font-medium text-muted-foreground py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* 캘린더 그리드 */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day) => {
                  const dateStr = format(day, "yyyy-MM-dd");
                  const dayData = tasksByDate[dateStr] || { tasks: [], plans: [], todos: [] };
                  const totalItems = dayData.tasks.length + dayData.plans.length + dayData.todos.length;
                  const isCurrentMonth = isSameMonth(day, currentMonth);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);

                  // 표시할 아이템 목록 생성
                  const displayItems: { id: string; title: string; type: string }[] = [];
                  dayData.tasks.forEach(t => displayItems.push({ id: t.id, title: t.title, type: "task" }));
                  dayData.plans.forEach(p => {
                    const tasks = p.top3Tasks as { task: string }[] | null;
                    const firstTask = tasks && tasks.length > 0 ? tasks[0].task : "일간 계획";
                    displayItems.push({ id: p.id, title: firstTask, type: "plan" });
                  });
                  dayData.todos.forEach(td => displayItems.push({ id: td.id, title: td.title, type: "todo" }));

                  return (
                    <button
                      key={dateStr}
                      onClick={() => {
                        setSelectedDate(day);
                        if (totalItems > 0) {
                          setIsDetailDialogOpen(true);
                        }
                        form.setValue("dueDate", format(day, "yyyy-MM-dd"));
                      }}
                      className={`relative min-h-24 p-2 border rounded-md hover-elevate active-elevate-2 transition-all flex flex-col items-start ${
                        !isCurrentMonth ? "opacity-50" : ""
                      } ${isSelected ? "ring-2 ring-primary" : ""}`}
                      data-testid={`calendar-day-${dateStr}`}
                    >
                      <span className={`text-sm font-medium mb-1 ${
                        day.getDay() === 0 ? "text-red-500" : ""
                      } ${day.getDay() === 6 ? "text-blue-500" : ""}`}>
                        {format(day, "d")}
                      </span>
                      <div className="w-full space-y-0.5 overflow-hidden">
                        {displayItems.slice(0, 2).map((item) => (
                          <div
                            key={item.id}
                            className={`text-xs truncate px-1 py-0.5 rounded ${
                              item.type === "task" ? "bg-primary/10 text-primary" :
                              item.type === "plan" ? "bg-green-500/10 text-green-700 dark:text-green-400" :
                              "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            }`}
                            title={item.title}
                          >
                            {item.title}
                          </div>
                        ))}
                        {displayItems.length > 2 && (
                          <div className="text-xs text-muted-foreground px-1">
                            +{displayItems.length - 2}개
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 날짜 클릭 시 상세 정보 Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent data-testid="dialog-task-details">
          <DialogHeader>
            <DialogTitle>
              {selectedDate && format(selectedDate, "yyyy년 M월 d일", { locale: ko })} 일정
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {selectedDateData.tasks.length === 0 && selectedDateData.plans.length === 0 && selectedDateData.todos.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                이 날짜에는 일정이 없습니다.
              </p>
            ) : (
              <>
                {/* 캘린더 일정 */}
                {selectedDateData.tasks.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">캘린더 일정</h4>
                    {selectedDateData.tasks.map((task) => (
                      <Card key={task.id} className="mb-2" data-testid={`task-detail-${task.id}`}>
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-base">{task.title}</h3>
                                {task.scope === "shared" ? (
                                  <Badge variant="outline" className="text-xs">반 공유</Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">개인</Badge>
                                )}
                              </div>
                              {task.description && (
                                <p className="text-sm text-muted-foreground">{task.description}</p>
                              )}
                              <div className="flex items-center gap-2 mt-2">
                                {task.category && (
                                  <Badge variant="secondary">{task.category}</Badge>
                                )}
                                {(task.isDday ?? 0) >= 1 && (
                                  <Badge variant="default" className="bg-amber-500">
                                    {"★".repeat(task.isDday ?? 0)} 중요
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleDdayMutation.mutate({ id: task.id, isDday: ((task.isDday ?? 0) + 1) % 4 })}
                              disabled={toggleDdayMutation.isPending}
                              data-testid={`button-toggle-dday-${task.id}`}
                              title={(task.isDday ?? 0) === 0 ? "중요도 설정 (클릭: ★)" : (task.isDday ?? 0) === 3 ? "중요도 해제" : `중요도 ${task.isDday ?? 0}단계 (클릭: ${"★".repeat(((task.isDday ?? 0) % 3) + 1)})`}
                            >
                              <div className="flex">
                                {[1, 2, 3].map((level) => (
                                  <Star
                                    key={level}
                                    className={`h-3 w-3 ${(task.isDday ?? 0) >= level ? "fill-amber-500 text-amber-500" : "text-muted-foreground"}`}
                                  />
                                ))}
                              </div>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {/* 일간 계획 */}
                {selectedDateData.plans.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">일간 계획</h4>
                    {selectedDateData.plans.map((plan) => {
                      const tasks = plan.top3Tasks as { task: string; completed?: boolean }[] | null;
                      return (
                        <Card key={plan.id} className="mb-2 border-green-500/30" data-testid={`plan-detail-${plan.id}`}>
                          <CardContent className="pt-4">
                            <h3 className="font-semibold text-base mb-2">오늘의 목표</h3>
                            {tasks && tasks.length > 0 ? (
                              <ul className="space-y-1">
                                {tasks.map((t, idx) => (
                                  <li key={idx} className="text-sm flex items-center gap-2">
                                    <span className={t.completed ? "line-through text-muted-foreground" : ""}>
                                      {t.task}
                                    </span>
                                    {t.completed && <Badge variant="secondary" className="text-xs">완료</Badge>}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-sm text-muted-foreground">목표가 설정되지 않았습니다.</p>
                            )}
                            <Badge variant="outline" className="mt-3 text-green-600 border-green-500/50">일간 계획</Badge>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
                
                {/* 할 일 목록 */}
                {selectedDateData.todos.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">할 일</h4>
                    {selectedDateData.todos.map((todo) => (
                      <Card key={todo.id} className="mb-2 border-amber-500/30" data-testid={`todo-detail-${todo.id}`}>
                        <CardContent className="pt-4">
                          <h3 className="font-semibold text-base mb-1">{todo.title}</h3>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="text-amber-600 border-amber-500/50">
                              {todo.isCompleted ? "완료" : "진행중"}
                            </Badge>
                            {todo.priority && (
                              <Badge variant="secondary">{todo.priority}</Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
