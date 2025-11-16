import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertSubjectSchema, insertStudyTodoSchema, insertStudyRecordSchema } from "@shared/schema";
import { z } from "zod";
import { 
  BookOpen, 
  Calendar as CalendarIcon, 
  CheckSquare, 
  ClipboardList, 
  Plus, 
  Trash2,
  Clock
} from "lucide-react";
import type { Subject, Timetable, StudyTodo, StudyRecord } from "@shared/schema";

const DAYS = ["월", "화", "수", "목", "금"];
const COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"];

const subjectFormSchema = insertSubjectSchema.omit({ userId: true });
type SubjectFormData = z.infer<typeof subjectFormSchema>;

const todoFormSchema = insertStudyTodoSchema.omit({ userId: true });
type TodoFormData = z.infer<typeof todoFormSchema>;

const TIME_REGEX = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

const recordFormSchema = insertStudyRecordSchema
  .omit({ userId: true, duration: true })
  .extend({
    startTime: z.string().min(1, "시작 시간을 입력하세요"),
    endTime: z.string().min(1, "종료 시간을 입력하세요"),
    subjectId: z.string().min(1, "과목을 선택하세요"),
    studyDate: z.string().min(1, "날짜를 입력하세요"),
  })
  .refine(
    (data) => {
      if (!TIME_REGEX.test(data.startTime) || !TIME_REGEX.test(data.endTime)) {
        return false;
      }
      
      const start = new Date(`2000-01-01T${data.startTime}:00`);
      const end = new Date(`2000-01-01T${data.endTime}:00`);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return false;
      }
      
      return end.getTime() > start.getTime();
    },
    {
      message: "올바른 시간 형식을 입력하고 종료 시간이 시작 시간보다 늦어야 합니다",
      path: ["endTime"],
    }
  );
type RecordFormData = z.infer<typeof recordFormSchema>;

