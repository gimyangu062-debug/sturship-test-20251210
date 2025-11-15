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
import { insertCalendarTaskSchema, type CalendarTask } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, ChevronLeft, ChevronRight, RefreshCw, Link as LinkIcon, Unlink, AlertCircle } from "lucide-react";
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

  // 월별 태스크 가져오기
  const { data: monthTasks = [], isLoading } = useQuery<CalendarTask[]>({
    queryKey: ["/api/calendar-tasks", yearMonth],
    queryFn: async () => {
      const res = await fetch(`/api/calendar-tasks?month=${yearMonth}`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to fetch calendar tasks");
      }
      return await res.json();
    },
  });

  // 날짜별로 태스크 그룹화
  const tasksByDate = useMemo(() => {
    const grouped: Record<string, CalendarTask[]> = {};
    monthTasks.forEach((task) => {
      if (!grouped[task.dueDate]) {
        grouped[task.dueDate] = [];
      }
      grouped[task.dueDate].push(task);
    });
    return grouped;
  }, [monthTasks]);

  const selectedDateTasks = selectedDate
    ? tasksByDate[format(selectedDate, "yyyy-MM-dd")] || []
    : [];

  const form = useForm<InsertCalendarTask>({
    resolver: zodResolver(insertCalendarTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      dueDate: selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCalendarTask) => {
      return await apiRequest("POST", "/api/calendar-tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      toast({
        title: "기한이 추가되었습니다",
        description: "새로운 일정이 성공적으로 추가되었습니다.",
      });
      setIsAddDialogOpen(false);
      form.reset({
        title: "",
        description: "",
        dueDate: selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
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
                기한추가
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
                  const dayTasks = tasksByDate[dateStr] || [];
                  const isCurrentMonth = isSameMonth(day, currentMonth);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);

                  return (
                    <button
                      key={dateStr}
                      onClick={() => {
                        setSelectedDate(day);
                        if (dayTasks.length > 0) {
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
                        {dayTasks.slice(0, 2).map((task) => (
                          <div
                            key={task.id}
                            className="text-xs truncate px-1 py-0.5 bg-primary/10 text-primary rounded"
                            title={task.title}
                          >
                            {task.title}
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <div className="text-xs text-muted-foreground px-1">
                            +{dayTasks.length - 2}개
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
          <div className="space-y-3">
            {selectedDateTasks.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                이 날짜에는 일정이 없습니다.
              </p>
            ) : (
              selectedDateTasks.map((task) => (
                <Card key={task.id} data-testid={`task-detail-${task.id}`}>
                  <CardContent className="pt-4">
                    <h3 className="font-semibold text-base mb-2">{task.title}</h3>
                    {task.description && (
                      <p className="text-sm text-muted-foreground">{task.description}</p>
                    )}
                    <div className="mt-2">
                      <Badge variant="secondary">{task.dueDate}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
