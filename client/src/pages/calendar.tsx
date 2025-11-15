import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCalendarTaskSchema, type CalendarTask } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { z } from "zod";

type InsertCalendarTask = z.infer<typeof insertCalendarTaskSchema>;

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const formattedDate = format(selectedDate, "yyyy-MM-dd");

  const { data: tasks = [], isLoading } = useQuery<CalendarTask[]>({
    queryKey: ["/api/calendar-tasks", formattedDate],
    queryFn: async () => {
      const res = await fetch(`/api/calendar-tasks?date=${formattedDate}`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to fetch calendar tasks");
      }
      return await res.json();
    },
  });

  const form = useForm<InsertCalendarTask>({
    resolver: zodResolver(insertCalendarTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      dueDate: formattedDate,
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
      setIsDialogOpen(false);
      form.reset({
        title: "",
        description: "",
        dueDate: formattedDate,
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
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
                    onClick={() => setIsDialogOpen(false)}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              날짜 선택
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  setSelectedDate(date);
                  form.setValue("dueDate", format(date, "yyyy-MM-dd"));
                }
              }}
              locale={ko}
              data-testid="calendar-picker"
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {format(selectedDate, "yyyy년 M월 d일", { locale: ko })} 일정
            </CardTitle>
            <CardDescription>
              선택한 날짜의 일정 목록
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-center py-8" data-testid="text-loading">
                일정을 불러오는 중...
              </p>
            ) : tasks.length === 0 ? (
              <p className="text-muted-foreground text-center py-8" data-testid="text-empty">
                이 날짜에는 일정이 없습니다.
              </p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <Card key={task.id} data-testid={`task-${task.id}`}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{task.title}</CardTitle>
                      {task.description && (
                        <CardDescription className="text-sm">
                          {task.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