export default function Planner() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false);
  const [todoDialogOpen, setTodoDialogOpen] = useState(false);
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);

  const subjectForm = useForm<SubjectFormData>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: { name: "", color: undefined },
  });

  const todoForm = useForm<TodoFormData>({
    resolver: zodResolver(todoFormSchema),
    defaultValues: { 
      title: "", 
      description: undefined, 
      subjectId: undefined, 
      dueDate: undefined, 
      priority: undefined 
    },
  });

  const recordForm = useForm<RecordFormData>({
    resolver: zodResolver(recordFormSchema),
    defaultValues: { 
      subjectId: "", 
      studyDate: "", 
      startTime: "", 
      endTime: "", 
      notes: undefined, 
      rating: undefined 
    },
  });

  const { data: subjects = [] } = useQuery<Subject[]>({ queryKey: ["/api/subjects"] });
  const { data: timetable = [] } = useQuery<Timetable[]>({ queryKey: ["/api/timetable"] });
  const { data: todos = [] } = useQuery<StudyTodo[]>({ queryKey: ["/api/study-todos"] });
  const { data: records = [] } = useQuery<StudyRecord[]>({ queryKey: ["/api/study-records"] });

  const createSubjectMutation = useMutation({
    mutationFn: async (data: SubjectFormData) => {
      return await apiRequest("POST", "/api/subjects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      subjectForm.reset();
      setSubjectDialogOpen(false);
      toast({ title: "과목이 추가되었습니다" });
    },
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/subjects/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({ title: "과목이 삭제되었습니다" });
    },
  });

  const createTodoMutation = useMutation({
    mutationFn: async (data: TodoFormData) => {
      return await apiRequest("POST", "/api/study-todos", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      todoForm.reset();
      setTodoDialogOpen(false);
      toast({ title: "할 일이 추가되었습니다" });
    },
  });

  const updateTodoMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<StudyTodo> }) => {
      return await apiRequest("PATCH", `/api/study-todos/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/study-todos/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      toast({ title: "할 일이 삭제되었습니다" });
    },
  });

  const createRecordMutation = useMutation({
    mutationFn: async (data: RecordFormData) => {
      const start = new Date(`2000-01-01T${data.startTime}:00`);
      const end = new Date(`2000-01-01T${data.endTime}:00`);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new Error("올바른 시간 형식이 아닙니다");
      }
      
      const duration = Math.round((end.getTime() - start.getTime()) / 60000);
      
      if (!Number.isInteger(duration) || duration <= 0) {
        throw new Error("학습 시간은 1분 이상이어야 합니다");
      }
      
      return await apiRequest("POST", "/api/study-records", { ...data, duration });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      recordForm.reset();
      setRecordDialogOpen(false);
      toast({ title: "학습 기록이 추가되었습니다" });
    },
    onError: (error: Error) => {
      toast({
        title: "기록 추가 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteRecordMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/study-records/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      toast({ title: "학습 기록이 삭제되었습니다" });
    },
  });

  const handleToggleTodo = (todo: StudyTodo) => {
    updateTodoMutation.mutate({
      id: todo.id,
      data: {
        isCompleted: todo.isCompleted ? 0 : 1,
        completedAt: todo.isCompleted ? null : new Date().toISOString(),
      },
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">플래너</h1>
        <p className="text-muted-foreground text-base">학습 계획을 세우고 관리하세요</p>
      </div>

      <Tabs defaultValue="subjects" className="space-y-6">
        <TabsList>
          <TabsTrigger value="subjects" data-testid="tab-subjects">
            <BookOpen className="h-4 w-4 mr-2" />
            과목
          </TabsTrigger>
          <TabsTrigger value="timetable" data-testid="tab-timetable">
            <CalendarIcon className="h-4 w-4 mr-2" />
            시간표
          </TabsTrigger>
          <TabsTrigger value="todos" data-testid="tab-todos">
            <CheckSquare className="h-4 w-4 mr-2" />
            할 일
          </TabsTrigger>
          <TabsTrigger value="records" data-testid="tab-records">
            <ClipboardList className="h-4 w-4 mr-2" />
            학습 기록
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subjects" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>과목 관리</CardTitle>
                  <CardDescription>학습할 과목을 추가하고 관리하세요</CardDescription>
                </div>
                <Dialog open={subjectDialogOpen} onOpenChange={setSubjectDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-subject">
                      <Plus className="h-4 w-4 mr-2" />
                      과목 추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>새 과목 추가</DialogTitle>
                      <DialogDescription>학습할 과목을 추가하세요</DialogDescription>
                    </DialogHeader>
                    <Form {...subjectForm}>
                      <form onSubmit={subjectForm.handleSubmit((data) => createSubjectMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={subjectForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>과목명 *</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="input-subject-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={subjectForm.control}
                          name="color"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>색상</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value || undefined}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-subject-color">
                                    <SelectValue placeholder="색상 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {COLORS.map((color) => (
                                    <SelectItem key={color} value={color}>
                                      <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 rounded-full" style={{ backgroundColor: color }} />
                                        {color}
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full" data-testid="button-submit-subject">
                          추가
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {subjects.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">등록된 과목이 없습니다</p>
                ) : (
                  subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover-elevate cursor-pointer"
                      data-testid={`subject-${subject.id}`}
                      onClick={() => navigate(`/planner/subject/${subject.id}`)}
                    >
                      <div className="flex items-center gap-3">
                        {subject.color && (
                          <div className="h-4 w-4 rounded-full" style={{ backgroundColor: subject.color }} />
                        )}
                        <span className="font-medium">{subject.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSubjectMutation.mutate(subject.id);
                        }}
                        data-testid={`button-delete-subject-${subject.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timetable" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>시간표</CardTitle>
              <CardDescription>주간 시간표를 확인하세요</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-muted-foreground text-center py-8">
                시간표 기능은 곧 추가될 예정입니다
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="todos" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>할 일</CardTitle>
                  <CardDescription>학습 할 일을 관리하세요</CardDescription>
                </div>
                <Dialog open={todoDialogOpen} onOpenChange={setTodoDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-todo">
                      <Plus className="h-4 w-4 mr-2" />
                      할 일 추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>새 할 일 추가</DialogTitle>
                      <DialogDescription>학습 할 일을 추가하세요</DialogDescription>
                    </DialogHeader>
                    <Form {...todoForm}>
                      <form onSubmit={todoForm.handleSubmit((data) => createTodoMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={todoForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>제목 *</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="input-todo-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={todoForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>설명</FormLabel>
                              <FormControl>
                                <Textarea {...field} value={field.value || ""} data-testid="input-todo-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={todoForm.control}
                          name="subjectId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>과목</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value || undefined}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-todo-subject">
                                    <SelectValue placeholder="과목 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {subjects.map((subject) => (
                                    <SelectItem key={subject.id} value={subject.id}>
                                      {subject.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={todoForm.control}
                          name="dueDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>마감일</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value || ""} type="date" data-testid="input-todo-duedate" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={todoForm.control}
                          name="priority"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>우선순위</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value || undefined}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-todo-priority">
                                    <SelectValue placeholder="우선순위 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="high">높음</SelectItem>
                                  <SelectItem value="medium">보통</SelectItem>
                                  <SelectItem value="low">낮음</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full" data-testid="button-submit-todo">
                          추가
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {todos.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">등록된 할 일이 없습니다</p>
                ) : (
                  todos.map((todo) => (
                    <div
                      key={todo.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`todo-${todo.id}`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <input
                          type="checkbox"
                          checked={!!todo.isCompleted}
                          onChange={() => handleToggleTodo(todo)}
                          className="h-5 w-5 rounded"
                          data-testid={`checkbox-todo-${todo.id}`}
                        />
                        <div className="flex-1">
                          <p className={`font-medium ${todo.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                            {todo.title}
                          </p>
                          {todo.description && (
                            <p className="text-sm text-muted-foreground">{todo.description}</p>
                          )}
                          <div className="flex gap-2 mt-1">
                            {todo.dueDate && (
                              <span className="text-xs text-muted-foreground">
                                <Clock className="h-3 w-3 inline mr-1" />
                                {todo.dueDate}
                              </span>
                            )}
                            {todo.priority && (
                              <span className={`text-xs px-2 py-0.5 rounded ${
                                todo.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                                todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                                'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                              }`}>
                                {todo.priority === 'high' ? '높음' : todo.priority === 'medium' ? '보통' : '낮음'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTodoMutation.mutate(todo.id)}
                        data-testid={`button-delete-todo-${todo.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>학습 기록</CardTitle>
                  <CardDescription>학습 시간을 기록하고 관리하세요</CardDescription>
                </div>
                <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-record">
                      <Plus className="h-4 w-4 mr-2" />
                      기록 추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>새 학습 기록 추가</DialogTitle>
                      <DialogDescription>학습 시간을 기록하세요</DialogDescription>
                    </DialogHeader>
                    <Form {...recordForm}>
                      <form onSubmit={recordForm.handleSubmit((data) => createRecordMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={recordForm.control}
                          name="subjectId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>과목 *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-record-subject">
                                    <SelectValue placeholder="과목 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {subjects.map((subject) => (
                                    <SelectItem key={subject.id} value={subject.id}>
                                      {subject.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={recordForm.control}
                          name="studyDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>날짜 *</FormLabel>
                              <FormControl>
                                <Input {...field} type="date" data-testid="input-record-date" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={recordForm.control}
                            name="startTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>시작 시간 *</FormLabel>
                                <FormControl>
                                  <Input {...field} type="time" data-testid="input-record-starttime" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={recordForm.control}
                            name="endTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>종료 시간 *</FormLabel>
                                <FormControl>
                                  <Input {...field} type="time" data-testid="input-record-endtime" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={recordForm.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>메모</FormLabel>
                              <FormControl>
                                <Textarea {...field} value={field.value || ""} data-testid="input-record-notes" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={recordForm.control}
                          name="rating"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>평가 (1-5)</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value || ""} type="number" min="1" max="5" data-testid="input-record-rating" onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full" data-testid="button-submit-record">
                          추가
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {records.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">등록된 학습 기록이 없습니다</p>
                ) : (
                  records.map((record) => {
                    const subject = subjects.find(s => s.id === record.subjectId);
                    return (
                      <div
                        key={record.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                        data-testid={`record-${record.id}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {subject?.color && (
                              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
                            )}
                            <p className="font-medium">{subject?.name || '알 수 없는 과목'}</p>
                          </div>
                          <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                            <span>{record.studyDate}</span>
                            <span>{record.startTime} - {record.endTime}</span>
                            <span>{record.duration}분</span>
                            {record.rating && <span>⭐ {record.rating}/5</span>}
                          </div>
                          {record.notes && (
                            <p className="text-sm text-muted-foreground mt-1">{record.notes}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteRecordMutation.mutate(record.id)}
                          data-testid={`button-delete-record-${record.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
