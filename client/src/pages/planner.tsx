import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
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
  Clock,
  Search,
  GraduationCap,
  Sparkles
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HIGH_SCHOOL_CURRICULUM, searchCurriculum, type CurriculumSubject } from "@/data/high-school-curriculum";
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
  const [curriculumSearch, setCurriculumSearch] = useState("");
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumSubject | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<string>("2025-1");
  const [autoFillWeeklyContent, setAutoFillWeeklyContent] = useState(true);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [pendingSubjectData, setPendingSubjectData] = useState<SubjectFormData | null>(null);
  const [existingSubjectId, setExistingSubjectId] = useState<string | null>(null);

  const filteredCurriculum = curriculumSearch 
    ? searchCurriculum(curriculumSearch)
    : HIGH_SCHOOL_CURRICULUM;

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

  const handleSubjectSubmit = async (data: SubjectFormData) => {
    const existingSubject = subjects.find(s => s.name === data.name);
    if (existingSubject) {
      setPendingSubjectData(data);
      setExistingSubjectId(existingSubject.id);
      setDuplicateDialogOpen(true);
    } else {
      createSubjectMutation.mutate(data);
    }
  };

  const replaceSubjectMutation = useMutation({
    mutationFn: async ({ existingId, data }: { existingId: string; data: SubjectFormData }) => {
      await apiRequest("DELETE", `/api/subjects/${existingId}`, {});
      
      const response = await apiRequest("POST", "/api/subjects", data);
      const result = await response.json() as { id: string };
      
      if (autoFillWeeklyContent && selectedCurriculum) {
        for (const semesterData of selectedCurriculum.semesters) {
          for (const week of semesterData.weeks) {
            await apiRequest("POST", "/api/weekly-contents", {
              subjectId: result.id,
              semester: semesterData.semester,
              week: week.week,
              title: week.title,
              content: week.content,
              objectives: week.objectives,
              resources: week.resources,
            });
          }
        }
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/weekly-contents"] });
      subjectForm.reset();
      setSubjectDialogOpen(false);
      setDuplicateDialogOpen(false);
      setSelectedCurriculum(null);
      setCurriculumSearch("");
      setPendingSubjectData(null);
      setExistingSubjectId(null);
      toast({ 
        title: "과목이 교체되었습니다",
        description: autoFillWeeklyContent && selectedCurriculum 
          ? "1학기와 2학기 주차별 학습 내용이 모두 추가되었습니다."
          : undefined
      });
    },
  });

  const createSubjectMutation = useMutation({
    mutationFn: async (data: SubjectFormData) => {
      const response = await apiRequest("POST", "/api/subjects", data);
      const result = await response.json() as { id: string };
      
      if (autoFillWeeklyContent && selectedCurriculum) {
        for (const semesterData of selectedCurriculum.semesters) {
          for (const week of semesterData.weeks) {
            await apiRequest("POST", "/api/weekly-contents", {
              subjectId: result.id,
              semester: semesterData.semester,
              week: week.week,
              title: week.title,
              content: week.content,
              objectives: week.objectives,
              resources: week.resources,
            });
          }
        }
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/weekly-contents"] });
      subjectForm.reset();
      setSubjectDialogOpen(false);
      setSelectedCurriculum(null);
      setCurriculumSearch("");
      toast({ 
        title: "과목이 추가되었습니다",
        description: autoFillWeeklyContent && selectedCurriculum 
          ? "1학기와 2학기 주차별 학습 내용이 모두 추가되었습니다."
          : undefined
      });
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
                <Dialog open={subjectDialogOpen} onOpenChange={(open) => {
                  setSubjectDialogOpen(open);
                  if (!open) {
                    setSelectedCurriculum(null);
                    setCurriculumSearch("");
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-subject">
                      <Plus className="h-4 w-4 mr-2" />
                      과목 추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                      <DialogTitle>새 과목 추가</DialogTitle>
                      <DialogDescription>교육과정에서 과목을 검색하거나 직접 입력하세요</DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">고등학교 1학년 교육과정</span>
                        </div>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="과목명 또는 성취기준 검색..."
                            value={curriculumSearch}
                            onChange={(e) => setCurriculumSearch(e.target.value)}
                            className="pl-9"
                            data-testid="input-curriculum-search"
                          />
                        </div>
                      </div>

                      {!selectedCurriculum ? (
                        <ScrollArea className="flex-1 border rounded-lg">
                          <div className="p-2 space-y-1">
                            {filteredCurriculum.map((curriculum) => (
                              <div
                                key={curriculum.id}
                                className="p-3 rounded-lg border cursor-pointer hover-elevate"
                                onClick={() => {
                                  setSelectedCurriculum(curriculum);
                                  subjectForm.setValue("name", curriculum.name);
                                  subjectForm.setValue("color", curriculum.color);
                                }}
                                data-testid={`curriculum-item-${curriculum.id}`}
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-xl">{curriculum.icon}</span>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{curriculum.name}</span>
                                      <Badge variant="secondary" className="text-xs">{curriculum.category}</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">{curriculum.description}</p>
                                  </div>
                                  <div className="h-4 w-4 rounded-full" style={{ backgroundColor: curriculum.color }} />
                                </div>
                              </div>
                            ))}
                            {filteredCurriculum.length === 0 && (
                              <p className="text-center text-muted-foreground py-8">검색 결과가 없습니다</p>
                            )}
                          </div>
                        </ScrollArea>
                      ) : (
                        <div className="flex-1 overflow-hidden flex flex-col space-y-4">
                          <div className="p-4 border rounded-lg bg-muted/30">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{selectedCurriculum.icon}</span>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-lg">{selectedCurriculum.name}</span>
                                    <Badge variant="secondary">{selectedCurriculum.category}</Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{selectedCurriculum.description}</p>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => setSelectedCurriculum(null)} data-testid="button-change-curriculum">
                                변경
                              </Button>
                            </div>
                          </div>

                          <Accordion type="single" collapsible className="border rounded-lg">
                            <AccordionItem value="standards" className="border-none">
                              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                                <div className="flex items-center gap-2">
                                  <Sparkles className="h-4 w-4" />
                                  <span>성취기준 ({selectedCurriculum.achievementStandards.length}개)</span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-4 pb-4">
                                <ul className="space-y-2 text-sm">
                                  {selectedCurriculum.achievementStandards.map((std, idx) => (
                                    <li key={idx} className="text-muted-foreground">{std}</li>
                                  ))}
                                </ul>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>

                          <div className="space-y-3">
                            <div className="flex items-center gap-4">
                              <div className="flex-1">
                                <label className="text-sm font-medium">학기 선택</label>
                                <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                                  <SelectTrigger className="mt-1" data-testid="select-semester">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="2025-1">2025년 1학기</SelectItem>
                                    <SelectItem value="2025-2">2025년 2학기</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="flex items-center gap-2 pt-6">
                                <input
                                  type="checkbox"
                                  id="autoFill"
                                  checked={autoFillWeeklyContent}
                                  onChange={(e) => setAutoFillWeeklyContent(e.target.checked)}
                                  className="h-4 w-4 rounded"
                                  data-testid="checkbox-auto-fill"
                                />
                                <label htmlFor="autoFill" className="text-sm">주차별 내용 자동 입력</label>
                              </div>
                            </div>

                            {autoFillWeeklyContent && (
                              <div className="border rounded-lg p-3 bg-muted/30">
                                <p className="text-sm text-muted-foreground mb-2">
                                  {selectedSemester === "2025-1" ? "1학기" : "2학기"} 주차별 학습 내용 미리보기:
                                </p>
                                <ScrollArea className="h-32">
                                  <div className="space-y-1 text-xs">
                                    {selectedCurriculum.semesters
                                      .find(s => s.semester === selectedSemester)
                                      ?.weeks.slice(0, 8).map((week) => (
                                        <div key={week.week} className="flex gap-2">
                                          <span className="text-muted-foreground w-12">{week.week}주차:</span>
                                          <span>{week.title}</span>
                                        </div>
                                      ))}
                                    <p className="text-muted-foreground mt-2">... 총 16주차</p>
                                  </div>
                                </ScrollArea>
                              </div>
                            )}
                          </div>

                          <Form {...subjectForm}>
                            <form onSubmit={subjectForm.handleSubmit(handleSubjectSubmit)} className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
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
                              </div>
                              <Button 
                                type="submit" 
                                className="w-full" 
                                disabled={createSubjectMutation.isPending || replaceSubjectMutation.isPending}
                                data-testid="button-submit-subject"
                              >
                                {createSubjectMutation.isPending || replaceSubjectMutation.isPending ? "추가 중..." : "과목 추가"}
                              </Button>
                            </form>
                          </Form>
                        </div>
                      )}

                      {!selectedCurriculum && (
                        <div className="pt-4 border-t">
                          <p className="text-sm text-muted-foreground mb-3">또는 직접 과목 정보를 입력하세요:</p>
                          <Form {...subjectForm}>
                            <form onSubmit={subjectForm.handleSubmit(handleSubjectSubmit)} className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <FormField
                                  control={subjectForm.control}
                                  name="name"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>과목명 *</FormLabel>
                                      <FormControl>
                                        <Input {...field} placeholder="예: 물리학" data-testid="input-subject-name-direct" />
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
                                          <SelectTrigger data-testid="select-subject-color-direct">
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
                              </div>
                              <Button 
                                type="submit" 
                                className="w-full" 
                                disabled={createSubjectMutation.isPending}
                                data-testid="button-submit-subject-direct"
                              >
                                {createSubjectMutation.isPending ? "추가 중..." : "직접 추가"}
                              </Button>
                            </form>
                          </Form>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <AlertDialog open={duplicateDialogOpen} onOpenChange={setDuplicateDialogOpen}>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>중복된 과목이 있습니다</AlertDialogTitle>
                      <AlertDialogDescription>
                        "{pendingSubjectData?.name}" 과목이 이미 존재합니다. 기존 과목을 삭제하고 새로운 교육과정 데이터로 교체하시겠습니까?
                        <br /><br />
                        <span className="text-destructive font-medium">주의: 기존 과목의 모든 주차별 학습 내용, 시간표, 할 일, 학습 기록이 삭제됩니다.</span>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel 
                        onClick={() => {
                          setDuplicateDialogOpen(false);
                          setPendingSubjectData(null);
                          setExistingSubjectId(null);
                        }}
                        data-testid="button-cancel-replace"
                      >
                        취소
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          if (existingSubjectId && pendingSubjectData) {
                            replaceSubjectMutation.mutate({ 
                              existingId: existingSubjectId, 
                              data: pendingSubjectData 
                            });
                          }
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        data-testid="button-confirm-replace"
                      >
                        교체하기
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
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
