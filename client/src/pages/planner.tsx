import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useNotification } from "@/hooks/use-notification";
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
import { insertStudyTodoSchema, insertStudyRecordSchema } from "@shared/schema";
import { z } from "zod";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  BookOpen, 
  Calendar,
  CalendarDays,
  Calendar as CalendarIcon, 
  CheckSquare, 
  ClipboardList, 
  Plus, 
  Trash2,
  Clock,
  Search,
  GraduationCap,
  Sparkles,
  Target,
  Timer,
  Brain,
  RefreshCw,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  FileText,
  Award,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  BarChart3,
  BookMarked,
  Flame,
  X,
  Loader2,
  Download,
  FileSpreadsheet,
  CalendarPlus,
  Bell,
  BellOff,
  Volume2,
  VolumeX
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HIGH_SCHOOL_CURRICULUM, type CurriculumSubject } from "@/data/high-school-curriculum";
import { getSubjectsBySchoolLevel, getGradeOptions, type SchoolSubject } from "@/data/school-curriculum";
import { 
  STUDY_METHODS, 
  STRATEGY_LEVELS, 
  STRATEGY_NAMES, 
  LEARNING_STYLE_NAMES,
  getStudyMethods,
  getLevelName,
  determinePrimaryLearningStyle,
  type LearningStyleType,
  type StrategyType,
  type StrategyLevel,
} from "@/data/learning-strategies";
import type { Subject, Timetable, StudyTodo, StudyRecord, TimeBlock, DailyPlan, Reflection, ReviewSchedule, StrategyProgress, UserTestResult, MetacognitionCheck, WeeklyContent, UserSettings } from "@shared/schema";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";

const DAYS = ["월", "화", "수", "목", "금"];
const COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"];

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
  const [todoDialogOpen, setTodoDialogOpen] = useState(false);
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState<string>("2025-1");
  const [selectedSubjects, setSelectedSubjects] = useState<Set<string>>(new Set());
  const [selectedTodos, setSelectedTodos] = useState<Set<string>>(new Set());
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [subjectSelectMode, setSubjectSelectMode] = useState(false);
  const [todoSelectMode, setTodoSelectMode] = useState(false);
  const [recordSelectMode, setRecordSelectMode] = useState(false);
  const [deleteSubjectsDialogOpen, setDeleteSubjectsDialogOpen] = useState(false);
  const [deleteTodosDialogOpen, setDeleteTodosDialogOpen] = useState(false);
  const [deleteRecordsDialogOpen, setDeleteRecordsDialogOpen] = useState(false);
  const [deleteSingleTodoDialogOpen, setDeleteSingleTodoDialogOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<string | null>(null);
  const [deleteSingleRecordDialogOpen, setDeleteSingleRecordDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
  const [confirmAddTodoDialogOpen, setConfirmAddTodoDialogOpen] = useState(false);
  const [confirmAddRecordDialogOpen, setConfirmAddRecordDialogOpen] = useState(false);
  const [pendingTodoData, setPendingTodoData] = useState<TodoFormData | null>(null);
  const [pendingRecordData, setPendingRecordData] = useState<RecordFormData | null>(null);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"pdf" | "csv" | "ics">("pdf");
  const [exportDataTypes, setExportDataTypes] = useState<string[]>(["timetable", "todos", "records", "calendar"]);
  const [isExporting, setIsExporting] = useState(false);
  const [resetPlannerDialogOpen, setResetPlannerDialogOpen] = useState(false);
  const [isResettingPlanner, setIsResettingPlanner] = useState(false);
  const [timetableEditMode, setTimetableEditMode] = useState(false);
  const [editingTimetableEntry, setEditingTimetableEntry] = useState<{day: number; period: number; subject: string; startTime: string; endTime: string} | null>(null);
  const [timetableDialogOpen, setTimetableDialogOpen] = useState(false);
  const [selectedSchoolLevel, setSelectedSchoolLevel] = useState<string>("");
  const [selectedGrade, setSelectedGrade] = useState<string>("");
  const [timetableStartTime, setTimetableStartTime] = useState("");
  const [timetableEndTime, setTimetableEndTime] = useState("");
  const [timetableSelectedSubject, setTimetableSelectedSubject] = useState("");
  const [timetableSubjectSearchQuery, setTimetableSubjectSearchQuery] = useState("");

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
      setDeleteSingleTodoDialogOpen(false);
      setTodoToDelete(null);
      toast({ title: "할 일이 삭제되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "할 일 삭제에 실패했습니다",
        variant: "destructive" 
      });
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
      setDeleteSingleRecordDialogOpen(false);
      setRecordToDelete(null);
      toast({ title: "학습 기록이 삭제되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "학습 기록 삭제에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const batchDeleteSubjectsMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await apiRequest("POST", "/api/subjects/batch-delete", { ids });
    },
    onSuccess: (_, deletedIds) => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      setSelectedSubjects(new Set());
      setSubjectSelectMode(false);
      setDeleteSubjectsDialogOpen(false);
      toast({ title: `${deletedIds.length}개 과목이 삭제되었습니다` });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "과목 삭제에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const batchDeleteTodosMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await apiRequest("POST", "/api/study-todos/batch-delete", { ids });
    },
    onSuccess: (_, deletedIds) => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      setSelectedTodos(new Set());
      setTodoSelectMode(false);
      setDeleteTodosDialogOpen(false);
      toast({ title: `${deletedIds.length}개 할 일이 삭제되었습니다` });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "할 일 삭제에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const batchDeleteRecordsMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await apiRequest("POST", "/api/study-records/batch-delete", { ids });
    },
    onSuccess: (_, deletedIds) => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      setSelectedRecords(new Set());
      setRecordSelectMode(false);
      setDeleteRecordsDialogOpen(false);
      toast({ title: `${deletedIds.length}개 학습 기록이 삭제되었습니다` });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "학습 기록 삭제에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const resetPlannerMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/reset-planner", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      setResetPlannerDialogOpen(false);
      setIsResettingPlanner(false);
      toast({ title: "플래너가 초기화되었습니다" });
    },
    onError: (error: Error) => {
      setIsResettingPlanner(false);
      toast({ 
        title: "초기화 실패", 
        description: error.message || "플래너 초기화에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const createTimetableEntryMutation = useMutation({
    mutationFn: async (data: { subjectId: string; dayOfWeek: number; period: number; startTime: string; endTime: string }) => {
      return await apiRequest("POST", "/api/timetable", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      setTimetableDialogOpen(false);
      setEditingTimetableEntry(null);
      setTimetableStartTime("");
      setTimetableEndTime("");
      setTimetableSelectedSubject("");
      toast({ title: "시간표가 업데이트되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "시간표 업데이트 실패", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const deleteTimetableEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/timetable/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      toast({ title: "시간표 항목이 삭제되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const handleResetPlanner = () => {
    setIsResettingPlanner(true);
    resetPlannerMutation.mutate();
  };

  const getDefaultTimeForPeriod = (period: number) => {
    const times: Record<number, {start: string; end: string}> = {
      1: { start: "09:00", end: "09:45" },
      2: { start: "09:55", end: "10:40" },
      3: { start: "10:50", end: "11:35" },
      4: { start: "11:45", end: "12:30" },
      5: { start: "13:30", end: "14:15" },
      6: { start: "14:25", end: "15:10" },
      7: { start: "15:20", end: "16:05" },
      8: { start: "16:15", end: "17:00" },
      9: { start: "17:10", end: "17:55" },
    };
    return times[period] || { start: "09:00", end: "09:45" };
  };

  const handleTimetableClick = (dayIndex: number, period: number) => {
    if (!timetableEditMode) return;
    const entry = timetable.find(t => t.dayOfWeek === dayIndex && t.period === period);
    const defaultTime = getDefaultTimeForPeriod(period);
    setEditingTimetableEntry({
      day: dayIndex,
      period: period,
      subject: entry?.subjectId || "",
      startTime: entry?.startTime || defaultTime.start,
      endTime: entry?.endTime || defaultTime.end
    });
    setTimetableStartTime(entry?.startTime || defaultTime.start);
    setTimetableEndTime(entry?.endTime || defaultTime.end);
    setTimetableSelectedSubject(entry?.subjectId || "");
    setTimetableSubjectSearchQuery("");
    setTimetableDialogOpen(true);
  };

  const filteredSubjectsForTimetable = useMemo(() => {
    if (!timetableSubjectSearchQuery.trim()) return subjects;
    const query = timetableSubjectSearchQuery.toLowerCase();
    return subjects.filter(subject => 
      subject.name.toLowerCase().includes(query)
    );
  }, [subjects, timetableSubjectSearchQuery]);

  const handleSaveTimetableEntry = () => {
    if (!editingTimetableEntry || !timetableSelectedSubject) return;
    if (!timetableStartTime || !timetableEndTime) {
      toast({ title: "시작 시간과 종료 시간을 입력해주세요", variant: "destructive" });
      return;
    }
    const existingEntry = timetable.find(
      t => t.dayOfWeek === editingTimetableEntry.day && t.period === editingTimetableEntry.period
    );
    if (existingEntry) {
      deleteTimetableEntryMutation.mutate(existingEntry.id, {
        onSuccess: () => {
          createTimetableEntryMutation.mutate({
            subjectId: timetableSelectedSubject,
            dayOfWeek: editingTimetableEntry.day,
            period: editingTimetableEntry.period,
            startTime: timetableStartTime,
            endTime: timetableEndTime
          });
        }
      });
    } else {
      createTimetableEntryMutation.mutate({
        subjectId: timetableSelectedSubject,
        dayOfWeek: editingTimetableEntry.day,
        period: editingTimetableEntry.period,
        startTime: timetableStartTime,
        endTime: timetableEndTime
      });
    }
  };

  const toggleSubjectSelection = (id: string) => {
    const newSelection = new Set(selectedSubjects);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedSubjects(newSelection);
  };

  const toggleTodoSelection = (id: string) => {
    const newSelection = new Set(selectedTodos);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedTodos(newSelection);
  };

  const selectAllSubjects = () => {
    if (selectedSubjects.size === subjects.length) {
      setSelectedSubjects(new Set());
    } else {
      setSelectedSubjects(new Set(subjects.map(s => s.id)));
    }
  };

  const selectAllTodos = () => {
    if (selectedTodos.size === todos.length) {
      setSelectedTodos(new Set());
    } else {
      setSelectedTodos(new Set(todos.map(t => t.id)));
    }
  };

  const toggleRecordSelection = (id: string) => {
    const newSelection = new Set(selectedRecords);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedRecords(newSelection);
  };

  const selectAllRecords = () => {
    if (selectedRecords.size === records.length) {
      setSelectedRecords(new Set());
    } else {
      setSelectedRecords(new Set(records.map(r => r.id)));
    }
  };

  const handleToggleTodo = (todo: StudyTodo) => {
    updateTodoMutation.mutate({
      id: todo.id,
      data: {
        isCompleted: todo.isCompleted ? 0 : 1,
        completedAt: todo.isCompleted ? null : new Date().toISOString(),
      },
    });
  };

  const handleExport = async () => {
    if (exportDataTypes.length === 0) {
      toast({ title: "내보낼 데이터를 선택해주세요", variant: "destructive" });
      return;
    }

    setIsExporting(true);
    try {
      let url = "";
      let filename = "";
      const now = new Date().toISOString().split("T")[0];

      if (exportFormat === "pdf") {
        url = `/api/export/pdf?includeTypes=${exportDataTypes.join(",")}`;
        filename = `planner_${now}.pdf`;
      } else if (exportFormat === "csv") {
        url = `/api/export/csv?dataType=${exportDataTypes.length === 4 ? "all" : exportDataTypes.join(",")}`;
        filename = `planner_${now}.csv`;
      } else if (exportFormat === "ics") {
        url = `/api/export/ics?dataType=${exportDataTypes.length === 4 ? "all" : exportDataTypes.join(",")}`;
        filename = `planner_${now}.ics`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "내보내기 실패");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);

      setExportDialogOpen(false);
      toast({ title: "내보내기가 완료되었습니다" });
    } catch (error) {
      toast({ 
        title: "내보내기 실패", 
        description: error instanceof Error ? error.message : "알 수 없는 오류",
        variant: "destructive" 
      });
    } finally {
      setIsExporting(false);
    }
  };

  const toggleExportDataType = (type: string) => {
    if (exportDataTypes.includes(type)) {
      setExportDataTypes(exportDataTypes.filter(t => t !== type));
    } else {
      setExportDataTypes([...exportDataTypes, type]);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-title">플래너</h1>
          <p className="text-muted-foreground text-base">학습 계획을 세우고 관리하세요</p>
        </div>
        <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" data-testid="button-export">
              <Download className="h-4 w-4 mr-2" />
              내보내기
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>플래너 내보내기</DialogTitle>
              <DialogDescription>플래너 데이터를 파일로 내보냅니다</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>파일 형식</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant={exportFormat === "pdf" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setExportFormat("pdf")}
                    data-testid="button-format-pdf"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    PDF
                  </Button>
                  <Button
                    variant={exportFormat === "csv" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setExportFormat("csv")}
                    data-testid="button-format-csv"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    CSV
                  </Button>
                  <Button
                    variant={exportFormat === "ics" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setExportFormat("ics")}
                    data-testid="button-format-ics"
                  >
                    <CalendarPlus className="h-4 w-4 mr-2" />
                    ICS
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>내보낼 데이터</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div 
                    className={`flex items-center gap-2 p-3 border rounded-md cursor-pointer ${exportDataTypes.includes("timetable") ? "border-primary bg-primary/5" : ""}`}
                    onClick={() => toggleExportDataType("timetable")}
                    data-testid="checkbox-export-timetable"
                  >
                    <Checkbox checked={exportDataTypes.includes("timetable")} />
                    <span className="text-sm">시간표</span>
                  </div>
                  <div 
                    className={`flex items-center gap-2 p-3 border rounded-md cursor-pointer ${exportDataTypes.includes("todos") ? "border-primary bg-primary/5" : ""}`}
                    onClick={() => toggleExportDataType("todos")}
                    data-testid="checkbox-export-todos"
                  >
                    <Checkbox checked={exportDataTypes.includes("todos")} />
                    <span className="text-sm">할 일</span>
                  </div>
                  <div 
                    className={`flex items-center gap-2 p-3 border rounded-md cursor-pointer ${exportDataTypes.includes("records") ? "border-primary bg-primary/5" : ""}`}
                    onClick={() => toggleExportDataType("records")}
                    data-testid="checkbox-export-records"
                  >
                    <Checkbox checked={exportDataTypes.includes("records")} />
                    <span className="text-sm">학습 기록</span>
                  </div>
                  <div 
                    className={`flex items-center gap-2 p-3 border rounded-md cursor-pointer ${exportDataTypes.includes("calendar") ? "border-primary bg-primary/5" : ""}`}
                    onClick={() => toggleExportDataType("calendar")}
                    data-testid="checkbox-export-calendar"
                  >
                    <Checkbox checked={exportDataTypes.includes("calendar")} />
                    <span className="text-sm">캘린더 일정</span>
                  </div>
                </div>
              </div>
              {exportFormat === "ics" && (
                <p className="text-sm text-muted-foreground">
                  ICS 파일은 Google Calendar, Apple Calendar 등에서 가져올 수 있습니다.
                </p>
              )}
              {exportFormat === "pdf" && (
                <p className="text-sm text-muted-foreground">
                  PDF 파일로 플래너 요약을 출력할 수 있습니다.
                </p>
              )}
              {exportFormat === "csv" && (
                <p className="text-sm text-muted-foreground">
                  CSV 파일은 Excel이나 Google Sheets에서 열 수 있습니다.
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setExportDialogOpen(false)} data-testid="button-cancel-export">
                취소
              </Button>
              <Button 
                onClick={handleExport} 
                disabled={isExporting || exportDataTypes.length === 0}
                data-testid="button-confirm-export"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    내보내는 중...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    내보내기
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="subjects" className="space-y-6">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="subjects" data-testid="tab-subjects">
            <BookOpen className="h-4 w-4 mr-2" />
            과목
          </TabsTrigger>
          <TabsTrigger value="daily-plan" data-testid="tab-daily-plan">
            <Target className="h-4 w-4 mr-2" />
            일일
          </TabsTrigger>
          <TabsTrigger value="weekly-plan" data-testid="tab-weekly-plan">
            <Calendar className="h-4 w-4 mr-2" />
            주간
          </TabsTrigger>
          <TabsTrigger value="monthly-plan" data-testid="tab-monthly-plan">
            <CalendarDays className="h-4 w-4 mr-2" />
            월간
          </TabsTrigger>
          <TabsTrigger value="midterm-plan" data-testid="tab-midterm-plan">
            <FileText className="h-4 w-4 mr-2" />
            중간고사
          </TabsTrigger>
          <TabsTrigger value="final-plan" data-testid="tab-final-plan">
            <Award className="h-4 w-4 mr-2" />
            기말고사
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
          <TabsTrigger value="metacognition" data-testid="tab-metacognition">
            <Brain className="h-4 w-4 mr-2" />
            메타인지
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subjects" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle>과목 목록</CardTitle>
                  <CardDescription>학습할 과목을 확인하세요. 과목 추가 및 관리는 설정에서 할 수 있습니다.</CardDescription>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {subjects.length > 0 && (
                    <>
                      {subjectSelectMode ? (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={selectAllSubjects}
                            data-testid="button-select-all-subjects"
                          >
                            {selectedSubjects.size === subjects.length ? "전체 해제" : "전체 선택"}
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            disabled={selectedSubjects.size === 0}
                            onClick={() => setDeleteSubjectsDialogOpen(true)}
                            data-testid="button-delete-selected-subjects"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            선택 삭제 ({selectedSubjects.size})
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setSubjectSelectMode(false);
                              setSelectedSubjects(new Set());
                            }}
                            data-testid="button-cancel-select-subjects"
                          >
                            <X className="h-4 w-4 mr-2" />
                            취소
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSubjectSelectMode(true)}
                          data-testid="button-select-mode-subjects"
                        >
                          <CheckSquare className="h-4 w-4 mr-2" />
                          선택 삭제
                        </Button>
                      )}
                    </>
                  )}
                  <Button variant="outline" onClick={() => navigate("/settings")} data-testid="button-go-to-settings">
                    <GraduationCap className="h-4 w-4 mr-2" />
                    설정에서 과목 관리
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {subjects.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">등록된 과목이 없습니다</p>
                    <Button variant="outline" onClick={() => navigate("/settings")} data-testid="button-add-subject-link">
                      <Plus className="h-4 w-4 mr-2" />
                      설정에서 과목 추가하기
                    </Button>
                  </div>
                ) : (
                  subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className={`flex items-center justify-between p-4 border rounded-lg ${subjectSelectMode ? '' : 'hover-elevate cursor-pointer'} ${selectedSubjects.has(subject.id) ? 'border-primary bg-primary/5' : ''}`}
                      data-testid={`subject-${subject.id}`}
                      onClick={() => {
                        if (subjectSelectMode) {
                          toggleSubjectSelection(subject.id);
                        } else {
                          navigate(`/planner/subject/${subject.id}`);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {subjectSelectMode && (
                          <Checkbox 
                            checked={selectedSubjects.has(subject.id)}
                            onCheckedChange={() => toggleSubjectSelection(subject.id)}
                            data-testid={`checkbox-subject-${subject.id}`}
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        {subject.color && (
                          <div className="h-4 w-4 rounded-full" style={{ backgroundColor: subject.color }} />
                        )}
                        <span className="font-medium">{subject.name}</span>
                      </div>
                      {!subjectSelectMode && <Badge variant="secondary">클릭하여 상세보기</Badge>}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <AlertDialog open={deleteSubjectsDialogOpen} onOpenChange={(open) => !batchDeleteSubjectsMutation.isPending && setDeleteSubjectsDialogOpen(open)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>선택한 과목을 삭제하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  {selectedSubjects.size}개의 과목이 삭제됩니다. 관련된 할 일과 학습 기록도 함께 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-delete-subjects">취소</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => batchDeleteSubjectsMutation.mutate(Array.from(selectedSubjects))}
                  disabled={batchDeleteSubjectsMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete-subjects"
                >
                  {batchDeleteSubjectsMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
                  ) : (
                    "삭제"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

        </TabsContent>

        <TabsContent value="daily-plan" className="space-y-4">
          <DailyPlanTab subjects={subjects} />
        </TabsContent>

        <TabsContent value="weekly-plan" className="space-y-4">
          <WeeklyPlanTab subjects={subjects} />
        </TabsContent>

        <TabsContent value="monthly-plan" className="space-y-4">
          <MonthlyPlanTab subjects={subjects} />
        </TabsContent>

        <TabsContent value="midterm-plan" className="space-y-4">
          <ExamPlanTab subjects={subjects} examType="midterm" />
        </TabsContent>

        <TabsContent value="final-plan" className="space-y-4">
          <ExamPlanTab subjects={subjects} examType="final" />
        </TabsContent>

        <TabsContent value="timetable" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle>시간표</CardTitle>
                  <CardDescription>주간 시간표를 직접 편집하세요</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={timetableEditMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTimetableEditMode(!timetableEditMode)}
                    data-testid="button-toggle-timetable-edit"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    {timetableEditMode ? "편집 완료" : "편집 모드"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {subjects.length === 0 ? (
                <div className="text-muted-foreground text-center py-8">
                  먼저 과목을 추가해주세요
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        <th className="border p-2 bg-muted/50 w-16">교시</th>
                        {DAYS.map((day) => (
                          <th key={day} className="border p-2 bg-muted/50">
                            {day}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((period) => (
                        <tr key={period}>
                          <td className="border p-2 text-center font-medium bg-muted/30">
                            {period}교시
                          </td>
                          {DAYS.map((_, dayIndex) => {
                            const entry = timetable.find(
                              (t) => t.dayOfWeek === dayIndex && t.period === period
                            );
                            const subject = entry
                              ? subjects.find((s) => s.id === entry.subjectId)
                              : null;
                            return (
                              <td
                                key={dayIndex}
                                className={`border p-2 text-center ${
                                  timetableEditMode
                                    ? "cursor-pointer hover-elevate"
                                    : ""
                                }`}
                                onClick={() => handleTimetableClick(dayIndex, period)}
                                style={{
                                  backgroundColor: subject?.color
                                    ? `${subject.color}20`
                                    : undefined,
                                }}
                                data-testid={`timetable-cell-${dayIndex}-${period}`}
                              >
                                {subject ? (
                                  <span
                                    className="text-sm font-medium"
                                    style={{ color: subject.color || undefined }}
                                  >
                                    {subject.name}
                                  </span>
                                ) : timetableEditMode ? (
                                  <span className="text-muted-foreground text-xs">
                                    클릭하여 추가
                                  </span>
                                ) : null}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <Dialog open={timetableDialogOpen} onOpenChange={setTimetableDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingTimetableEntry
                    ? `${DAYS[editingTimetableEntry.day]}요일 ${editingTimetableEntry.period}교시`
                    : "시간표 편집"}
                </DialogTitle>
                <DialogDescription>과목과 시간을 설정하세요</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">과목 검색</Label>
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="과목명 검색..."
                      value={timetableSubjectSearchQuery}
                      onChange={(e) => setTimetableSubjectSearchQuery(e.target.value)}
                      className="pl-9"
                      data-testid="input-timetable-subject-search"
                    />
                  </div>
                  <div className="grid gap-2 max-h-48 overflow-y-auto">
                    {filteredSubjectsForTimetable.length === 0 ? (
                      <div className="text-sm text-muted-foreground text-center py-4">
                        검색 결과가 없습니다
                      </div>
                    ) : (
                      filteredSubjectsForTimetable.map((subject) => (
                        <Button
                          key={subject.id}
                          variant={timetableSelectedSubject === subject.id ? "default" : "outline"}
                          className="justify-start"
                          onClick={() => setTimetableSelectedSubject(subject.id)}
                          data-testid={`button-select-subject-${subject.id}`}
                        >
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: subject.color || undefined }}
                          />
                          {subject.name}
                        </Button>
                      ))
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium mb-2 block">시작 시간</Label>
                    <Input
                      type="time"
                      value={timetableStartTime}
                      onChange={(e) => setTimetableStartTime(e.target.value)}
                      data-testid="input-timetable-start-time"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium mb-2 block">종료 시간</Label>
                    <Input
                      type="time"
                      value={timetableEndTime}
                      onChange={(e) => setTimetableEndTime(e.target.value)}
                      data-testid="input-timetable-end-time"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleSaveTimetableEntry}
                    disabled={!timetableSelectedSubject || createTimetableEntryMutation.isPending}
                    className="flex-1"
                    data-testid="button-save-timetable-entry"
                  >
                    {createTimetableEntryMutation.isPending ? "저장 중..." : "저장"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (editingTimetableEntry) {
                        const existingEntry = timetable.find(
                          (t) =>
                            t.dayOfWeek === editingTimetableEntry.day &&
                            t.period === editingTimetableEntry.period
                        );
                        if (existingEntry) {
                          deleteTimetableEntryMutation.mutate(existingEntry.id);
                        }
                        setTimetableDialogOpen(false);
                        setEditingTimetableEntry(null);
                        setTimetableStartTime("");
                        setTimetableEndTime("");
                        setTimetableSelectedSubject("");
                        setTimetableSubjectSearchQuery("");
                      }
                    }}
                    data-testid="button-clear-timetable-entry"
                  >
                    <X className="h-4 w-4 mr-2" />
                    비우기
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="todos" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle>할 일</CardTitle>
                  <CardDescription>학습 할 일을 관리하세요</CardDescription>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {todos.length > 0 && (
                    <>
                      {todoSelectMode ? (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={selectAllTodos}
                            data-testid="button-select-all-todos"
                          >
                            {selectedTodos.size === todos.length ? "전체 해제" : "전체 선택"}
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            disabled={selectedTodos.size === 0}
                            onClick={() => setDeleteTodosDialogOpen(true)}
                            data-testid="button-delete-selected-todos"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            선택 삭제 ({selectedTodos.size})
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setTodoSelectMode(false);
                              setSelectedTodos(new Set());
                            }}
                            data-testid="button-cancel-select-todos"
                          >
                            <X className="h-4 w-4 mr-2" />
                            취소
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setTodoSelectMode(true)}
                          data-testid="button-select-mode-todos"
                        >
                          <CheckSquare className="h-4 w-4 mr-2" />
                          선택 삭제
                        </Button>
                      )}
                    </>
                  )}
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
                      className={`flex items-center justify-between p-4 border rounded-lg ${selectedTodos.has(todo.id) ? 'border-primary bg-primary/5' : ''}`}
                      data-testid={`todo-${todo.id}`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {todoSelectMode ? (
                          <Checkbox 
                            checked={selectedTodos.has(todo.id)}
                            onCheckedChange={() => toggleTodoSelection(todo.id)}
                            data-testid={`checkbox-select-todo-${todo.id}`}
                          />
                        ) : (
                          <Checkbox
                            checked={!!todo.isCompleted}
                            onCheckedChange={() => handleToggleTodo(todo)}
                            data-testid={`checkbox-complete-todo-${todo.id}`}
                          />
                        )}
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
                      {!todoSelectMode && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setTodoToDelete(todo.id);
                            setDeleteSingleTodoDialogOpen(true);
                          }}
                          data-testid={`button-delete-todo-${todo.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <AlertDialog open={deleteTodosDialogOpen} onOpenChange={(open) => !batchDeleteTodosMutation.isPending && setDeleteTodosDialogOpen(open)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>선택한 할 일을 삭제하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  {selectedTodos.size}개의 할 일이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-delete-todos">취소</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => batchDeleteTodosMutation.mutate(Array.from(selectedTodos))}
                  disabled={batchDeleteTodosMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete-todos"
                >
                  {batchDeleteTodosMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
                  ) : (
                    "삭제"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={deleteSingleTodoDialogOpen} onOpenChange={(open) => !deleteTodoMutation.isPending && setDeleteSingleTodoDialogOpen(open)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>할 일을 삭제하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  이 할 일이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel 
                  data-testid="button-cancel-delete-single-todo"
                  onClick={() => setTodoToDelete(null)}
                >
                  취소
                </AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => {
                    if (todoToDelete) {
                      deleteTodoMutation.mutate(todoToDelete);
                    }
                  }}
                  disabled={deleteTodoMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete-single-todo"
                >
                  {deleteTodoMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
                  ) : (
                    "삭제"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle>학습 기록</CardTitle>
                  <CardDescription>학습 시간을 기록하고 관리하세요</CardDescription>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {recordSelectMode ? (
                    <>
                      <Button variant="outline" size="sm" onClick={selectAllRecords} data-testid="button-select-all-records">
                        {selectedRecords.size === records.length ? "전체 해제" : "전체 선택"}
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        disabled={selectedRecords.size === 0}
                        onClick={() => setDeleteRecordsDialogOpen(true)}
                        data-testid="button-delete-selected-records"
                      >
                        선택 삭제 ({selectedRecords.size})
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { setRecordSelectMode(false); setSelectedRecords(new Set()); }} data-testid="button-cancel-record-select">
                        취소
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" size="sm" onClick={() => setRecordSelectMode(true)} data-testid="button-record-select-mode">
                        선택
                      </Button>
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
              </>
            )}
          </div>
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
                        className={`flex items-center justify-between p-4 border rounded-lg ${selectedRecords.has(record.id) ? 'border-primary bg-primary/5' : ''}`}
                        data-testid={`record-${record.id}`}
                      >
                        {recordSelectMode && (
                          <Checkbox
                            checked={selectedRecords.has(record.id)}
                            onCheckedChange={() => toggleRecordSelection(record.id)}
                            className="mr-4"
                            data-testid={`checkbox-record-${record.id}`}
                          />
                        )}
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
                        {!recordSelectMode && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setRecordToDelete(record.id);
                              setDeleteSingleRecordDialogOpen(true);
                            }}
                            data-testid={`button-delete-record-${record.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          <AlertDialog open={deleteSingleRecordDialogOpen} onOpenChange={(open) => !deleteRecordMutation.isPending && setDeleteSingleRecordDialogOpen(open)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>학습 기록을 삭제하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  이 학습 기록이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel 
                  data-testid="button-cancel-delete-single-record"
                  onClick={() => setRecordToDelete(null)}
                >
                  취소
                </AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => {
                    if (recordToDelete) {
                      deleteRecordMutation.mutate(recordToDelete);
                    }
                  }}
                  disabled={deleteRecordMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete-single-record"
                >
                  {deleteRecordMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
                  ) : (
                    "삭제"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={deleteRecordsDialogOpen} onOpenChange={(open) => !batchDeleteRecordsMutation.isPending && setDeleteRecordsDialogOpen(open)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>선택한 학습 기록을 삭제하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  {selectedRecords.size}개의 학습 기록이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-delete-records">취소</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => batchDeleteRecordsMutation.mutate(Array.from(selectedRecords))}
                  disabled={batchDeleteRecordsMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete-records"
                >
                  {batchDeleteRecordsMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
                  ) : (
                    "삭제"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>
        
        <TabsContent value="metacognition" className="space-y-4">
          <MetacognitionTab subjects={subjects} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MetacognitionTab({ subjects }: { subjects: Subject[] }) {
  const { toast } = useToast();
  const [addCheckOpen, setAddCheckOpen] = useState(false);
  const [verifyCheckOpen, setVerifyCheckOpen] = useState(false);
  const [questionsDialogOpen, setQuestionsDialogOpen] = useState(false);
  const [selectedCheck, setSelectedCheck] = useState<MetacognitionCheck | null>(null);
  const [conceptName, setConceptName] = useState("");
  const [chapter, setChapter] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [predictedScore, setPredictedScore] = useState(3);
  const [checkType, setCheckType] = useState("self-check");
  const [studyMethod, setStudyMethod] = useState("");
  const [chapterOpen, setChapterOpen] = useState(false);
  const [conceptOpen, setConceptOpen] = useState(false);
  const [deleteCheckDialogOpen, setDeleteCheckDialogOpen] = useState(false);
  const [checkToDelete, setCheckToDelete] = useState<string | null>(null);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);

  const curriculumOptions = useMemo(() => {
    const chapters: { value: string; label: string; subject: string }[] = [];
    const concepts: { value: string; label: string; chapter: string; subject: string }[] = [];
    
    HIGH_SCHOOL_CURRICULUM.forEach(subject => {
      subject.semesters.forEach(semester => {
        semester.weeks.forEach(week => {
          const chapterValue = `${week.week}주차: ${week.title}`;
          if (!chapters.find(c => c.value === chapterValue && c.subject === subject.name)) {
            chapters.push({
              value: chapterValue,
              label: chapterValue,
              subject: subject.name
            });
          }
          
          const conceptValue = week.content.split('.')[0].trim();
          if (conceptValue && !concepts.find(c => c.value === conceptValue && c.subject === subject.name)) {
            concepts.push({
              value: conceptValue,
              label: conceptValue,
              chapter: chapterValue,
              subject: subject.name
            });
          }
        });
      });
    });
    
    return { chapters, concepts };
  }, []);

  const getFilteredChapters = (subjectName: string | undefined) => {
    if (!subjectName) return curriculumOptions.chapters;
    return curriculumOptions.chapters.filter(c => c.subject === subjectName);
  };

  const getFilteredConcepts = (subjectName: string | undefined, chapterValue: string | undefined) => {
    let filtered = curriculumOptions.concepts;
    if (subjectName) {
      filtered = filtered.filter(c => c.subject === subjectName);
    }
    if (chapterValue) {
      filtered = filtered.filter(c => c.chapter === chapterValue);
    }
    return filtered;
  };

  const selectedSubjectName = subjects.find(s => s.id === selectedSubjectId)?.name;

  const { data: metacognitionChecks = [], isLoading } = useQuery<MetacognitionCheck[]>({
    queryKey: ["/api/metacognition-checks"],
  });

  const generateMutation = useMutation({
    mutationFn: async ({ subjectIds, conceptCount }: { subjectIds?: string[], conceptCount?: number }) => {
      const res = await apiRequest("POST", "/api/metacognition-checks/generate", { 
        subjectIds, 
        conceptCount: conceptCount || 2 
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/metacognition-checks"] });
      setGenerateDialogOpen(false);
      toast({ title: data.message || "메타인지 개념이 자동 생성되었습니다" });
    },
    onError: (error: any) => {
      toast({ title: error.message || "자동 생성 실패", variant: "destructive" });
    },
  });

  const createCheckMutation = useMutation({
    mutationFn: async (data: {
      conceptName: string;
      chapter?: string;
      subjectId?: string;
      predictedScore: number;
      checkType: string;
      studyMethod?: string;
    }) => {
      const res = await apiRequest("POST", "/api/metacognition-checks", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/metacognition-checks"] });
      setAddCheckOpen(false);
      resetForm();
      toast({ title: "메타인지 체크가 추가되었습니다" });
    },
    onError: () => {
      toast({ title: "추가 실패", variant: "destructive" });
    },
  });

  const verifyCheckMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<MetacognitionCheck> }) => {
      const res = await apiRequest("PATCH", `/api/metacognition-checks/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/metacognition-checks"] });
      setVerifyCheckOpen(false);
      setSelectedCheck(null);
      toast({ title: "확인 결과가 저장되었습니다" });
    },
    onError: () => {
      toast({ title: "저장 실패", variant: "destructive" });
    },
  });

  const deleteCheckMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/metacognition-checks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/metacognition-checks"] });
      setDeleteCheckDialogOpen(false);
      setCheckToDelete(null);
      toast({ title: "삭제되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "메타인지 기록 삭제에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const resetForm = () => {
    setConceptName("");
    setChapter("");
    setSelectedSubjectId("");
    setPredictedScore(3);
    setCheckType("self-check");
    setStudyMethod("");
  };

  const getConfidenceLabel = (score: number) => {
    const labels = ["전혀 모름", "조금 알음", "보통", "잘 알음", "완벽히 이해"];
    return labels[score - 1] || "";
  };

  const getAccuracyColor = (predicted: number, actual: number | null) => {
    if (actual === null) return "text-muted-foreground";
    const diff = Math.abs(predicted - actual);
    if (diff === 0) return "text-green-600";
    if (diff === 1) return "text-amber-600";
    return "text-red-600";
  };

  const getAccuracyLabel = (predicted: number, actual: number | null) => {
    if (actual === null) return "확인 필요";
    const diff = Math.abs(predicted - actual);
    if (diff === 0) return "정확한 예측";
    if (diff === 1) return "거의 정확";
    if (predicted > actual) return "과대평가";
    return "과소평가";
  };

  const pendingChecks = metacognitionChecks.filter(c => c.isVerified === 0);
  const verifiedChecks = metacognitionChecks.filter(c => c.isVerified === 1);

  const calculateCalibrationScore = () => {
    if (verifiedChecks.length === 0) return null;
    const accurateCount = verifiedChecks.filter(c => 
      c.actualScore !== null && Math.abs(c.predictedScore - c.actualScore) <= 1
    ).length;
    return Math.round((accurateCount / verifiedChecks.length) * 100);
  };

  const calibrationScore = calculateCalibrationScore();

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">총 체크 수</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{metacognitionChecks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">확인 대기</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-600">{pendingChecks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">확인 완료</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{verifiedChecks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">예측 정확도</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${calibrationScore !== null && calibrationScore >= 70 ? "text-green-600" : calibrationScore !== null && calibrationScore >= 50 ? "text-amber-600" : "text-muted-foreground"}`}>
              {calibrationScore !== null ? `${calibrationScore}%` : "-"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                메타인지 플래너
              </CardTitle>
              <CardDescription>개념별 이해도를 예측하고 실제로 확인해보세요</CardDescription>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setGenerateDialogOpen(true)}
                disabled={subjects.length === 0}
                data-testid="button-generate-metacognition"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                자동 생성
              </Button>
              <Dialog open={addCheckOpen} onOpenChange={setAddCheckOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-metacognition">
                    <Plus className="h-4 w-4 mr-2" />
                    개념 추가
                  </Button>
                </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>새 개념 추가</DialogTitle>
                  <DialogDescription>학습한 개념을 추가하고 자신감을 평가하세요</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>과목</Label>
                    <Select value={selectedSubjectId} onValueChange={setSelectedSubjectId}>
                      <SelectTrigger data-testid="select-metacognition-subject">
                        <SelectValue placeholder="과목 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">과목 없음</SelectItem>
                        {subjects.map((subject) => (
                          <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>단원/챕터</Label>
                    <div className="flex gap-2">
                      <Input
                        value={chapter}
                        onChange={(e) => setChapter(e.target.value)}
                        placeholder="단원명을 직접 입력..."
                        className="flex-1"
                        data-testid="input-metacognition-chapter"
                      />
                      <Popover open={chapterOpen} onOpenChange={setChapterOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            type="button"
                            data-testid="button-search-chapter"
                          >
                            <Search className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-0" align="end">
                          <Command>
                            <CommandInput 
                              placeholder="단원 검색..." 
                              data-testid="input-metacognition-chapter-search"
                            />
                            <CommandList>
                              <CommandEmpty>
                                <div className="p-2 text-sm text-muted-foreground">
                                  검색 결과가 없습니다.
                                </div>
                              </CommandEmpty>
                              <CommandGroup heading={selectedSubjectName || "전체 과목"}>
                                {getFilteredChapters(selectedSubjectName).slice(0, 20).map((option) => (
                                  <CommandItem
                                    key={`${option.subject}-${option.value}`}
                                    value={option.value}
                                    onSelect={(value) => {
                                      setChapter(value);
                                      setChapterOpen(false);
                                    }}
                                    data-testid={`option-chapter-${option.value}`}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        chapter === option.value ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{option.label}</span>
                                      {!selectedSubjectName && (
                                        <span className="text-xs text-muted-foreground">{option.subject}</span>
                                      )}
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>개념명 *</Label>
                    <div className="flex gap-2">
                      <Input
                        value={conceptName}
                        onChange={(e) => setConceptName(e.target.value)}
                        placeholder="개념명을 직접 입력..."
                        className="flex-1"
                        data-testid="input-metacognition-concept"
                      />
                      <Popover open={conceptOpen} onOpenChange={setConceptOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            type="button"
                            data-testid="button-search-concept"
                          >
                            <Search className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-0" align="end">
                          <Command>
                            <CommandInput 
                              placeholder="개념 검색..." 
                              data-testid="input-metacognition-concept-search"
                            />
                            <CommandList>
                              <CommandEmpty>
                                <div className="p-2 text-sm text-muted-foreground">
                                  검색 결과가 없습니다.
                                </div>
                              </CommandEmpty>
                              <CommandGroup heading={chapter || selectedSubjectName || "전체"}>
                                {getFilteredConcepts(selectedSubjectName, chapter).slice(0, 20).map((option) => (
                                  <CommandItem
                                    key={`${option.subject}-${option.chapter}-${option.value}`}
                                    value={option.value}
                                    onSelect={(value) => {
                                      setConceptName(value);
                                      setConceptOpen(false);
                                    }}
                                    data-testid={`option-concept-${option.value}`}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        conceptName === option.value ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{option.label}</span>
                                      {!chapter && (
                                        <span className="text-xs text-muted-foreground">{option.chapter} · {option.subject}</span>
                                      )}
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <p className="text-xs text-muted-foreground">직접 입력하거나 🔍 버튼으로 검색하세요</p>
                  </div>
                  <div className="space-y-2">
                    <Label>체크 유형</Label>
                    <Select value={checkType} onValueChange={setCheckType}>
                      <SelectTrigger data-testid="select-metacognition-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="self-check">자기 점검</SelectItem>
                        <SelectItem value="quiz">퀴즈</SelectItem>
                        <SelectItem value="practice">연습 문제</SelectItem>
                        <SelectItem value="exam">시험</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>학습 방법</Label>
                    <Input
                      value={studyMethod}
                      onChange={(e) => setStudyMethod(e.target.value)}
                      placeholder="예: 교과서 읽기, 문제 풀기"
                      data-testid="input-metacognition-method"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label>나의 자신감 예측: {getConfidenceLabel(predictedScore)} ({predictedScore}/5)</Label>
                    <Slider
                      value={[predictedScore]}
                      onValueChange={(v) => setPredictedScore(v[0])}
                      min={1}
                      max={5}
                      step={1}
                      className="py-2"
                      data-testid="slider-metacognition-predicted"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>전혀 모름</span>
                      <span>완벽히 이해</span>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => createCheckMutation.mutate({
                      conceptName,
                      chapter: chapter || undefined,
                      subjectId: selectedSubjectId && selectedSubjectId !== "none" ? selectedSubjectId : undefined,
                      predictedScore,
                      checkType,
                      studyMethod: studyMethod || undefined,
                    })}
                    disabled={!conceptName || createCheckMutation.isPending}
                    data-testid="button-submit-metacognition"
                  >
                    {createCheckMutation.isPending ? "추가 중..." : "추가하기"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">로딩 중...</p>
          ) : metacognitionChecks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>아직 추가된 개념이 없습니다</p>
              <p className="text-sm mt-1">개념을 추가하고 자신감을 평가해보세요</p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingChecks.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                    확인 대기 중 ({pendingChecks.length})
                  </h3>
                  <div className="space-y-2">
                    {pendingChecks.map((check) => {
                      const subject = subjects.find(s => s.id === check.subjectId);
                      return (
                        <div
                          key={check.id}
                          className="flex items-center justify-between p-3 rounded-lg border hover-elevate cursor-pointer"
                          onClick={() => {
                            setSelectedCheck(check);
                            setVerifyCheckOpen(true);
                          }}
                          data-testid={`metacognition-check-${check.id}`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {subject && (
                                <Badge variant="outline" style={{ borderColor: subject.color || undefined, color: subject.color || undefined }}>
                                  {subject.name}
                                </Badge>
                              )}
                              {check.chapter && (
                                <Badge variant="secondary" className="text-xs">{check.chapter}</Badge>
                              )}
                            </div>
                            <p className="font-medium mt-1">{check.conceptName}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              예측: {getConfidenceLabel(check.predictedScore)} ({check.predictedScore}/5)
                              {check.studyMethod && ` · ${check.studyMethod}`}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {check.questions && (check.questions as any[]).length > 0 && (
                              <Button 
                                variant="secondary" 
                                size="sm" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCheck(check);
                                  setQuestionsDialogOpen(true);
                                }}
                                data-testid={`button-questions-${check.id}`}
                              >
                                <FileText className="h-4 w-4 mr-1" />
                                문제 풀기
                              </Button>
                            )}
                            <Button variant="outline" size="sm" data-testid={`button-verify-${check.id}`}>
                              확인하기
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {verifiedChecks.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    확인 완료 ({verifiedChecks.length})
                  </h3>
                  <div className="space-y-2">
                    {verifiedChecks.map((check) => {
                      const subject = subjects.find(s => s.id === check.subjectId);
                      return (
                        <div
                          key={check.id}
                          className="flex items-center justify-between p-3 rounded-lg border"
                          data-testid={`metacognition-verified-${check.id}`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {subject && (
                                <Badge variant="outline" style={{ borderColor: subject.color || undefined, color: subject.color || undefined }}>
                                  {subject.name}
                                </Badge>
                              )}
                              {check.chapter && (
                                <Badge variant="secondary" className="text-xs">{check.chapter}</Badge>
                              )}
                              <Badge className={getAccuracyColor(check.predictedScore, check.actualScore)}>
                                {getAccuracyLabel(check.predictedScore, check.actualScore)}
                              </Badge>
                            </div>
                            <p className="font-medium mt-1">{check.conceptName}</p>
                            <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                              <span>예측: {check.predictedScore}/5</span>
                              <span>실제: {check.actualScore}/5</span>
                              {check.questionCount && check.correctCount !== null && (
                                <span>정답률: {check.correctCount}/{check.questionCount}</span>
                              )}
                            </div>
                            {check.reflection && (
                              <p className="text-xs mt-2 bg-muted/50 p-2 rounded">{check.reflection}</p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCheckToDelete(check.id);
                              setDeleteCheckDialogOpen(true);
                            }}
                            data-testid={`button-delete-metacognition-${check.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={verifyCheckOpen} onOpenChange={setVerifyCheckOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>이해도 확인</DialogTitle>
            <DialogDescription>
              {selectedCheck?.conceptName}에 대한 실제 이해도를 확인하세요
            </DialogDescription>
          </DialogHeader>
          {selectedCheck && (
            <VerifyCheckForm
              check={selectedCheck}
              onSubmit={(data) => {
                verifyCheckMutation.mutate({
                  id: selectedCheck.id,
                  data: {
                    ...data,
                    isVerified: 1,
                    verifiedAt: new Date().toISOString(),
                  },
                });
              }}
              isPending={verifyCheckMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={questionsDialogOpen} onOpenChange={setQuestionsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              확인 문제
            </DialogTitle>
            <DialogDescription>
              {selectedCheck?.conceptName} - 아래 문제를 풀어 자신의 이해도를 확인해보세요
            </DialogDescription>
          </DialogHeader>
          {selectedCheck?.questions && (
            <QuestionsPanel 
              questions={selectedCheck.questions as any[]} 
              onComplete={(correctCount, totalCount) => {
                setQuestionsDialogOpen(false);
                verifyCheckMutation.mutate({
                  id: selectedCheck.id,
                  data: {
                    questionCount: totalCount,
                    correctCount: correctCount,
                    actualScore: Math.round(1 + (correctCount / totalCount) * 4),
                    isVerified: 1,
                    verifiedAt: new Date().toISOString(),
                  },
                });
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteCheckDialogOpen} onOpenChange={(open) => !deleteCheckMutation.isPending && setDeleteCheckDialogOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>메타인지 기록을 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              이 기록이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              data-testid="button-cancel-delete-metacognition"
              onClick={() => setCheckToDelete(null)}
            >
              취소
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (checkToDelete) {
                  deleteCheckMutation.mutate(checkToDelete);
                }
              }}
              disabled={deleteCheckMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-metacognition"
            >
              {deleteCheckMutation.isPending ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
              ) : (
                "삭제"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={generateDialogOpen} onOpenChange={(open) => !generateMutation.isPending && setGenerateDialogOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>메타인지 개념을 자동 생성하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              등록된 과목의 교육과정을 기반으로 학습할 개념들이 자동으로 생성됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-generate-metacognition">
              취소
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => generateMutation.mutate({ conceptCount: 2 })}
              disabled={generateMutation.isPending}
              data-testid="button-confirm-generate-metacognition"
            >
              {generateMutation.isPending ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />생성 중...</>
              ) : (
                "생성"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function QuestionsPanel({ 
  questions, 
  onComplete 
}: { 
  questions: Array<{ difficulty: string; prompt: string; format: string; options?: string[]; answerKey: string; explanation?: string }>; 
  onComplete: (correctCount: number, totalCount: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showExplanations, setShowExplanations] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "상": return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
      case "중": return "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300";
      case "하": return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "상": return "어려움";
      case "중": return "보통";
      case "하": return "쉬움";
      default: return difficulty;
    }
  };

  const checkAnswer = (index: number, userAnswer: string) => {
    const question = questions[index];
    const normalizedUser = userAnswer.trim().toLowerCase();
    const normalizedAnswer = question.answerKey.trim().toLowerCase();
    
    if (question.format === "multiple-choice") {
      return normalizedUser === normalizedAnswer;
    }
    
    return normalizedAnswer.includes(normalizedUser) || normalizedUser.includes(normalizedAnswer);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setShowExplanations(true);
  };

  const getCorrectCount = () => {
    return questions.reduce((count, _, index) => {
      return count + (checkAnswer(index, answers[index] || "") ? 1 : 0);
    }, 0);
  };

  const handleComplete = () => {
    onComplete(getCorrectCount(), questions.length);
  };

  return (
    <div className="space-y-6 pt-4">
      {questions.map((q, index) => (
        <div key={index} className="space-y-3 p-4 rounded-lg border">
          <div className="flex items-center justify-between gap-2">
            <Badge className={getDifficultyColor(q.difficulty)}>
              {getDifficultyLabel(q.difficulty)}
            </Badge>
            <span className="text-sm text-muted-foreground">문제 {index + 1}</span>
          </div>
          
          <p className="font-medium">{q.prompt}</p>
          
          {q.format === "multiple-choice" && q.options ? (
            <div className="space-y-2">
              {q.options.map((option, optIndex) => (
                <label 
                  key={optIndex} 
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors
                    ${answers[index] === option ? "border-primary bg-primary/5" : "hover:bg-muted/50"}
                    ${submitted && option === q.answerKey ? "border-green-500 bg-green-50 dark:bg-green-900/20" : ""}
                    ${submitted && answers[index] === option && option !== q.answerKey ? "border-red-500 bg-red-50 dark:bg-red-900/20" : ""}
                  `}
                >
                  <input
                    type="radio"
                    name={`question-${index}`}
                    value={option}
                    checked={answers[index] === option}
                    onChange={() => setAnswers({ ...answers, [index]: option })}
                    disabled={submitted}
                    className="h-4 w-4"
                    data-testid={`radio-q${index}-opt${optIndex}`}
                  />
                  <span className={submitted && option === q.answerKey ? "font-medium text-green-700 dark:text-green-300" : ""}>
                    {option}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <Input
                placeholder="정답을 입력하세요"
                value={answers[index] || ""}
                onChange={(e) => setAnswers({ ...answers, [index]: e.target.value })}
                disabled={submitted}
                className={submitted ? (checkAnswer(index, answers[index] || "") ? "border-green-500" : "border-red-500") : ""}
                data-testid={`input-answer-${index}`}
              />
              {submitted && (
                <p className={`text-sm ${checkAnswer(index, answers[index] || "") ? "text-green-600" : "text-red-600"}`}>
                  정답: {q.answerKey}
                </p>
              )}
            </div>
          )}
          
          {submitted && showExplanations && q.explanation && (
            <div className="mt-3 p-3 bg-muted/50 rounded-lg">
              <p className="text-sm flex items-start gap-2">
                <Lightbulb className="h-4 w-4 mt-0.5 text-amber-500 shrink-0" />
                <span>{q.explanation}</span>
              </p>
            </div>
          )}
        </div>
      ))}
      
      {!submitted ? (
        <Button 
          className="w-full" 
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < questions.length}
          data-testid="button-submit-answers"
        >
          제출하기
        </Button>
      ) : (
        <div className="space-y-4">
          <div className="text-center p-4 rounded-lg bg-muted">
            <p className="text-lg font-medium">
              결과: {getCorrectCount()} / {questions.length} 정답
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {getCorrectCount() === questions.length ? "완벽해요! 모두 맞혔습니다." :
               getCorrectCount() >= questions.length / 2 ? "잘했어요! 조금 더 복습하면 완벽할 거예요." :
               "더 공부가 필요해요. 해설을 잘 읽어보세요."}
            </p>
          </div>
          <Button 
            className="w-full" 
            onClick={handleComplete}
            data-testid="button-complete-questions"
          >
            완료 및 결과 저장
          </Button>
        </div>
      )}
    </div>
  );
}

function VerifyCheckForm({
  check,
  onSubmit,
  isPending,
}: {
  check: MetacognitionCheck;
  onSubmit: (data: Partial<MetacognitionCheck>) => void;
  isPending: boolean;
}) {
  const [actualScore, setActualScore] = useState(check.predictedScore);
  const [questionCount, setQuestionCount] = useState<number | undefined>(undefined);
  const [correctCount, setCorrectCount] = useState<number | undefined>(undefined);
  const [reflection, setReflection] = useState("");
  const [nextAction, setNextAction] = useState("");

  const getConfidenceLabel = (score: number) => {
    const labels = ["전혀 모름", "조금 알음", "보통", "잘 알음", "완벽히 이해"];
    return labels[score - 1] || "";
  };

  const getDiff = () => {
    const diff = check.predictedScore - actualScore;
    if (diff === 0) return { label: "정확히 예측했어요!", color: "text-green-600" };
    if (diff > 0) return { label: `${diff}점 과대평가했어요`, color: "text-amber-600" };
    return { label: `${Math.abs(diff)}점 과소평가했어요`, color: "text-blue-600" };
  };

  const diffInfo = getDiff();

  return (
    <div className="space-y-4 pt-4">
      <div className="p-3 rounded-lg bg-muted/50">
        <p className="text-sm text-muted-foreground">예측한 자신감</p>
        <p className="font-medium">{getConfidenceLabel(check.predictedScore)} ({check.predictedScore}/5)</p>
      </div>

      <div className="space-y-3">
        <Label>실제 이해도: {getConfidenceLabel(actualScore)} ({actualScore}/5)</Label>
        <Slider
          value={[actualScore]}
          onValueChange={(v) => setActualScore(v[0])}
          min={1}
          max={5}
          step={1}
          className="py-2"
          data-testid="slider-actual-score"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>전혀 모름</span>
          <span>완벽히 이해</span>
        </div>
        <p className={`text-sm font-medium ${diffInfo.color}`}>{diffInfo.label}</p>
      </div>

      {(check.checkType === "quiz" || check.checkType === "practice" || check.checkType === "exam") && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>총 문제 수</Label>
            <Input
              type="number"
              value={questionCount ?? ""}
              onChange={(e) => setQuestionCount(e.target.value ? parseInt(e.target.value) : undefined)}
              placeholder="예: 10"
              data-testid="input-question-count"
            />
          </div>
          <div className="space-y-2">
            <Label>맞은 개수</Label>
            <Input
              type="number"
              value={correctCount ?? ""}
              onChange={(e) => setCorrectCount(e.target.value ? parseInt(e.target.value) : undefined)}
              placeholder="예: 7"
              data-testid="input-correct-count"
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label>성찰 기록</Label>
        <Textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="왜 예측이 맞았거나 틀렸는지 생각해보세요..."
          data-testid="textarea-reflection"
        />
      </div>

      <div className="space-y-2">
        <Label>다음 액션</Label>
        <Textarea
          value={nextAction}
          onChange={(e) => setNextAction(e.target.value)}
          placeholder="이 개념을 더 잘 이해하기 위해 무엇을 할지 적어보세요..."
          data-testid="textarea-next-action"
        />
      </div>

      <Button
        className="w-full"
        onClick={() => onSubmit({
          actualScore,
          questionCount,
          correctCount,
          reflection: reflection || undefined,
          nextAction: nextAction || undefined,
        })}
        disabled={isPending}
        data-testid="button-submit-verify"
      >
        {isPending ? "저장 중..." : "확인 완료"}
      </Button>
    </div>
  );
}

function DailyPlanTab({ subjects }: { subjects: Subject[] }) {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [timeBlockDialogOpen, setTimeBlockDialogOpen] = useState(false);
  const [reflectionDialogOpen, setReflectionDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [top3Tasks, setTop3Tasks] = useState<string[]>(["", "", ""]);
  const [studyDetailDialogOpen, setStudyDetailDialogOpen] = useState(false);
  const [selectedStudyItem, setSelectedStudyItem] = useState<ReviewSchedule | null>(null);
  const [deleteBlockDialogOpen, setDeleteBlockDialogOpen] = useState(false);
  const [blockToDelete, setBlockToDelete] = useState<string | null>(null);

  const { data: userSettings, isLoading: settingsLoading } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
  });

  const { data: timeBlocks = [], isLoading: blocksLoading } = useQuery<TimeBlock[]>({
    queryKey: ["/api/time-blocks", selectedDate],
    queryFn: async () => {
      const res = await fetch(`/api/time-blocks/${selectedDate}`);
      return res.json();
    },
  });

  const notificationSettings = useMemo(() => ({
    enabled: userSettings?.notificationEnabled === 1,
    leadTime: userSettings?.notificationLeadTime ?? 10,
    soundEnabled: userSettings?.notificationSound === 1,
    isLoading: settingsLoading,
  }), [userSettings, settingsLoading]);

  const { permissionStatus, requestPermission, testNotification, isSupported } = useNotification(
    timeBlocks.map(block => ({
      id: block.id,
      title: block.title,
      startTime: block.startTime,
      endTime: block.endTime,
      blockDate: block.blockDate,
      mission: block.mission || undefined,
    })),
    notificationSettings
  );

  const { data: dailyPlan } = useQuery<DailyPlan | null>({
    queryKey: ["/api/daily-plans", selectedDate],
    queryFn: async () => {
      const res = await fetch(`/api/daily-plans/${selectedDate}`);
      return res.json();
    },
  });

  const { data: reflection } = useQuery<Reflection | null>({
    queryKey: ["/api/reflections", selectedDate, "daily"],
    queryFn: async () => {
      const res = await fetch(`/api/reflections/${selectedDate}/daily`);
      return res.json();
    },
  });

  const { data: allSchedules = [] } = useQuery<ReviewSchedule[]>({
    queryKey: ["/api/review-schedules", { date: selectedDate }],
    queryFn: async () => {
      const res = await fetch(`/api/review-schedules?date=${selectedDate}`);
      return res.json();
    },
  });

  // 복습과 예습 분리
  const reviewSchedules = allSchedules.filter(s => s.reviewType !== "예습");
  const previewSchedules = allSchedules.filter(s => s.reviewType === "예습");

  const createTimeBlockMutation = useMutation({
    mutationFn: async (data: { blockDate: string; startTime: string; endTime: string; title: string; subjectId?: string; mission?: string; isBuffer?: number }) => {
      const res = await apiRequest("POST", "/api/time-blocks", data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "시간 블록 추가 실패");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks", selectedDate] });
      setTimeBlockDialogOpen(false);
      toast({ title: "시간 블록이 추가되었습니다" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    },
  });

  const recordStrategyCompletionMutation = useMutation({
    mutationFn: async ({ strategyType, focusLevel }: { strategyType: string; focusLevel: number }) => {
      return await apiRequest("POST", "/api/strategy-progress/record-completion", { strategyType, focusLevel });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/strategy-progress"] });
      if (variables.focusLevel >= 4) {
        toast({ 
          title: "우수한 집중도! 경험치를 획득했습니다",
          description: `${STRATEGY_NAMES[variables.strategyType as StrategyType]} +20P`
        });
      }
    },
  });

  const updateTimeBlockMutation = useMutation({
    mutationFn: async ({ id, data, strategyInfo }: { id: string; data: Partial<TimeBlock>; strategyInfo?: { strategyType: string; learningStyleType?: string; focusLevel: number } }) => {
      const result = await apiRequest("PATCH", `/api/time-blocks/${id}`, data);
      return { result, strategyInfo, isCompleted: data.isCompleted === 1 };
    },
    onSuccess: ({ strategyInfo, isCompleted }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks", selectedDate] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategy-progress"] });
      setCompletionDialogOpen(false);
      setSelectedBlockId(null);
      
      if (isCompleted && strategyInfo?.strategyType) {
        const focusLevel = strategyInfo.focusLevel || 3;
        const basePoints = 10;
        const earnedPoints = Math.round(basePoints * (focusLevel / 3));
        const strategyName = STRATEGY_NAMES[strategyInfo.strategyType as StrategyType] || strategyInfo.strategyType;
        const styleName = strategyInfo.learningStyleType ? LEARNING_STYLE_NAMES[strategyInfo.learningStyleType as LearningStyleType] : null;
        
        toast({ 
          title: "학습 완료! 경험치를 획득했습니다",
          description: `${strategyName} +${earnedPoints}P${styleName ? ` (${styleName} 학습)` : ''}`
        });
      } else {
        toast({ title: "학습 기록이 저장되었습니다" });
      }
    },
  });

  const deleteTimeBlockMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/time-blocks/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks", selectedDate] });
      setDeleteBlockDialogOpen(false);
      setBlockToDelete(null);
      toast({ title: "시간 블록이 삭제되었습니다" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "삭제 실패", 
        description: error.message || "시간 블록 삭제에 실패했습니다",
        variant: "destructive" 
      });
    },
  });

  const createDailyPlanMutation = useMutation({
    mutationFn: async (data: { planDate: string; top3Tasks: string[] }) => {
      return await apiRequest("POST", "/api/daily-plans", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-plans", selectedDate] });
      toast({ title: "일일 계획이 저장되었습니다" });
    },
  });

  const updateDailyPlanMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<DailyPlan> }) => {
      return await apiRequest("PATCH", `/api/daily-plans/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-plans", selectedDate] });
      toast({ title: "일일 계획이 저장되었습니다" });
    },
  });

  const createReflectionMutation = useMutation({
    mutationFn: async (data: { reflectionDate: string; reflectionType: string; goodPoints?: string; improvements?: string; tomorrowChanges?: string }) => {
      return await apiRequest("POST", "/api/reflections", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reflections", selectedDate, "daily"] });
      setReflectionDialogOpen(false);
      toast({ title: "회고가 저장되었습니다" });
    },
  });

  const updateReflectionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Reflection> }) => {
      return await apiRequest("PATCH", `/api/reflections/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reflections", selectedDate, "daily"] });
      setReflectionDialogOpen(false);
      toast({ title: "회고가 업데이트되었습니다" });
    },
  });

  const createBulkReviewMutation = useMutation({
    mutationFn: async (data: { originalDate: string; originalContent: string; subjectId?: string }) => {
      return await apiRequest("POST", "/api/review-schedules/bulk", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/review-schedules"] });
      setReviewDialogOpen(false);
      toast({ title: "분산 복습이 예약되었습니다 (D+1, D+3, D+7, D+30)" });
    },
  });

  const updateReviewMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ReviewSchedule> }) => {
      return await apiRequest("PATCH", `/api/review-schedules/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/review-schedules", { date: selectedDate }] });
      toast({ title: "복습 상태가 업데이트되었습니다" });
    },
  });

  const handleSaveTop3 = () => {
    const filteredTasks = top3Tasks.filter(t => t.trim() !== "");
    if (dailyPlan?.id) {
      updateDailyPlanMutation.mutate({ id: dailyPlan.id, data: { top3Tasks: filteredTasks } });
    } else {
      createDailyPlanMutation.mutate({ planDate: selectedDate, top3Tasks: filteredTasks });
    }
  };

  const selectedBlock = timeBlocks.find(b => b.id === selectedBlockId);

  const sortedBlocks = [...timeBlocks].sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40"
            data-testid="input-daily-date"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}
            data-testid="button-today"
          >
            오늘
          </Button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {notificationSettings.enabled && !settingsLoading && (
            <Button
              variant={permissionStatus === "granted" ? "outline" : "secondary"}
              size="sm"
              onClick={() => {
                if (permissionStatus === "granted") {
                  testNotification();
                } else {
                  requestPermission();
                }
              }}
              data-testid="button-notification-toggle"
            >
              {permissionStatus === "granted" ? (
                <>
                  <Bell className="h-4 w-4 mr-2" />
                  알림 테스트
                </>
              ) : isSupported ? (
                <>
                  <BellOff className="h-4 w-4 mr-2" />
                  알림 허용
                </>
              ) : (
                <>
                  <BellOff className="h-4 w-4 mr-2" />
                  알림 미지원
                </>
              )}
            </Button>
          )}
          <Dialog open={timeBlockDialogOpen} onOpenChange={setTimeBlockDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-timeblock">
                <Plus className="h-4 w-4 mr-2" />
                시간 블록 추가
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>시간 블록 추가</DialogTitle>
                <DialogDescription>구체적인 학습 시간과 내용을 계획하세요</DialogDescription>
              </DialogHeader>
              <TimeBlockForm
                subjects={subjects}
                onSubmit={(data) => createTimeBlockMutation.mutate({ ...data, blockDate: selectedDate })}
                isPending={createTimeBlockMutation.isPending}
              />
            </DialogContent>
          </Dialog>
          <AutoGenerateDialog
            subjects={subjects}
            selectedDate={selectedDate}
            existingBlocks={timeBlocks}
          />
          <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-add-review">
                <RefreshCw className="h-4 w-4 mr-2" />
                복습 예약
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>분산 복습 예약</DialogTitle>
                <DialogDescription>오늘 배운 내용을 D+1, D+3, D+7, D+30에 자동 복습 예약</DialogDescription>
              </DialogHeader>
              <ReviewScheduleForm
                subjects={subjects}
                selectedDate={selectedDate}
                onSubmit={(data) => createBulkReviewMutation.mutate(data)}
                isPending={createBulkReviewMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">오늘의 TOP 3</CardTitle>
              </div>
              <CardDescription>오늘 반드시 해야 할 가장 중요한 3가지</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {idx + 1}
                  </div>
                  <Input
                    placeholder={`${idx + 1}번째 중요 목표`}
                    value={top3Tasks[idx] || (dailyPlan?.top3Tasks as string[] || [])[idx] || ""}
                    onChange={(e) => {
                      const newTasks = [...top3Tasks];
                      newTasks[idx] = e.target.value;
                      setTop3Tasks(newTasks);
                    }}
                    data-testid={`input-top3-${idx}`}
                  />
                </div>
              ))}
              <Button
                onClick={handleSaveTop3}
                disabled={createDailyPlanMutation.isPending || updateDailyPlanMutation.isPending}
                className="w-full mt-2"
                data-testid="button-save-top3"
              >
                저장
              </Button>
            </CardContent>
          </Card>

          <StrategyProgressCard />

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Timer className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">시간 블록</CardTitle>
              </div>
              <CardDescription>구체적인 학습 시간표 (예: 20:00-21:00 수학: 내신 프린트 p.10~15)</CardDescription>
            </CardHeader>
            <CardContent>
              {blocksLoading ? (
                <p className="text-muted-foreground text-center py-4">로딩 중...</p>
              ) : sortedBlocks.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">등록된 시간 블록이 없습니다</p>
              ) : (
                <div className="space-y-2">
                  {sortedBlocks.map((block) => {
                    const subject = subjects.find(s => s.id === block.subjectId);
                    return (
                      <div
                        key={block.id}
                        className={`p-4 border rounded-lg ${block.isCompleted ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : ""} ${block.isBuffer ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" : ""}`}
                        data-testid={`timeblock-${block.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm text-muted-foreground">
                                {block.startTime} - {block.endTime}
                              </span>
                              {subject && subject.color && (
                                <Badge variant="secondary" style={{ backgroundColor: subject.color + "20", color: subject.color }}>
                                  {subject.name}
                                </Badge>
                              )}
                              {block.isBuffer ? (
                                <Badge variant="outline" className="text-amber-600 border-amber-400">버퍼</Badge>
                              ) : null}
                              {block.isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                              ) : null}
                            </div>
                            <p className="font-medium mt-1">{block.title}</p>
                            {(block.strategyType || block.learningStyleType) && (
                              <div className="mt-2 space-y-2">
                                <div className="flex gap-1 flex-wrap">
                                  {block.strategyType && (
                                    <Badge variant="outline" className="text-xs text-purple-600 border-purple-400">
                                      <Brain className="h-3 w-3 mr-1" />
                                      {STRATEGY_NAMES[block.strategyType as StrategyType] || block.strategyType}
                                    </Badge>
                                  )}
                                  {block.learningStyleType && (
                                    <Badge variant="outline" className="text-xs text-blue-600 border-blue-400">
                                      <Lightbulb className="h-3 w-3 mr-1" />
                                      {LEARNING_STYLE_NAMES[block.learningStyleType as LearningStyleType] || block.learningStyleType}
                                    </Badge>
                                  )}
                                </div>
                                {block.strategyType && block.learningStyleType && (
                                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-3 text-xs space-y-1">
                                    <div className="flex items-center gap-1 font-medium text-purple-700 dark:text-purple-300">
                                      <Sparkles className="h-3 w-3" />
                                      추천 학습 방법
                                    </div>
                                    {(() => {
                                      const styleType = block.learningStyleType as LearningStyleType;
                                      const stratType = block.strategyType as StrategyType;
                                      const methods = STUDY_METHODS[styleType]?.[stratType]?.[1];
                                      if (methods && methods.length > 0) {
                                        const method = methods[0];
                                        return (
                                          <div className="space-y-1">
                                            <p className="font-medium text-foreground">{method.name}</p>
                                            <p className="text-muted-foreground">{method.description}</p>
                                            {method.focusTips.length > 0 && (
                                              <div className="flex flex-wrap gap-1 mt-1">
                                                {method.focusTips.slice(0, 2).map((tip, idx) => (
                                                  <span key={idx} className="inline-flex items-center gap-1 bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded text-muted-foreground">
                                                    <Target className="h-2.5 w-2.5" />
                                                    {tip}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }
                                      return (
                                        <p className="text-muted-foreground">
                                          {styleType === 'visual' && '시각 자료(도표, 마인드맵)를 활용하세요'}
                                          {styleType === 'auditory' && '소리 내어 읽거나 녹음을 활용하세요'}
                                          {styleType === 'reading' && '노트 정리와 요약을 활용하세요'}
                                          {styleType === 'kinesthetic' && '직접 해보거나 움직이면서 학습하세요'}
                                        </p>
                                      );
                                    })()}
                                  </div>
                                )}
                                {block.strategyType && !block.learningStyleType && (
                                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-2 text-xs">
                                    <span className="text-purple-700 dark:text-purple-300">
                                      {block.strategyType === 'distributed' && '여러 날에 나누어 복습하세요. 간격을 두면 더 오래 기억합니다.'}
                                      {block.strategyType === 'retrieval' && '책을 덮고 스스로 떠올려보세요. 테스트 효과가 기억을 강화합니다.'}
                                      {block.strategyType === 'elaboration' && '왜 그런지 질문하고, 다른 개념과 연결해보세요.'}
                                      {block.strategyType === 'interleaved' && '여러 유형의 문제를 섞어서 풀어보세요.'}
                                      {block.strategyType === 'concrete' && '실생활 예시를 찾아 개념을 적용해보세요.'}
                                    </span>
                                  </div>
                                )}
                                {!block.strategyType && block.learningStyleType && (
                                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2 text-xs">
                                    <span className="text-blue-700 dark:text-blue-300">
                                      {block.learningStyleType === 'visual' && '그림, 도표, 색상을 활용해 시각적으로 정리하세요.'}
                                      {block.learningStyleType === 'auditory' && '소리 내어 읽거나, 설명하듯이 말해보세요.'}
                                      {block.learningStyleType === 'reading' && '핵심을 메모하고 요약 정리하세요.'}
                                      {block.learningStyleType === 'kinesthetic' && '직접 해보거나 역할극으로 체험하세요.'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                            {block.mission && (
                              <p className="text-sm text-muted-foreground mt-1">미션: {block.mission}</p>
                            )}
                            {block.isCompleted && block.completedAmount && (
                              <div className="mt-2 text-sm space-y-1">
                                <p className="text-green-600 dark:text-green-400">실제 분량: {block.completedAmount}</p>
                                {block.focusLevel && <p>집중도: {"⭐".repeat(block.focusLevel)}</p>}
                                {block.nextSteps && <p className="text-muted-foreground">다음 할 일: {block.nextSteps}</p>}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-1">
                            {!block.isCompleted && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedBlockId(block.id);
                                  setCompletionDialogOpen(true);
                                }}
                                data-testid={`button-complete-${block.id}`}
                              >
                                <Edit3 className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setBlockToDelete(block.id);
                                setDeleteBlockDialogOpen(true);
                              }}
                              data-testid={`button-delete-block-${block.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">오늘의 복습</CardTitle>
              </div>
              <CardDescription>분산 학습으로 기억력 강화</CardDescription>
            </CardHeader>
            <CardContent>
              {reviewSchedules.length === 0 ? (
                <p className="text-muted-foreground text-center py-4 text-sm">오늘 예정된 복습이 없습니다</p>
              ) : (
                <div className="space-y-2">
                  {reviewSchedules.map((review) => (
                    <div
                      key={review.id}
                      className={`p-3 border rounded-lg text-sm cursor-pointer hover-elevate transition-all ${review.isCompleted ? "bg-green-50 dark:bg-green-900/20" : ""}`}
                      data-testid={`review-${review.id}`}
                      onClick={() => {
                        setSelectedStudyItem(review);
                        setStudyDetailDialogOpen(true);
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <Badge variant="secondary" className="mb-1">{review.reviewType}</Badge>
                          <p className="font-medium">{review.originalContent}</p>
                          <p className="text-xs text-muted-foreground">원래 학습일: {review.originalDate}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={!!review.isCompleted}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateReviewMutation.mutate({
                              id: review.id,
                              data: {
                                isCompleted: review.isCompleted ? 0 : 1,
                                completedAt: review.isCompleted ? null : new Date().toISOString(),
                              },
                            });
                          }}
                          className="h-5 w-5 rounded"
                          data-testid={`checkbox-review-${review.id}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg">오늘의 예습</CardTitle>
              </div>
              <CardDescription>내일 학습할 내용을 미리 준비하세요</CardDescription>
            </CardHeader>
            <CardContent>
              {previewSchedules.length === 0 ? (
                <p className="text-muted-foreground text-center py-4 text-sm">오늘 예정된 예습이 없습니다</p>
              ) : (
                <div className="space-y-2">
                  {previewSchedules.map((preview) => (
                    <div
                      key={preview.id}
                      className={`p-3 border rounded-lg text-sm cursor-pointer hover-elevate transition-all ${preview.isCompleted ? "bg-blue-50 dark:bg-blue-900/20" : ""}`}
                      data-testid={`preview-${preview.id}`}
                      onClick={() => {
                        setSelectedStudyItem(preview);
                        setStudyDetailDialogOpen(true);
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <Badge variant="secondary" className="mb-1 bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">예습</Badge>
                          <p className="font-medium">{preview.reviewContent || preview.originalContent}</p>
                          <p className="text-xs text-muted-foreground">기반 학습: {preview.originalContent}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={!!preview.isCompleted}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateReviewMutation.mutate({
                              id: preview.id,
                              data: {
                                isCompleted: preview.isCompleted ? 0 : 1,
                                completedAt: preview.isCompleted ? null : new Date().toISOString(),
                              },
                            });
                          }}
                          className="h-5 w-5 rounded"
                          data-testid={`checkbox-preview-${preview.id}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">일일 회고</CardTitle>
              </div>
              <CardDescription>오늘 하루를 되돌아보세요</CardDescription>
            </CardHeader>
            <CardContent>
              {reflection ? (
                <div className="space-y-3 text-sm">
                  {reflection.goodPoints && (
                    <div>
                      <p className="font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4" /> 잘한 점
                      </p>
                      <p className="text-muted-foreground">{reflection.goodPoints}</p>
                    </div>
                  )}
                  {reflection.improvements && (
                    <div>
                      <p className="font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" /> 아쉬운 점
                      </p>
                      <p className="text-muted-foreground">{reflection.improvements}</p>
                    </div>
                  )}
                  {reflection.tomorrowChanges && (
                    <div>
                      <p className="font-medium text-blue-600 dark:text-blue-400 flex items-center gap-1">
                        <Lightbulb className="h-4 w-4" /> 내일 바꿀 것
                      </p>
                      <p className="text-muted-foreground">{reflection.tomorrowChanges}</p>
                    </div>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReflectionDialogOpen(true)}
                    data-testid="button-edit-reflection"
                  >
                    수정하기
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setReflectionDialogOpen(true)}
                  data-testid="button-add-reflection"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  회고 작성
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={completionDialogOpen} onOpenChange={setCompletionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>학습 완료 기록</DialogTitle>
            <DialogDescription>실제로 한 공부를 기록하세요</DialogDescription>
          </DialogHeader>
          {selectedBlock && (
            <CompletionForm
              block={selectedBlock}
              onSubmit={(data) => {
                const strategyInfo = selectedBlock.strategyType 
                  ? { 
                      strategyType: selectedBlock.strategyType, 
                      learningStyleType: selectedBlock.learningStyleType || undefined,
                      focusLevel: data.focusLevel || 3 
                    }
                  : undefined;
                updateTimeBlockMutation.mutate({ 
                  id: selectedBlock.id, 
                  data,
                  strategyInfo 
                });
              }}
              isPending={updateTimeBlockMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={reflectionDialogOpen} onOpenChange={setReflectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>일일 회고</DialogTitle>
            <DialogDescription>오늘의 학습을 돌아보세요</DialogDescription>
          </DialogHeader>
          <ReflectionForm
            existingReflection={reflection ?? null}
            selectedDate={selectedDate}
            onSubmit={(data) => {
              if (reflection?.id) {
                updateReflectionMutation.mutate({ id: reflection.id, data });
              } else {
                createReflectionMutation.mutate({ ...data, reflectionDate: selectedDate, reflectionType: "daily" });
              }
            }}
            isPending={createReflectionMutation.isPending || updateReflectionMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <StudyQuizPanel
        plannerType="daily"
        dateRange={{ start: selectedDate, end: selectedDate }}
        subjects={subjects}
      />

      <Dialog open={studyDetailDialogOpen} onOpenChange={setStudyDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedStudyItem?.reviewType === "예습" ? (
                <BookOpen className="h-5 w-5 text-blue-600" />
              ) : (
                <RefreshCw className="h-5 w-5 text-green-600" />
              )}
              {selectedStudyItem?.reviewType === "예습" ? "예습 내용" : "복습 내용"}
            </DialogTitle>
            <DialogDescription>
              {selectedStudyItem?.reviewType === "예습" 
                ? "다음 학습을 위해 미리 준비할 내용입니다" 
                : "기억력 강화를 위한 복습 내용입니다"}
            </DialogDescription>
          </DialogHeader>
          {selectedStudyItem && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant={selectedStudyItem.reviewType === "예습" ? "default" : "secondary"}>
                    {selectedStudyItem.reviewType}
                  </Badge>
                  {selectedStudyItem.subjectId && (
                    <Badge variant="outline">
                      {subjects.find(s => s.id === selectedStudyItem.subjectId)?.name || "과목"}
                    </Badge>
                  )}
                </div>
                <h3 className="font-semibold text-lg">{selectedStudyItem.originalContent}</h3>
                {selectedStudyItem.reviewContent && (
                  <p className="text-muted-foreground">{selectedStudyItem.reviewContent}</p>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  학습 가이드
                </h4>
                {selectedStudyItem.reviewType === "예습" ? (
                  <div className="space-y-2 text-sm">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">예습 방법</p>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        <li>교과서나 참고서를 빠르게 훑어보세요</li>
                        <li>모르는 용어나 개념을 표시해두세요</li>
                        <li>핵심 키워드를 미리 파악하세요</li>
                        <li>질문거리를 만들어두면 수업에 집중됩니다</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="font-medium text-green-700 dark:text-green-300 mb-1">
                        {selectedStudyItem.reviewType} 복습 전략
                      </p>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        {selectedStudyItem.reviewType === "1일 복습" && (
                          <>
                            <li>어제 배운 핵심 개념을 떠올려보세요</li>
                            <li>노트를 보지 않고 먼저 기억해보세요</li>
                            <li>헷갈리는 부분을 집중 복습하세요</li>
                          </>
                        )}
                        {selectedStudyItem.reviewType === "3일 복습" && (
                          <>
                            <li>핵심 개념을 자신만의 말로 설명해보세요</li>
                            <li>관련 문제를 풀어보세요</li>
                            <li>다른 개념과 연결지어 생각해보세요</li>
                          </>
                        )}
                        {selectedStudyItem.reviewType === "7일 복습" && (
                          <>
                            <li>전체 맥락에서 개념의 위치를 파악하세요</li>
                            <li>응용 문제에 도전해보세요</li>
                            <li>약점 부분을 집중 보완하세요</li>
                          </>
                        )}
                        {selectedStudyItem.reviewType === "14일 복습" && (
                          <>
                            <li>장기 기억으로 정착시키는 마지막 단계입니다</li>
                            <li>실전 문제로 점검하세요</li>
                            <li>다른 단원과 연계하여 복습하세요</li>
                          </>
                        )}
                        {!["1일 복습", "3일 복습", "7일 복습", "14일 복습"].includes(selectedStudyItem.reviewType) && (
                          <>
                            <li>핵심 내용을 요약해보세요</li>
                            <li>관련 문제를 풀어보세요</li>
                            <li>이해가 부족한 부분을 다시 학습하세요</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  원래 학습일: {selectedStudyItem.originalDate}
                </p>
                <Button
                  onClick={() => {
                    updateReviewMutation.mutate({
                      id: selectedStudyItem.id,
                      data: {
                        isCompleted: selectedStudyItem.isCompleted ? 0 : 1,
                        completedAt: selectedStudyItem.isCompleted ? null : new Date().toISOString(),
                      },
                    });
                    setStudyDetailDialogOpen(false);
                  }}
                  data-testid="button-complete-study"
                >
                  {selectedStudyItem.isCompleted ? "완료 취소" : "완료하기"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteBlockDialogOpen} onOpenChange={(open) => !deleteTimeBlockMutation.isPending && setDeleteBlockDialogOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>시간 블록을 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              이 시간 블록이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              data-testid="button-cancel-delete-block"
              onClick={() => setBlockToDelete(null)}
            >
              취소
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (blockToDelete) {
                  deleteTimeBlockMutation.mutate(blockToDelete);
                }
              }}
              disabled={deleteTimeBlockMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-block"
            >
              {deleteTimeBlockMutation.isPending ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />삭제 중...</>
              ) : (
                "삭제"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TimeBlockForm({
  subjects,
  onSubmit,
  isPending,
}: {
  subjects: Subject[];
  onSubmit: (data: { startTime: string; endTime: string; title: string; subjectId?: string; mission?: string; isBuffer?: number; strategyType?: string; learningStyleType?: string }) => void;
  isPending: boolean;
}) {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [mission, setMission] = useState("");
  const [isBuffer, setIsBuffer] = useState(false);
  const [strategyType, setStrategyType] = useState("");
  const [learningStyleType, setLearningStyleType] = useState("");
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [recommendation, setRecommendation] = useState<{ strategy: string; style: string; reason: string } | null>(null);
  const [useCustomTitle, setUseCustomTitle] = useState(true);
  const [selectedCurriculumItem, setSelectedCurriculumItem] = useState("");

  const getCurriculumItems = () => {
    if (!subjectId) return [];
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return [];
    
    const subjectNameLower = subject.name.toLowerCase();
    let curriculumId = "";
    
    if (subjectNameLower.includes("국어") || subjectNameLower.includes("문학")) {
      curriculumId = "korean";
    } else if (subjectNameLower.includes("수학")) {
      curriculumId = "math";
    } else if (subjectNameLower.includes("영어")) {
      curriculumId = "english";
    } else if (subjectNameLower.includes("한국사") || subjectNameLower.includes("역사")) {
      curriculumId = "korean_history";
    } else if (subjectNameLower.includes("사회") || subjectNameLower.includes("통합사회")) {
      curriculumId = "integrated_social";
    } else if (subjectNameLower.includes("과학") || subjectNameLower.includes("통합과학")) {
      curriculumId = "integrated_science";
    }
    
    if (!curriculumId) return [];
    
    const curriculum = HIGH_SCHOOL_CURRICULUM.find(c => c.id === curriculumId);
    if (!curriculum) return [];
    
    const allWeeks: { value: string; label: string; content: string }[] = [];
    curriculum.semesters.forEach(sem => {
      sem.weeks.forEach(week => {
        allWeeks.push({
          value: `${sem.semester}-${week.week}`,
          label: `${week.week}주차: ${week.title}`,
          content: week.content
        });
      });
    });
    
    return allWeeks;
  };

  const curriculumItems = getCurriculumItems();

  const handleCurriculumSelect = (value: string) => {
    setSelectedCurriculumItem(value);
    const item = curriculumItems.find(i => i.value === value);
    if (item) {
      setTitle(item.label);
      setMission(item.content);
    }
  };

  const handleSubjectChange = (value: string) => {
    setSubjectId(value);
    setSelectedCurriculumItem("");
    if (!useCustomTitle) {
      setTitle("");
      setMission("");
    }
  };

  const getRecommendation = () => {
    const subject = subjects.find(s => s.id === subjectId);
    const subjectName = subject?.name?.toLowerCase() || "";
    const titleLower = title.toLowerCase();
    
    let strategy = "";
    let style = "";
    let reason = "";

    if (titleLower.includes("문제") || titleLower.includes("풀이") || titleLower.includes("연습")) {
      strategy = "retrieval";
      reason = "문제 풀이는 인출연습으로 장기 기억에 효과적입니다.";
    } else if (titleLower.includes("복습") || titleLower.includes("정리")) {
      strategy = "distributed";
      reason = "복습은 분산학습으로 기억력을 강화할 수 있습니다.";
    } else if (titleLower.includes("개념") || titleLower.includes("이해") || titleLower.includes("설명")) {
      strategy = "elaboration";
      reason = "개념 학습은 정교화 전략으로 깊이 이해할 수 있습니다.";
    } else if (titleLower.includes("비교") || titleLower.includes("다양한") || titleLower.includes("여러")) {
      strategy = "interleaved";
      reason = "여러 주제를 다루는 학습은 교차학습이 효과적입니다.";
    } else if (titleLower.includes("예시") || titleLower.includes("적용") || titleLower.includes("실습")) {
      strategy = "concrete";
      reason = "실습과 적용은 구체적 예시로 학습 효과를 높입니다.";
    } else {
      strategy = "distributed";
      reason = "일반적인 학습에는 분산학습이 기본적으로 효과적입니다.";
    }

    if (subjectName.includes("수학") || subjectName.includes("math")) {
      style = "kinesthetic";
      reason += " 수학은 직접 풀어보는 체감각형 학습이 좋습니다.";
    } else if (subjectName.includes("과학") || subjectName.includes("물리") || subjectName.includes("화학") || subjectName.includes("생물")) {
      style = "visual";
      reason += " 과학 과목은 도표와 그림을 활용한 시각형 학습이 효과적입니다.";
    } else if (subjectName.includes("영어") || subjectName.includes("english") || subjectName.includes("언어")) {
      if (titleLower.includes("듣기") || titleLower.includes("listening")) {
        style = "auditory";
        reason += " 듣기 학습은 청각형으로 집중하세요.";
      } else {
        style = "reading";
        reason += " 언어 학습은 읽기/쓰기형이 효과적입니다.";
      }
    } else if (subjectName.includes("국어") || subjectName.includes("문학")) {
      style = "reading";
      reason += " 국어/문학은 읽기/쓰기형 학습이 적합합니다.";
    } else if (subjectName.includes("역사") || subjectName.includes("사회")) {
      style = "visual";
      reason += " 역사/사회는 타임라인과 지도 등 시각형 학습이 효과적입니다.";
    } else if (titleLower.includes("실험") || titleLower.includes("만들기") || titleLower.includes("프로젝트")) {
      style = "kinesthetic";
      reason += " 실습 활동은 체감각형 학습으로 접근하세요.";
    } else if (titleLower.includes("강의") || titleLower.includes("설명")) {
      style = "auditory";
      reason += " 강의 듣기는 청각형 학습이 효과적입니다.";
    } else if (titleLower.includes("노트") || titleLower.includes("요약") || titleLower.includes("정리")) {
      style = "reading";
      reason += " 정리 활동은 읽기/쓰기형이 적합합니다.";
    } else {
      style = "visual";
      reason += " 기본적으로 시각형 학습이 많은 학생에게 효과적입니다.";
    }

    setRecommendation({ strategy, style, reason });
    setShowRecommendation(true);
  };

  const applyRecommendation = () => {
    if (recommendation) {
      setStrategyType(recommendation.strategy);
      setLearningStyleType(recommendation.style);
      setShowRecommendation(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      startTime,
      endTime,
      title,
      subjectId: subjectId || undefined,
      mission: mission || undefined,
      isBuffer: isBuffer ? 1 : 0,
      strategyType: strategyType || undefined,
      learningStyleType: learningStyleType || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>시작 시간 *</Label>
          <Input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
            data-testid="input-block-start"
          />
        </div>
        <div className="space-y-2">
          <Label>종료 시간 *</Label>
          <Input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
            data-testid="input-block-end"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>과목</Label>
        <Select value={subjectId} onValueChange={handleSubjectChange}>
          <SelectTrigger data-testid="select-block-subject">
            <SelectValue placeholder="과목 선택 (선택사항)" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((subject) => (
              <SelectItem key={subject.id} value={subject.id}>
                {subject.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {subjectId && curriculumItems.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>학습 내용 선택</Label>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="useCustomTitle"
                checked={useCustomTitle}
                onChange={(e) => {
                  setUseCustomTitle(e.target.checked);
                  if (e.target.checked) {
                    setSelectedCurriculumItem("");
                  }
                }}
                className="h-4 w-4 rounded"
                data-testid="checkbox-custom-title"
              />
              <Label htmlFor="useCustomTitle" className="text-sm font-normal">직접 입력</Label>
            </div>
          </div>
          {!useCustomTitle && (
            <Select value={selectedCurriculumItem} onValueChange={handleCurriculumSelect}>
              <SelectTrigger data-testid="select-curriculum-item">
                <SelectValue placeholder="교육과정에서 선택" />
              </SelectTrigger>
              <SelectContent>
                {curriculumItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label>내용 *</Label>
        <Input
          placeholder="예: 내신 프린트 p.10~15 풀기"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          disabled={!useCustomTitle && selectedCurriculumItem !== ""}
          data-testid="input-block-title"
        />
      </div>
      <div className="space-y-2">
        <Label>미션 (구체적 목표)</Label>
        <Input
          placeholder="예: 15분 안에 풀고 오답 체크하기"
          value={mission}
          onChange={(e) => setMission(e.target.value)}
          disabled={!useCustomTitle && selectedCurriculumItem !== ""}
          data-testid="input-block-mission"
        />
      </div>
      {title && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={getRecommendation}
          className="w-full"
          data-testid="button-get-recommendation"
        >
          <Lightbulb className="h-4 w-4 mr-2" />
          학습 전략 및 유형 추천받기
        </Button>
      )}

      {showRecommendation && recommendation && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              추천 학습 방법
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowRecommendation(false)}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
              전략: {STRATEGY_NAMES[recommendation.strategy as StrategyType] || recommendation.strategy}
            </Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              유형: {LEARNING_STYLE_NAMES[recommendation.style as LearningStyleType] || recommendation.style}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{recommendation.reason}</p>
          <Button
            type="button"
            size="sm"
            onClick={applyRecommendation}
            className="w-full"
            data-testid="button-apply-recommendation"
          >
            추천 적용하기
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>학습 전략</Label>
          <Select value={strategyType} onValueChange={setStrategyType}>
            <SelectTrigger data-testid="select-block-strategy">
              <SelectValue placeholder="전략 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="distributed">분산학습</SelectItem>
              <SelectItem value="retrieval">인출연습</SelectItem>
              <SelectItem value="elaboration">정교화</SelectItem>
              <SelectItem value="interleaved">교차학습</SelectItem>
              <SelectItem value="concrete">구체적 예시</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>학습 유형</Label>
          <Select value={learningStyleType} onValueChange={setLearningStyleType}>
            <SelectTrigger data-testid="select-block-learning-style">
              <SelectValue placeholder="유형 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="visual">시각형</SelectItem>
              <SelectItem value="auditory">청각형</SelectItem>
              <SelectItem value="reading">읽기/쓰기형</SelectItem>
              <SelectItem value="kinesthetic">체감각형</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isBuffer"
          checked={isBuffer}
          onChange={(e) => setIsBuffer(e.target.checked)}
          className="h-4 w-4 rounded"
          data-testid="checkbox-buffer"
        />
        <Label htmlFor="isBuffer">버퍼 타임 (예비 시간)</Label>
      </div>
      <Button type="submit" className="w-full" disabled={isPending} data-testid="button-submit-block">
        추가
      </Button>
    </form>
  );
}

function CompletionForm({
  block,
  onSubmit,
  isPending,
}: {
  block: TimeBlock;
  onSubmit: (data: Partial<TimeBlock>) => void;
  isPending: boolean;
}) {
  const [completedAmount, setCompletedAmount] = useState("");
  const [focusLevel, setFocusLevel] = useState<number>(3);
  const [difficulty, setDifficulty] = useState("");
  const [distractions, setDistractions] = useState("");
  const [nextSteps, setNextSteps] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      isCompleted: 1,
      completedAt: new Date().toISOString(),
      completedAmount,
      focusLevel,
      difficulty: difficulty || undefined,
      distractions: distractions || undefined,
      nextSteps: nextSteps || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-3 bg-muted/30 rounded-lg">
        <p className="font-medium">{block.title}</p>
        <p className="text-sm text-muted-foreground">{block.startTime} - {block.endTime}</p>
      </div>
      <div className="space-y-2">
        <Label>실제로 한 분량 *</Label>
        <Input
          placeholder="예: p.10~13까지 완료 (12번 틀림)"
          value={completedAmount}
          onChange={(e) => setCompletedAmount(e.target.value)}
          required
          data-testid="input-completed-amount"
        />
      </div>
      <div className="space-y-2">
        <Label>집중도 (1-5)</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[focusLevel]}
            onValueChange={(v) => setFocusLevel(v[0])}
            min={1}
            max={5}
            step={1}
            className="flex-1"
            data-testid="slider-focus"
          />
          <span className="text-lg">{"⭐".repeat(focusLevel)}</span>
        </div>
      </div>
      <div className="space-y-2">
        <Label>난이도</Label>
        <Select value={difficulty} onValueChange={setDifficulty}>
          <SelectTrigger data-testid="select-difficulty">
            <SelectValue placeholder="선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">쉬움</SelectItem>
            <SelectItem value="normal">보통</SelectItem>
            <SelectItem value="hard">어려움</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>방해 요소</Label>
        <Input
          placeholder="예: 스마트폰 알림, 졸음"
          value={distractions}
          onChange={(e) => setDistractions(e.target.value)}
          data-testid="input-distractions"
        />
      </div>
      <div className="space-y-2">
        <Label>다음에 할 일</Label>
        <Input
          placeholder="예: 12번 오답노트 정리, 유사 유형 연습"
          value={nextSteps}
          onChange={(e) => setNextSteps(e.target.value)}
          data-testid="input-nextsteps"
        />
      </div>
      <Button type="submit" className="w-full" disabled={isPending} data-testid="button-submit-completion">
        완료 기록
      </Button>
    </form>
  );
}

function ReflectionForm({
  existingReflection,
  selectedDate,
  onSubmit,
  isPending,
}: {
  existingReflection: Reflection | null;
  selectedDate: string;
  onSubmit: (data: { goodPoints?: string; improvements?: string; tomorrowChanges?: string }) => void;
  isPending: boolean;
}) {
  const [goodPoints, setGoodPoints] = useState(existingReflection?.goodPoints || "");
  const [improvements, setImprovements] = useState(existingReflection?.improvements || "");
  const [tomorrowChanges, setTomorrowChanges] = useState(existingReflection?.tomorrowChanges || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      goodPoints: goodPoints || undefined,
      improvements: improvements || undefined,
      tomorrowChanges: tomorrowChanges || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4" /> 잘한 점
        </Label>
        <Textarea
          placeholder="오늘 잘한 점을 적어보세요"
          value={goodPoints}
          onChange={(e) => setGoodPoints(e.target.value)}
          data-testid="input-good-points"
        />
      </div>
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
          <AlertCircle className="h-4 w-4" /> 아쉬운 점
        </Label>
        <Textarea
          placeholder="아쉬웠던 점을 적어보세요"
          value={improvements}
          onChange={(e) => setImprovements(e.target.value)}
          data-testid="input-improvements"
        />
      </div>
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <Lightbulb className="h-4 w-4" /> 내일 바꿀 것
        </Label>
        <Textarea
          placeholder="내일 개선할 점을 적어보세요"
          value={tomorrowChanges}
          onChange={(e) => setTomorrowChanges(e.target.value)}
          data-testid="input-tomorrow"
        />
      </div>
      <Button type="submit" className="w-full" disabled={isPending} data-testid="button-submit-reflection">
        저장
      </Button>
    </form>
  );
}

function ReviewScheduleForm({
  subjects,
  selectedDate,
  onSubmit,
  isPending,
}: {
  subjects: Subject[];
  selectedDate: string;
  onSubmit: (data: { originalDate: string; originalContent: string; subjectId?: string }) => void;
  isPending: boolean;
}) {
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      originalDate: selectedDate,
      originalContent: content,
      subjectId: subjectId || undefined,
    });
  };

  const previewDates = [1, 3, 7, 30].map(days => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    return { type: `D+${days}`, date: d.toISOString().split("T")[0] };
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>과목</Label>
        <Select value={subjectId} onValueChange={setSubjectId}>
          <SelectTrigger data-testid="select-review-subject">
            <SelectValue placeholder="과목 선택 (선택사항)" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((subject) => (
              <SelectItem key={subject.id} value={subject.id}>
                {subject.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>오늘 배운 내용 *</Label>
        <Textarea
          placeholder="예: 이차방정식의 근의 공식, 영어 5형식 문장"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          data-testid="input-review-content"
        />
      </div>
      <div className="p-3 bg-muted/30 rounded-lg">
        <p className="text-sm font-medium mb-2">복습 예약 일정:</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {previewDates.map(({ type, date }) => (
            <div key={type} className="flex justify-between">
              <span className="text-muted-foreground">{type}</span>
              <span>{date}</span>
            </div>
          ))}
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={isPending} data-testid="button-submit-review">
        복습 예약 생성
      </Button>
    </form>
  );
}

function getWeekDates(date: Date): Date[] {
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date);
  monday.setDate(diff);
  
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function formatDateKR(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function DateDetailDialog({
  open,
  onOpenChange,
  date,
  blocks,
  subjects,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date | null;
  blocks: TimeBlock[];
  subjects: Subject[];
}) {
  if (!date) return null;
  
  const dateStr = date.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" });
  const completedCount = blocks.filter(b => b.isCompleted).length;
  const totalCount = blocks.length;
  
  const subjectBreakdown = subjects.map(subject => {
    const subjectBlocks = blocks.filter(b => b.subjectId === subject.id);
    return { subject, blocks: subjectBlocks };
  }).filter(s => s.blocks.length > 0);
  
  const unassignedBlocks = blocks.filter(b => !b.subjectId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{dateStr}</DialogTitle>
          <DialogDescription>
            총 {totalCount}개 학습 블록 중 {completedCount}개 완료
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1">
          <div className="space-y-4 pr-4">
            {totalCount === 0 ? (
              <p className="text-center text-muted-foreground py-8">이 날짜에 계획된 학습이 없습니다</p>
            ) : (
              <>
                {subjectBreakdown.map(({ subject, blocks: subjectBlocks }) => (
                  <div key={subject.id} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color || undefined }} />
                      <span className="font-medium">{subject.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {subjectBlocks.filter(b => b.isCompleted).length}/{subjectBlocks.length}
                      </Badge>
                    </div>
                    <div className="space-y-2 pl-5">
                      {subjectBlocks.sort((a, b) => a.startTime.localeCompare(b.startTime)).map(block => (
                        <div
                          key={block.id}
                          className={`p-3 border rounded-lg ${block.isCompleted ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : ""}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {block.startTime.slice(0, 5)} - {block.endTime.slice(0, 5)}
                            </span>
                            {block.isCompleted ? (
                              <Badge variant="default" className="bg-green-600">완료</Badge>
                            ) : (
                              <Badge variant="secondary">미완료</Badge>
                            )}
                          </div>
                          <p className="text-sm mt-1">{block.title}</p>
                          {block.mission && (
                            <p className="text-xs text-muted-foreground mt-1">미션: {block.mission}</p>
                          )}
                          {block.isCompleted && block.completedAmount && (
                            <div className="mt-2 p-2 bg-muted/50 rounded text-xs space-y-1">
                              <p><span className="font-medium">실제 학습:</span> {block.completedAmount}</p>
                              {block.focusLevel && (
                                <p><span className="font-medium">집중도:</span> {"★".repeat(block.focusLevel)}{"☆".repeat(5 - block.focusLevel)}</p>
                              )}
                              {block.difficulty && (
                                <p><span className="font-medium">난이도:</span> {block.difficulty === "easy" ? "쉬움" : block.difficulty === "normal" ? "보통" : "어려움"}</p>
                              )}
                              {block.nextSteps && (
                                <p><span className="font-medium">다음 할 일:</span> {block.nextSteps}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {unassignedBlocks.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-muted" />
                      <span className="font-medium">기타</span>
                      <Badge variant="secondary" className="text-xs">
                        {unassignedBlocks.filter(b => b.isCompleted).length}/{unassignedBlocks.length}
                      </Badge>
                    </div>
                    <div className="space-y-2 pl-5">
                      {unassignedBlocks.sort((a, b) => a.startTime.localeCompare(b.startTime)).map(block => (
                        <div
                          key={block.id}
                          className={`p-3 border rounded-lg ${block.isCompleted ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : ""}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {block.startTime.slice(0, 5)} - {block.endTime.slice(0, 5)}
                            </span>
                            {block.isCompleted ? (
                              <Badge variant="default" className="bg-green-600">완료</Badge>
                            ) : (
                              <Badge variant="secondary">미완료</Badge>
                            )}
                          </div>
                          <p className="text-sm mt-1">{block.title}</p>
                          {block.mission && (
                            <p className="text-xs text-muted-foreground mt-1">미션: {block.mission}</p>
                          )}
                          {block.isCompleted && block.completedAmount && (
                            <div className="mt-2 p-2 bg-muted/50 rounded text-xs space-y-1">
                              <p><span className="font-medium">실제 학습:</span> {block.completedAmount}</p>
                              {block.focusLevel && (
                                <p><span className="font-medium">집중도:</span> {"★".repeat(block.focusLevel)}{"☆".repeat(5 - block.focusLevel)}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function SubjectStudyDetailDialog({
  open,
  onOpenChange,
  subject,
  blocks,
  monthYear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: Subject | null;
  blocks: TimeBlock[];
  monthYear: string;
}) {
  if (!subject) return null;
  
  const completedBlocks = blocks.filter(b => b.isCompleted);
  const completedCount = completedBlocks.length;
  const totalCount = blocks.length;
  
  const blocksByDate = blocks.reduce((acc, block) => {
    if (!acc[block.blockDate]) {
      acc[block.blockDate] = [];
    }
    acc[block.blockDate].push(block);
    return acc;
  }, {} as Record<string, TimeBlock[]>);
  
  const sortedDates = Object.keys(blocksByDate).sort();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full" style={{ backgroundColor: subject.color || undefined }} />
            <DialogTitle>{subject.name} - {monthYear} 학습 현황</DialogTitle>
          </div>
          <DialogDescription>
            총 {totalCount}개 학습 블록 중 {completedCount}개 완료 ({totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%)
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1">
          <div className="space-y-4 pr-4">
            {sortedDates.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">이 과목의 학습 기록이 없습니다</p>
            ) : (
              sortedDates.map(dateStr => {
                const dateBlocks = blocksByDate[dateStr].sort((a, b) => a.startTime.localeCompare(b.startTime));
                const date = new Date(dateStr);
                const dateLabel = date.toLocaleDateString("ko-KR", { month: "short", day: "numeric", weekday: "short" });
                const dayCompleted = dateBlocks.filter(b => b.isCompleted).length;
                
                return (
                  <div key={dateStr} className="space-y-2">
                    <div className="flex items-center gap-2 sticky top-0 bg-background py-1">
                      <span className="font-medium text-sm">{dateLabel}</span>
                      <Badge variant="secondary" className="text-xs">
                        {dayCompleted}/{dateBlocks.length}
                      </Badge>
                    </div>
                    <div className="space-y-2 pl-2">
                      {dateBlocks.map(block => (
                        <div
                          key={block.id}
                          className={`p-3 border rounded-lg ${block.isCompleted ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : ""}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {block.startTime.slice(0, 5)} - {block.endTime.slice(0, 5)}
                            </span>
                            {block.isCompleted ? (
                              <Badge variant="default" className="bg-green-600">완료</Badge>
                            ) : (
                              <Badge variant="secondary">미완료</Badge>
                            )}
                          </div>
                          <p className="text-sm mt-1">{block.title}</p>
                          {block.mission && (
                            <p className="text-xs text-muted-foreground mt-1">미션: {block.mission}</p>
                          )}
                          {block.isCompleted && block.completedAmount && (
                            <div className="mt-2 p-2 bg-muted/50 rounded text-xs space-y-1">
                              <p><span className="font-medium">실제 학습:</span> {block.completedAmount}</p>
                              {block.focusLevel && (
                                <p><span className="font-medium">집중도:</span> {"★".repeat(block.focusLevel)}{"☆".repeat(5 - block.focusLevel)}</p>
                              )}
                              {block.difficulty && (
                                <p><span className="font-medium">난이도:</span> {block.difficulty === "easy" ? "쉬움" : block.difficulty === "normal" ? "보통" : "어려움"}</p>
                              )}
                              {block.nextSteps && (
                                <p><span className="font-medium">다음 할 일:</span> {block.nextSteps}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function WeeklyPlanTab({ subjects }: { subjects: Subject[] }) {
  const { toast } = useToast();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today);
    monday.setDate(diff);
    return monday;
  });
  
  const [weeklyGoal, setWeeklyGoal] = useState("");
  const [weeklyReflectionOpen, setWeeklyReflectionOpen] = useState(false);
  const [selectedDayDate, setSelectedDayDate] = useState<Date | null>(null);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationOptions, setGenerationOptions] = useState({
    studyHoursPerDay: 4,
    includeWeekends: true,
    blockDuration: 50,
    breakDuration: 10,
    startTime: "16:00",
  });
  
  const weekDates = getWeekDates(currentWeekStart);
  const dayNames = ["월", "화", "수", "목", "금", "토", "일"];
  
  const weekStart = weekDates[0].toISOString().split("T")[0];
  const weekEnd = weekDates[6].toISOString().split("T")[0];

  const { data: weeklyBlocks = [] } = useQuery<TimeBlock[]>({
    queryKey: ["/api/time-blocks/range", weekStart, weekEnd],
    queryFn: async () => {
      const allBlocks: TimeBlock[] = [];
      for (const date of weekDates) {
        const dateStr = date.toISOString().split("T")[0];
        const res = await fetch(`/api/time-blocks/${dateStr}`);
        const blocks = await res.json();
        allBlocks.push(...blocks);
      }
      return allBlocks;
    },
  });

  const { data: userTestResult } = useQuery<UserTestResult | null>({
    queryKey: ["/api/user-test-results"],
  });

  const learningStyle: LearningStyleType | null = userTestResult 
    ? determinePrimaryLearningStyle(
        userTestResult.visualScore ?? 0,
        userTestResult.auditoryScore ?? 0,
        userTestResult.readingScore ?? 0,
        userTestResult.kinestheticScore ?? 0
      )
    : null;

  const { data: weeklyReflection } = useQuery<Reflection | null>({
    queryKey: ["/api/reflections", weekStart, "weekly"],
    queryFn: async () => {
      const res = await fetch(`/api/reflections/${weekStart}/weekly`);
      return res.json();
    },
  });

  const createReflectionMutation = useMutation({
    mutationFn: async (data: { reflectionDate: string; reflectionType: string; goodPoints?: string; improvements?: string; tomorrowChanges?: string; weeklyGoal?: string }) => {
      return await apiRequest("POST", "/api/reflections", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reflections", weekStart, "weekly"] });
      setWeeklyReflectionOpen(false);
      toast({ title: "주간 회고가 저장되었습니다" });
    },
  });

  const updateReflectionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Reflection> }) => {
      return await apiRequest("PATCH", `/api/reflections/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reflections", weekStart, "weekly"] });
      setWeeklyReflectionOpen(false);
      toast({ title: "주간 회고가 업데이트되었습니다" });
    },
  });

  const createTimeBlockMutation = useMutation({
    mutationFn: async (block: { blockDate: string; startTime: string; endTime: string; title: string; subjectId?: string; blockType?: string; notes?: string }) => {
      return await apiRequest("POST", "/api/time-blocks", block);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks/range", weekStart, weekEnd] });
    },
  });

  const generateWeeklyPlan = async () => {
    if (subjects.length === 0) {
      toast({ title: "과목을 먼저 추가해주세요", variant: "destructive" });
      return;
    }
    
    setIsGenerating(true);
    try {
      const { studyHoursPerDay, includeWeekends, blockDuration, breakDuration, startTime } = generationOptions;
      
      const response = await apiRequest("POST", "/api/generate-weekly-plan", {
        weekStart: weekDates[0].toISOString().split("T")[0],
        weekEnd: weekDates[6].toISOString().split("T")[0],
        studyHoursPerDay,
        blockDuration,
        breakDuration,
        startTime,
        includeWeekends,
        subjectIds: subjects.map(s => s.id),
      });
      
      const result = await response.json();
      
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/time-blocks/range", weekStart, weekEnd] });
        queryClient.invalidateQueries({ queryKey: ["/api/review-schedules"] });
        queryClient.invalidateQueries({ queryKey: ["/api/monthly-plans"] });
        setGenerateDialogOpen(false);
        
        const profileInfo = result.profile;
        toast({ 
          title: result.message,
          description: `${profileInfo.learningStyle === "visual" ? "시각형" : profileInfo.learningStyle === "auditory" ? "청각형" : profileInfo.learningStyle === "reading" ? "읽기/쓰기형" : "운동형"} 학습자 맞춤 (${profileInfo.animalType1} 유형, ${profileInfo.mbtiType})`,
        });
      } else {
        throw new Error(result.error || "생성 실패");
      }
    } catch (error) {
      toast({ title: "계획 생성에 실패했습니다", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const navigateWeek = (direction: number) => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + direction * 7);
    setCurrentWeekStart(newStart);
  };

  const getBlocksForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return weeklyBlocks.filter(b => b.blockDate === dateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const completedCount = weeklyBlocks.filter(b => b.isCompleted).length;
  const totalCount = weeklyBlocks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigateWeek(-1)} data-testid="button-prev-week">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <p className="font-bold text-lg">
              {currentWeekStart.getFullYear()}년 {currentWeekStart.getMonth() + 1}월
            </p>
            <p className="text-sm text-muted-foreground">
              {formatDateKR(weekDates[0])} ~ {formatDateKR(weekDates[6])}
            </p>
          </div>
          <Button variant="outline" size="icon" onClick={() => navigateWeek(1)} data-testid="button-next-week">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const today = new Date();
              const day = today.getDay();
              const diff = today.getDate() - day + (day === 0 ? -6 : 1);
              const monday = new Date(today);
              monday.setDate(diff);
              setCurrentWeekStart(monday);
            }}
            data-testid="button-this-week"
          >
            이번 주
          </Button>
          <Dialog open={weeklyReflectionOpen} onOpenChange={setWeeklyReflectionOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-weekly-reflection">
                <Brain className="h-4 w-4 mr-2" />
                주간 회고
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>주간 회고</DialogTitle>
                <DialogDescription>이번 주 학습을 돌아보세요</DialogDescription>
              </DialogHeader>
              <ReflectionForm
                existingReflection={weeklyReflection ?? null}
                selectedDate={weekStart}
                onSubmit={(data) => {
                  if (weeklyReflection?.id) {
                    updateReflectionMutation.mutate({ id: weeklyReflection.id, data });
                  } else {
                    createReflectionMutation.mutate({ ...data, reflectionDate: weekStart, reflectionType: "weekly" });
                  }
                }}
                isPending={createReflectionMutation.isPending || updateReflectionMutation.isPending}
              />
            </DialogContent>
          </Dialog>
          <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default" data-testid="button-generate-weekly-plan">
                <Sparkles className="h-4 w-4 mr-2" />
                자동 생성
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>주간 계획 자동 생성</DialogTitle>
                <DialogDescription>학습 옵션을 설정하고 계획을 자동으로 생성하세요</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>하루 학습 시간 (시간)</Label>
                  <Select 
                    value={String(generationOptions.studyHoursPerDay)}
                    onValueChange={(v) => setGenerationOptions(prev => ({ ...prev, studyHoursPerDay: Number(v) }))}
                  >
                    <SelectTrigger data-testid="select-study-hours">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(h => (
                        <SelectItem key={h} value={String(h)}>{h}시간</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>학습 블록 길이 (분)</Label>
                  <Select 
                    value={String(generationOptions.blockDuration)}
                    onValueChange={(v) => setGenerationOptions(prev => ({ ...prev, blockDuration: Number(v) }))}
                  >
                    <SelectTrigger data-testid="select-block-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[25, 30, 45, 50, 60, 90].map(m => (
                        <SelectItem key={m} value={String(m)}>{m}분</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>휴식 시간 (분)</Label>
                  <Select 
                    value={String(generationOptions.breakDuration)}
                    onValueChange={(v) => setGenerationOptions(prev => ({ ...prev, breakDuration: Number(v) }))}
                  >
                    <SelectTrigger data-testid="select-break-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 10, 15, 20, 30].map(m => (
                        <SelectItem key={m} value={String(m)}>{m}분</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>학습 시작 시간</Label>
                  <Input
                    type="time"
                    value={generationOptions.startTime}
                    onChange={(e) => setGenerationOptions(prev => ({ ...prev, startTime: e.target.value }))}
                    data-testid="input-start-time"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="include-weekends"
                    checked={generationOptions.includeWeekends}
                    onCheckedChange={(checked) => setGenerationOptions(prev => ({ ...prev, includeWeekends: checked as boolean }))}
                    data-testid="checkbox-include-weekends"
                  />
                  <Label htmlFor="include-weekends">주말 포함</Label>
                </div>
                
                {userTestResult && (
                  <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg text-sm" data-testid="personalization-info">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <p className="font-medium text-primary">개인화 학습 설정</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <span className="text-muted-foreground">학습 유형:</span>
                        <Badge variant="secondary" className="text-xs">
                          {learningStyle ? LEARNING_STYLE_NAMES[learningStyle] : "미설정"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-muted-foreground">MBTI:</span>
                        <Badge variant="secondary" className="text-xs">
                          {userTestResult.mbtiType || "미설정"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-muted-foreground">동물 유형:</span>
                        <Badge variant="secondary" className="text-xs">
                          {userTestResult.animalType1 || "미설정"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-muted-foreground">세부 유형:</span>
                        <Badge variant="secondary" className="text-xs">
                          {userTestResult.animalType2 || "미설정"}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      위 정보를 기반으로 맞춤형 학습 계획이 생성됩니다
                    </p>
                  </div>
                )}
                
                {!userTestResult && (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg text-sm" data-testid="no-profile-warning">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                      <p className="text-amber-700 dark:text-amber-400">학습 성향 테스트를 완료하면 더 개인화된 계획을 생성할 수 있어요!</p>
                    </div>
                  </div>
                )}

                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">생성 예상</p>
                  <p className="text-muted-foreground">
                    {generationOptions.includeWeekends ? 7 : 5}일 x {Math.ceil((generationOptions.studyHoursPerDay * 60) / generationOptions.blockDuration)}블록 = 약 {(generationOptions.includeWeekends ? 7 : 5) * Math.ceil((generationOptions.studyHoursPerDay * 60) / generationOptions.blockDuration)}개 학습 블록
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    (학습 {generationOptions.studyHoursPerDay}시간 = {generationOptions.blockDuration}분 블록 x {Math.ceil((generationOptions.studyHoursPerDay * 60) / generationOptions.blockDuration)}개)
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setGenerateDialogOpen(false)} data-testid="button-cancel-generate">
                    취소
                  </Button>
                  <Button onClick={generateWeeklyPlan} disabled={isGenerating} data-testid="button-confirm-generate">
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        생성 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        계획 생성
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">주간 현황</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary">{completionRate}%</p>
              <p className="text-sm text-muted-foreground">완료율</p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">계획된 블록</span>
                <span className="font-medium">{totalCount}개</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">완료</span>
                <span className="font-medium text-green-600">{completedCount}개</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">미완료</span>
                <span className="font-medium text-amber-600">{totalCount - completedCount}개</span>
              </div>
            </div>
            {weeklyReflection && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-2">주간 회고 요약</p>
                {weeklyReflection.goodPoints && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{weeklyReflection.goodPoints}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">주간 시간표</CardTitle>
            <CardDescription>일별 학습 계획을 확인하세요</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {weekDates.map((date, idx) => {
                const blocks = getBlocksForDate(date);
                const isToday = date.toDateString() === new Date().toDateString();
                const completed = blocks.filter(b => b.isCompleted).length;
                
                return (
                  <div
                    key={idx}
                    className={`border rounded-lg p-2 min-h-[200px] cursor-pointer hover-elevate ${isToday ? "border-primary bg-primary/5" : ""}`}
                    onClick={() => {
                      setSelectedDayDate(date);
                      setDayDetailOpen(true);
                    }}
                    data-testid={`week-day-${idx}`}
                  >
                    <div className="text-center mb-2">
                      <p className={`text-xs ${idx >= 5 ? "text-red-500" : "text-muted-foreground"}`}>{dayNames[idx]}</p>
                      <p className={`font-bold ${isToday ? "text-primary" : ""}`}>{date.getDate()}</p>
                      {blocks.length > 0 && (
                        <Badge variant="secondary" className="text-xs mt-1">
                          {completed}/{blocks.length}
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-1">
                      {blocks.slice(0, 4).map((block) => {
                        const subject = subjects.find(s => s.id === block.subjectId);
                        return (
                          <div
                            key={block.id}
                            className={`text-xs p-1 rounded ${block.isCompleted ? "bg-green-100 dark:bg-green-900/30" : "bg-muted/50"}`}
                            title={block.title}
                          >
                            <p className="truncate font-medium" style={{ color: subject?.color || undefined }}>
                              {block.startTime.slice(0, 5)}
                            </p>
                            <p className="truncate text-muted-foreground">{block.title}</p>
                          </div>
                        );
                      })}
                      {blocks.length > 4 && (
                        <p className="text-xs text-center text-muted-foreground">+{blocks.length - 4}개</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <DateDetailDialog
              open={dayDetailOpen}
              onOpenChange={setDayDetailOpen}
              date={selectedDayDate}
              blocks={selectedDayDate ? getBlocksForDate(selectedDayDate) : []}
              subjects={subjects}
            />
          </CardContent>
        </Card>
      </div>

      <StudyQuizPanel
        plannerType="weekly"
        dateRange={{ start: weekStart, end: weekEnd }}
        subjects={subjects}
      />
    </div>
  );
}

function MonthlyPlanTab({ subjects }: { subjects: Subject[] }) {
  const { toast } = useToast();
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDayNum, setSelectedDayNum] = useState<number | null>(null);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [subjectDetailOpen, setSubjectDetailOpen] = useState(false);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationOptions, setGenerationOptions] = useState({
    studyHoursPerDay: 3,
    includeWeekends: true,
    blockDuration: 50,
    breakDuration: 10,
    startTime: "16:00",
    skipExistingDays: true,
  });
  
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPadding = (firstDay.getDay() + 6) % 7;
  
  const monthStart = firstDay.toISOString().split("T")[0];
  const monthEnd = lastDay.toISOString().split("T")[0];

  const { data: monthlyBlocks = [] } = useQuery<TimeBlock[]>({
    queryKey: ["/api/time-blocks/month", monthStart],
    queryFn: async () => {
      const allBlocks: TimeBlock[] = [];
      for (let d = 1; d <= lastDay.getDate(); d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const res = await fetch(`/api/time-blocks/${dateStr}`);
        const blocks = await res.json();
        if (Array.isArray(blocks)) {
          allBlocks.push(...blocks);
        }
      }
      return allBlocks;
    },
  });

  const { data: monthlyReflection } = useQuery<Reflection | null>({
    queryKey: ["/api/reflections", monthStart, "monthly"],
    queryFn: async () => {
      const res = await fetch(`/api/reflections/${monthStart}/monthly`);
      return res.json();
    },
  });

  const navigateMonth = (direction: number) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
  };

  const createTimeBlockMutation = useMutation({
    mutationFn: async (block: { blockDate: string; startTime: string; endTime: string; title: string; subjectId?: string; blockType?: string; notes?: string }) => {
      return await apiRequest("POST", "/api/time-blocks", block);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks/month", monthStart] });
    },
  });

  const generateMonthlyPlan = async () => {
    if (subjects.length === 0) {
      toast({ title: "과목을 먼저 추가해주세요", variant: "destructive" });
      return;
    }
    
    setIsGenerating(true);
    try {
      const { studyHoursPerDay, includeWeekends, blockDuration, breakDuration, startTime, skipExistingDays } = generationOptions;
      const totalStudyMinutes = studyHoursPerDay * 60;
      const blocksPerDay = Math.ceil(totalStudyMinutes / blockDuration);
      
      let subjectIndex = 0;
      let createdCount = 0;
      
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        const dayOfWeek = date.getDay();
        
        if (!includeWeekends && (dayOfWeek === 0 || dayOfWeek === 6)) continue;
        
        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const existingBlocks = monthlyBlocks.filter(b => b.blockDate === dateStr);
        
        if (skipExistingDays && existingBlocks.length > 0) continue;
        
        const [startHour, startMinute] = startTime.split(":").map(Number);
        let currentMinutes = startHour * 60 + startMinute;
        
        const isTimeSlotTaken = (start: number, end: number) => {
          const startStr = `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`;
          const endStr = `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
          return existingBlocks.some(block => {
            return !(endStr <= block.startTime || startStr >= block.endTime);
          });
        };
        
        let blocksCreated = 0;
        const maxAttempts = blocksPerDay + 10;
        let attempts = 0;
        
        while (blocksCreated < blocksPerDay && attempts < maxAttempts && currentMinutes < 23 * 60) {
          attempts++;
          const endMinutes = currentMinutes + blockDuration;
          
          if (isTimeSlotTaken(currentMinutes, endMinutes)) {
            currentMinutes += 30;
            continue;
          }
          
          const subject = subjects[subjectIndex % subjects.length];
          subjectIndex++;
          
          const startTimeStr = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`;
          const endTimeStr = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
          
          await createTimeBlockMutation.mutateAsync({
            blockDate: dateStr,
            startTime: startTimeStr,
            endTime: endTimeStr,
            title: `${subject.name} 학습`,
            subjectId: subject.id,
            blockType: "study",
            notes: "자동 생성된 학습 블록",
          });
          
          blocksCreated++;
          createdCount++;
          currentMinutes = endMinutes + breakDuration;
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks/month", monthStart] });
      setGenerateDialogOpen(false);
      toast({ title: `${createdCount}개의 학습 블록이 생성되었습니다` });
    } catch (error) {
      toast({ title: "계획 생성에 실패했습니다", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const getBlocksForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return monthlyBlocks.filter(b => b.blockDate === dateStr);
  };

  const daysInMonth = lastDay.getDate();
  const totalDays = startPadding + daysInMonth;
  const weeks = Math.ceil(totalDays / 7);
  
  const completedCount = monthlyBlocks.filter(b => b.isCompleted).length;
  const totalCount = monthlyBlocks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const subjectStats = subjects.map(subject => {
    const subjectBlocks = monthlyBlocks.filter(b => b.subjectId === subject.id);
    const completed = subjectBlocks.filter(b => b.isCompleted).length;
    return {
      subject,
      total: subjectBlocks.length,
      completed,
      rate: subjectBlocks.length > 0 ? Math.round((completed / subjectBlocks.length) * 100) : 0,
    };
  }).filter(s => s.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)} data-testid="button-prev-month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <p className="font-bold text-xl">{year}년 {month + 1}월</p>
          </div>
          <Button variant="outline" size="icon" onClick={() => navigateMonth(1)} data-testid="button-next-month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentMonth(new Date())}
            data-testid="button-this-month"
          >
            이번 달
          </Button>
          <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default" data-testid="button-generate-monthly-plan">
                <Sparkles className="h-4 w-4 mr-2" />
                자동 생성
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>월간 계획 자동 생성</DialogTitle>
                <DialogDescription>한 달 동안의 학습 계획을 자동으로 생성합니다</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>하루 학습 시간 (시간)</Label>
                  <Select 
                    value={String(generationOptions.studyHoursPerDay)}
                    onValueChange={(v) => setGenerationOptions(prev => ({ ...prev, studyHoursPerDay: Number(v) }))}
                  >
                    <SelectTrigger data-testid="select-monthly-study-hours">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(h => (
                        <SelectItem key={h} value={String(h)}>{h}시간</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>학습 블록 길이 (분)</Label>
                  <Select 
                    value={String(generationOptions.blockDuration)}
                    onValueChange={(v) => setGenerationOptions(prev => ({ ...prev, blockDuration: Number(v) }))}
                  >
                    <SelectTrigger data-testid="select-monthly-block-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[25, 30, 45, 50, 60, 90].map(m => (
                        <SelectItem key={m} value={String(m)}>{m}분</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>휴식 시간 (분)</Label>
                  <Select 
                    value={String(generationOptions.breakDuration)}
                    onValueChange={(v) => setGenerationOptions(prev => ({ ...prev, breakDuration: Number(v) }))}
                  >
                    <SelectTrigger data-testid="select-monthly-break-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 10, 15, 20, 30].map(m => (
                        <SelectItem key={m} value={String(m)}>{m}분</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>학습 시작 시간</Label>
                  <Input
                    type="time"
                    value={generationOptions.startTime}
                    onChange={(e) => setGenerationOptions(prev => ({ ...prev, startTime: e.target.value }))}
                    data-testid="input-monthly-start-time"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="monthly-include-weekends"
                    checked={generationOptions.includeWeekends}
                    onCheckedChange={(checked) => setGenerationOptions(prev => ({ ...prev, includeWeekends: checked as boolean }))}
                    data-testid="checkbox-monthly-include-weekends"
                  />
                  <Label htmlFor="monthly-include-weekends">주말 포함</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="skip-existing-days"
                    checked={generationOptions.skipExistingDays}
                    onCheckedChange={(checked) => setGenerationOptions(prev => ({ ...prev, skipExistingDays: checked as boolean }))}
                    data-testid="checkbox-skip-existing-days"
                  />
                  <Label htmlFor="skip-existing-days">이미 계획이 있는 날 건너뛰기</Label>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">생성 예상</p>
                  <p className="text-muted-foreground">
                    {daysInMonth}일 x {Math.ceil((generationOptions.studyHoursPerDay * 60) / generationOptions.blockDuration)}블록 = 최대 {daysInMonth * Math.ceil((generationOptions.studyHoursPerDay * 60) / generationOptions.blockDuration)}개 학습 블록
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    (학습 {generationOptions.studyHoursPerDay}시간 = {generationOptions.blockDuration}분 블록 x {Math.ceil((generationOptions.studyHoursPerDay * 60) / generationOptions.blockDuration)}개)
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setGenerateDialogOpen(false)} data-testid="button-cancel-monthly-generate">
                    취소
                  </Button>
                  <Button onClick={generateMonthlyPlan} disabled={isGenerating} data-testid="button-confirm-monthly-generate">
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        생성 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        계획 생성
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">월간 통계</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary">{completionRate}%</p>
              <p className="text-sm text-muted-foreground">월간 완료율</p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">총 학습 블록</span>
                <span className="font-medium">{totalCount}개</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">완료</span>
                <span className="font-medium text-green-600">{completedCount}개</span>
              </div>
            </div>
            <div className="pt-4 border-t">
              <p className="text-sm font-medium mb-2">과목별 학습량</p>
              <p className="text-xs text-muted-foreground mb-2">클릭하여 상세 보기</p>
              <div className="space-y-2">
                {subjectStats.slice(0, 5).map(({ subject, total, rate }) => (
                  <div 
                    key={subject.id} 
                    className="flex items-center gap-2 cursor-pointer hover-elevate p-1 rounded"
                    onClick={() => {
                      setSelectedSubject(subject);
                      setSubjectDetailOpen(true);
                    }}
                    data-testid={`subject-stat-${subject.id}`}
                  >
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: subject.color || undefined }} />
                    <span className="flex-1 text-xs truncate">{subject.name}</span>
                    <Badge variant="secondary" className="text-xs">{total}개</Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">월간 캘린더</CardTitle>
            <CardDescription>월별 학습 현황을 확인하세요</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1">
              {["월", "화", "수", "목", "금", "토", "일"].map((day, idx) => (
                <div key={day} className={`text-center text-sm font-medium py-2 ${idx >= 5 ? "text-red-500" : "text-muted-foreground"}`}>
                  {day}
                </div>
              ))}
              {Array.from({ length: weeks * 7 }, (_, i) => {
                const dayNum = i - startPadding + 1;
                const isValidDay = dayNum > 0 && dayNum <= daysInMonth;
                const blocks = isValidDay ? getBlocksForDate(dayNum) : [];
                const isToday = isValidDay && 
                  new Date().getFullYear() === year &&
                  new Date().getMonth() === month &&
                  new Date().getDate() === dayNum;
                const completed = blocks.filter(b => b.isCompleted).length;
                
                return (
                  <div
                    key={i}
                    className={`border rounded p-1 min-h-[60px] ${!isValidDay ? "bg-muted/20" : "cursor-pointer hover-elevate"} ${isToday ? "border-primary bg-primary/5" : ""}`}
                    onClick={() => {
                      if (isValidDay) {
                        setSelectedDayNum(dayNum);
                        setDayDetailOpen(true);
                      }
                    }}
                    data-testid={isValidDay ? `month-day-${dayNum}` : undefined}
                  >
                    {isValidDay && (
                      <>
                        <p className={`text-xs font-medium ${isToday ? "text-primary" : ""}`}>{dayNum}</p>
                        {blocks.length > 0 && (
                          <div className="mt-1">
                            <div className={`h-1.5 rounded-full ${completed === blocks.length ? "bg-green-500" : completed > 0 ? "bg-amber-500" : "bg-muted"}`} />
                            <p className="text-[10px] text-muted-foreground mt-0.5">{completed}/{blocks.length}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <DateDetailDialog
        open={dayDetailOpen}
        onOpenChange={setDayDetailOpen}
        date={selectedDayNum ? new Date(year, month, selectedDayNum) : null}
        blocks={selectedDayNum ? getBlocksForDate(selectedDayNum) : []}
        subjects={subjects}
      />
      
      <SubjectStudyDetailDialog
        open={subjectDetailOpen}
        onOpenChange={setSubjectDetailOpen}
        subject={selectedSubject}
        blocks={selectedSubject ? monthlyBlocks.filter(b => b.subjectId === selectedSubject.id) : []}
        monthYear={`${year}년 ${month + 1}월`}
      />

      <StudyQuizPanel
        plannerType="monthly"
        dateRange={{ start: monthStart, end: monthEnd }}
        subjects={subjects}
      />
    </div>
  );
}

type ExamPlan = {
  targetScore: string;
  studyPlan: string;
  weakPoints: string;
  examScope: string;
  selectedWeekIds: string[];
};

function ExamPlanTab({ subjects, examType }: { subjects: Subject[]; examType: "midterm" | "final" }) {
  const { toast } = useToast();
  const examName = examType === "midterm" ? "중간고사" : "기말고사";
  
  const [examDate, setExamDate] = useState(() => {
    const today = new Date();
    if (examType === "midterm") {
      if (today.getMonth() < 4) {
        return `${today.getFullYear()}-04-20`;
      } else if (today.getMonth() < 10) {
        return `${today.getFullYear()}-10-15`;
      }
    } else {
      if (today.getMonth() < 7) {
        return `${today.getFullYear()}-07-10`;
      } else {
        return `${today.getFullYear()}-12-15`;
      }
    }
    return today.toISOString().split("T")[0];
  });

  const [scopeSelectorOpen, setScopeSelectorOpen] = useState<string | null>(null);

  const defaultExamPlansByName: Record<string, Omit<ExamPlan, 'selectedWeekIds'>> = {
    "국어": { targetScore: "90점", studyPlan: "교과서 3회독 + 기출 문제 50문항", weakPoints: "비문학 독해, 문법", examScope: "" },
    "수학": { targetScore: "95점", studyPlan: "개념정리 + 문제집 2회독", weakPoints: "함수의 극한, 미분", examScope: "" },
    "영어": { targetScore: "88점", studyPlan: "단어 암기 + 독해 지문 100개", weakPoints: "관계대명사, 가정법", examScope: "" },
    "한국사": { targetScore: "92점", studyPlan: "연표 암기 + 기출 분석", weakPoints: "일제강점기, 근현대사", examScope: "" },
    "통합사회": { targetScore: "85점", studyPlan: "개념 정리 + 탐구 활동", weakPoints: "인권, 시장경제", examScope: "" },
    "통합과학": { targetScore: "90점", studyPlan: "실험 정리 + 문제 풀이", weakPoints: "화학 반응, 에너지", examScope: "" },
    "과학탐구실험": { targetScore: "95점", studyPlan: "실험 보고서 완성", weakPoints: "데이터 분석", examScope: "" },
  };

  const getDefaultExamPlans = () => {
    const plans: Record<string, ExamPlan> = {};
    subjects.forEach(subject => {
      const defaultPlan = defaultExamPlansByName[subject.name];
      if (defaultPlan) {
        plans[subject.id] = { ...defaultPlan, selectedWeekIds: [] };
      } else {
        plans[subject.id] = { targetScore: "", studyPlan: "", weakPoints: "", examScope: "", selectedWeekIds: [] };
      }
    });
    return plans;
  };

  const [subjectPlans, setSubjectPlans] = useState<Record<string, ExamPlan>>(() => getDefaultExamPlans());
  const [saveExamPlanOpen, setSaveExamPlanOpen] = useState(false);

  // Fetch weekly contents for all subjects
  const { data: allWeeklyContents = {} } = useQuery<Record<string, WeeklyContent[]>>({
    queryKey: ["/api/all-weekly-contents", subjects.map(s => s.id).join(",")],
    queryFn: async () => {
      const result: Record<string, WeeklyContent[]> = {};
      for (const subject of subjects) {
        try {
          const res = await fetch(`/api/subjects/${subject.id}/weekly-contents`);
          if (res.ok) {
            result[subject.id] = await res.json();
          } else {
            result[subject.id] = [];
          }
        } catch {
          result[subject.id] = [];
        }
      }
      return result;
    },
    enabled: subjects.length > 0,
  });

  const daysUntilExam = Math.ceil((new Date(examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  const { data: examBlocks = [] } = useQuery<TimeBlock[]>({
    queryKey: ["/api/time-blocks/exam", examDate, examType],
    queryFn: async () => {
      const allBlocks: TimeBlock[] = [];
      const endDate = new Date(examDate);
      const startDate = new Date(examDate);
      startDate.setDate(startDate.getDate() - 14);
      
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split("T")[0];
        const res = await fetch(`/api/time-blocks/${dateStr}`);
        const blocks = await res.json();
        if (Array.isArray(blocks)) {
          allBlocks.push(...blocks);
        }
      }
      return allBlocks;
    },
  });

  const handleSubjectPlanChange = (subjectId: string, field: string, value: string | string[]) => {
    setSubjectPlans(prev => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId] || { targetScore: "", studyPlan: "", weakPoints: "", examScope: "", selectedWeekIds: [] },
        [field]: value,
      },
    }));
  };

  const handleWeekToggle = (subjectId: string, weekId: string, checked: boolean) => {
    const currentPlan = subjectPlans[subjectId] || { targetScore: "", studyPlan: "", weakPoints: "", examScope: "", selectedWeekIds: [] };
    const currentWeekIds = currentPlan.selectedWeekIds || [];
    const newWeekIds = checked 
      ? [...currentWeekIds, weekId]
      : currentWeekIds.filter(id => id !== weekId);
    
    const weeklyContents = allWeeklyContents[subjectId] || [];
    const selectedContents = weeklyContents.filter(wc => newWeekIds.includes(wc.id));
    const examScopeText = selectedContents
      .sort((a, b) => a.week - b.week)
      .map(wc => `${wc.week}주차: ${wc.title}`)
      .join(', ');
    
    setSubjectPlans(prev => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId] || { targetScore: "", studyPlan: "", weakPoints: "", examScope: "", selectedWeekIds: [] },
        selectedWeekIds: newWeekIds,
        examScope: examScopeText,
      },
    }));
  };

  const subjectStats = subjects.map(subject => {
    const subjectBlocks = examBlocks.filter(b => b.subjectId === subject.id);
    const completed = subjectBlocks.filter(b => b.isCompleted).length;
    const plan = subjectPlans[subject.id] || { targetScore: "", studyPlan: "", weakPoints: "", examScope: "", selectedWeekIds: [] };
    return {
      subject,
      total: subjectBlocks.length,
      completed,
      ...plan,
    };
  });

  const totalStudyBlocks = examBlocks.length;
  const completedBlocks = examBlocks.filter(b => b.isCompleted).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {examType === "midterm" ? (
              <FileText className="h-6 w-6 text-primary" />
            ) : (
              <Award className="h-6 w-6 text-primary" />
            )}
            <h2 className="text-xl font-bold">{examName} 플래너</h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Label>시험일:</Label>
            <Input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-40"
              data-testid="input-exam-date"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Flame className={`h-8 w-8 mx-auto mb-2 ${daysUntilExam <= 7 ? "text-red-500" : daysUntilExam <= 14 ? "text-amber-500" : "text-primary"}`} />
              <p className="text-4xl font-bold">D-{Math.max(0, daysUntilExam)}</p>
              <p className="text-sm text-muted-foreground mt-1">{examName}까지</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <BookMarked className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-4xl font-bold">{totalStudyBlocks}</p>
              <p className="text-sm text-muted-foreground mt-1">시험 대비 학습 블록</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-4xl font-bold">{completedBlocks}/{totalStudyBlocks}</p>
              <p className="text-sm text-muted-foreground mt-1">완료한 학습</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">과목별 시험 대비 계획</CardTitle>
          <CardDescription>각 과목의 목표 점수와 학습 계획을 세우세요</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subjects.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">등록된 과목이 없습니다. 과목을 먼저 추가해주세요.</p>
            ) : (
              subjects.map((subject) => {
                const stats = subjectStats.find(s => s.subject.id === subject.id);
                return (
                  <div key={subject.id} className="border rounded-lg p-4" data-testid={`exam-subject-${subject.id}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-4 w-4 rounded-full" style={{ backgroundColor: subject.color || undefined }} />
                      <h3 className="font-medium">{subject.name}</h3>
                      {stats && stats.total > 0 && (
                        <Badge variant="secondary">{stats.completed}/{stats.total} 완료</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                      <div className="space-y-1">
                        <Label className="text-xs">목표 점수</Label>
                        <Input
                          placeholder="예: 90점"
                          value={subjectPlans[subject.id]?.targetScore || ""}
                          onChange={(e) => handleSubjectPlanChange(subject.id, "targetScore", e.target.value)}
                          data-testid={`input-target-${subject.id}`}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">학습 계획</Label>
                        <Input
                          placeholder="예: 문제집 2회독"
                          value={subjectPlans[subject.id]?.studyPlan || ""}
                          onChange={(e) => handleSubjectPlanChange(subject.id, "studyPlan", e.target.value)}
                          data-testid={`input-plan-${subject.id}`}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">취약 단원</Label>
                        <Input
                          placeholder="예: 함수의 극한"
                          value={subjectPlans[subject.id]?.weakPoints || ""}
                          onChange={(e) => handleSubjectPlanChange(subject.id, "weakPoints", e.target.value)}
                          data-testid={`input-weak-${subject.id}`}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">시험 범위</Label>
                        <Popover open={scopeSelectorOpen === subject.id} onOpenChange={(open) => setScopeSelectorOpen(open ? subject.id : null)}>
                          <PopoverTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              data-testid={`button-select-scope-${subject.id}`}
                            >
                              <BookOpen className="h-3 w-3 mr-1" />
                              주차별 내용에서 선택
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80" align="end">
                            <div className="space-y-3">
                              <div className="font-medium text-sm">주차별 내용 선택</div>
                              {(allWeeklyContents[subject.id] || []).length === 0 ? (
                                <p className="text-sm text-muted-foreground py-2">
                                  등록된 주차별 내용이 없습니다. 과목 상세 페이지에서 주차별 내용을 추가해주세요.
                                </p>
                              ) : (
                                <ScrollArea className="h-60">
                                  <div className="space-y-2 pr-4">
                                    {(allWeeklyContents[subject.id] || [])
                                      .sort((a, b) => a.week - b.week)
                                      .map((wc) => (
                                        <div key={wc.id} className="flex items-start gap-2">
                                          <Checkbox
                                            id={`week-${wc.id}`}
                                            checked={(subjectPlans[subject.id]?.selectedWeekIds || []).includes(wc.id)}
                                            onCheckedChange={(checked) => handleWeekToggle(subject.id, wc.id, checked as boolean)}
                                            data-testid={`checkbox-week-${wc.id}`}
                                          />
                                          <label 
                                            htmlFor={`week-${wc.id}`}
                                            className="text-sm leading-tight cursor-pointer"
                                          >
                                            <span className="font-medium">{wc.week}주차</span>
                                            <span className="text-muted-foreground ml-1">: {wc.title}</span>
                                            {wc.content && (
                                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{wc.content}</p>
                                            )}
                                          </label>
                                        </div>
                                      ))}
                                  </div>
                                </ScrollArea>
                              )}
                              <div className="flex justify-end">
                                <Button 
                                  size="sm" 
                                  onClick={() => setScopeSelectorOpen(null)}
                                  data-testid={`button-close-scope-${subject.id}`}
                                >
                                  확인
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <Textarea
                        placeholder="시험 범위를 입력하세요 (예: 1단원~3단원, 1주차~8주차)"
                        value={subjectPlans[subject.id]?.examScope || ""}
                        onChange={(e) => handleSubjectPlanChange(subject.id, "examScope", e.target.value)}
                        className="min-h-[60px] text-sm"
                        data-testid={`input-scope-${subject.id}`}
                      />
                      {(subjectPlans[subject.id]?.selectedWeekIds || []).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {(subjectPlans[subject.id]?.selectedWeekIds || []).map((weekId) => {
                            const wc = (allWeeklyContents[subject.id] || []).find(w => w.id === weekId);
                            return wc ? (
                              <Badge 
                                key={weekId} 
                                variant="secondary" 
                                className="text-xs"
                                data-testid={`badge-week-${weekId}`}
                              >
                                {wc.week}주차
                                <button
                                  onClick={() => handleWeekToggle(subject.id, weekId, false)}
                                  className="ml-1 hover:text-destructive"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">시험 대비 팁</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">2주 전</h4>
              <ul className="text-sm space-y-1 text-blue-600 dark:text-blue-400">
                <li>• 시험 범위 전체 복습 시작</li>
                <li>• 취약 단원 파악 및 보충</li>
                <li>• 기출 문제 풀이 시작</li>
              </ul>
            </div>
            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
              <h4 className="font-medium text-amber-700 dark:text-amber-300 mb-2">1주 전</h4>
              <ul className="text-sm space-y-1 text-amber-600 dark:text-amber-400">
                <li>• 오답 노트 정리 및 반복</li>
                <li>• 실전 모의고사 풀이</li>
                <li>• 시간 분배 연습</li>
              </ul>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <h4 className="font-medium text-red-700 dark:text-red-300 mb-2">시험 전날</h4>
              <ul className="text-sm space-y-1 text-red-600 dark:text-red-400">
                <li>• 핵심 개념 빠르게 훑기</li>
                <li>• 자주 틀리는 문제 확인</li>
                <li>• 충분한 수면 취하기</li>
              </ul>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h4 className="font-medium text-green-700 dark:text-green-300 mb-2">시험 당일</h4>
              <ul className="text-sm space-y-1 text-green-600 dark:text-green-400">
                <li>• 여유있게 기상 및 아침 식사</li>
                <li>• 필기구, 신분증 확인</li>
                <li>• 긍정적인 마음가짐 유지</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <StudyQuizPanel
        plannerType={examType}
        dateRange={{ 
          start: (() => {
            const start = new Date(examDate);
            start.setDate(start.getDate() - 14);
            return start.toISOString().split("T")[0];
          })(), 
          end: examDate 
        }}
        subjects={subjects}
        subjectIds={subjects.map(s => s.id)}
      />
    </div>
  );
}

function StrategyProgressCard() {
  const { data: userTestResult } = useQuery<UserTestResult | null>({
    queryKey: ["/api/user-test-results"],
  });

  const { data: strategyProgress, isLoading } = useQuery<StrategyProgress | null>({
    queryKey: ["/api/strategy-progress"],
  });

  const learningStyle: LearningStyleType | null = userTestResult 
    ? determinePrimaryLearningStyle(
        userTestResult.visualScore ?? 0,
        userTestResult.auditoryScore ?? 0,
        userTestResult.readingScore ?? 0,
        userTestResult.kinestheticScore ?? 0
      )
    : null;

  const strategyTypes: StrategyType[] = ["distributed", "retrieval", "elaboration", "interleaved", "concrete"];

  const getStrategyLevel = (strategy: StrategyType): StrategyLevel => {
    if (!strategyProgress) return 1;
    const levelKey = `${strategy}Level` as keyof StrategyProgress;
    return (strategyProgress[levelKey] as number || 1) as StrategyLevel;
  };

  const getStrategyPoints = (strategy: StrategyType): number => {
    if (!strategyProgress) return 0;
    const pointsKey = `${strategy}Points` as keyof StrategyProgress;
    return strategyProgress[pointsKey] as number || 0;
  };

  const getLevelColor = (level: number): string => {
    switch (level) {
      case 1: return "text-gray-600 dark:text-gray-400";
      case 2: return "text-green-600 dark:text-green-400";
      case 3: return "text-blue-600 dark:text-blue-400";
      case 4: return "text-purple-600 dark:text-purple-400";
      case 5: return "text-amber-600 dark:text-amber-400";
      default: return "text-gray-600";
    }
  };

  const getLevelBgColor = (level: number): string => {
    switch (level) {
      case 1: return "bg-gray-100 dark:bg-gray-800";
      case 2: return "bg-green-100 dark:bg-green-900/30";
      case 3: return "bg-blue-100 dark:bg-blue-900/30";
      case 4: return "bg-purple-100 dark:bg-purple-900/30";
      case 5: return "bg-amber-100 dark:bg-amber-900/30";
      default: return "bg-gray-100";
    }
  };

  const totalCompletedBlocks = strategyProgress?.totalCompletedBlocks || 0;
  const highFocusBlocks = strategyProgress?.highFocusCompletedBlocks || 0;
  const consecutiveHighFocus = strategyProgress?.consecutiveHighFocus || 0;

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            학습 전략 레벨
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-32 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">로딩 중...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          학습 전략 레벨
        </CardTitle>
        <CardDescription>
          {learningStyle 
            ? `${LEARNING_STYLE_NAMES[learningStyle]} 맞춤 학습`
            : "학습 성향 테스트를 완료하면 맞춤 학습법을 추천받을 수 있어요"
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {strategyTypes.map((strategy) => {
            const level = getStrategyLevel(strategy);
            const points = getStrategyPoints(strategy);
            const nextLevelPoints = STRATEGY_LEVELS.find(l => l.level === level + 1)?.requiredPoints || Infinity;
            const progress = level < 5 ? ((points / nextLevelPoints) * 100) : 100;
            
            return (
              <div
                key={strategy}
                className={`p-3 rounded-lg ${getLevelBgColor(level)} transition-all`}
                data-testid={`strategy-progress-${strategy}`}
              >
                <div className="text-center">
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    {STRATEGY_NAMES[strategy]}
                  </p>
                  <div className={`text-2xl font-bold ${getLevelColor(level)}`}>
                    Lv.{level}
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    {getLevelName(level)}
                  </p>
                  <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {points}P
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-lg font-bold">{totalCompletedBlocks}</span>
            </div>
            <p className="text-xs text-muted-foreground">완료 블록</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <Target className="h-4 w-4 text-blue-600" />
              <span className="text-lg font-bold">{highFocusBlocks}</span>
            </div>
            <p className="text-xs text-muted-foreground">고집중 블록</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <Flame className="h-4 w-4 text-orange-600" />
              <span className="text-lg font-bold">{consecutiveHighFocus}</span>
            </div>
            <p className="text-xs text-muted-foreground">연속 고집중</p>
          </div>
        </div>

        {!learningStyle && (
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <p className="text-sm text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 flex-shrink-0" />
              학습 성향 테스트를 완료하면 나에게 맞는 학습법으로 시간표를 자동 생성할 수 있어요!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function hasTimeOverlap(
  newStart: string,
  newEnd: string,
  existingStart: string,
  existingEnd: string
): boolean {
  const toMinutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };
  const newStartMin = toMinutes(newStart);
  const newEndMin = toMinutes(newEnd);
  const existingStartMin = toMinutes(existingStart);
  const existingEndMin = toMinutes(existingEnd);
  return newStartMin < existingEndMin && newEndMin > existingStartMin;
}

function AutoGenerateDialog({
  subjects,
  selectedDate,
  existingBlocks,
}: {
  subjects: Subject[];
  selectedDate: string;
  existingBlocks: TimeBlock[];
}) {
  const [open, setOpen] = useState(false);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [startHour, setStartHour] = useState("08");
  const [endHour, setEndHour] = useState("22");
  const [blockDuration, setBlockDuration] = useState("90");
  const [breakDuration, setBreakDuration] = useState("30");
  const [includeBuffer, setIncludeBuffer] = useState(true);
  const [useStrategyMode, setUseStrategyMode] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyType>("distributed");
  const { toast } = useToast();

  const dayOfWeek = new Date(selectedDate).getDay();
  const dayName = ["일", "월", "화", "수", "목", "금", "토"][dayOfWeek];
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const { data: userTestResult } = useQuery<UserTestResult | null>({
    queryKey: ["/api/user-test-results"],
  });

  const { data: strategyProgress } = useQuery<StrategyProgress | null>({
    queryKey: ["/api/strategy-progress"],
  });

  const learningStyle: LearningStyleType | null = userTestResult 
    ? determinePrimaryLearningStyle(
        userTestResult.visualScore ?? 0,
        userTestResult.auditoryScore ?? 0,
        userTestResult.readingScore ?? 0,
        userTestResult.kinestheticScore ?? 0
      )
    : null;

  const getStrategyLevel = (strategy: StrategyType): StrategyLevel => {
    if (!strategyProgress) return 1;
    const levelKey = `${strategy}Level` as keyof StrategyProgress;
    return (strategyProgress[levelKey] as number || 1) as StrategyLevel;
  };

  const getStrategyPoints = (strategy: StrategyType): number => {
    if (!strategyProgress) return 0;
    const pointsKey = `${strategy}Points` as keyof StrategyProgress;
    return strategyProgress[pointsKey] as number || 0;
  };

  const subjectMissions: Record<string, string[]> = {
    "국어": ["교과서 읽기", "문학 작품 분석", "비문학 독해 연습", "문법 정리", "기출 문제 풀이"],
    "수학": ["개념 정리", "문제집 풀이", "오답 노트 정리", "심화 문제 도전", "단원 복습"],
    "영어": ["단어 암기", "독해 지문 분석", "문법 정리", "듣기 연습", "작문 연습"],
    "한국사": ["연표 정리", "주제별 정리", "기출 분석", "핵심 개념 암기"],
    "통합사회": ["개념 정리", "탐구 활동", "시사 이슈 정리"],
    "통합과학": ["개념 정리", "실험 정리", "문제 풀이"],
    "과학탐구실험": ["실험 보고서 작성", "데이터 분석"],
  };

  const bulkCreateMutation = useMutation({
    mutationFn: async (blocks: { blockDate: string; startTime: string; endTime: string; title: string; subjectId?: string; mission?: string; isBuffer?: number; strategyType?: string; strategyLevel?: number }[]): Promise<{ created: number; blocks: TimeBlock[] }> => {
      const res = await apiRequest("POST", "/api/time-blocks/bulk", { blocks });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks", selectedDate] });
      setOpen(false);
      toast({ title: `${data.created}개의 시간 블록이 생성되었습니다` });
    },
    onError: () => {
      toast({ title: "시간 블록 생성에 실패했습니다", variant: "destructive" });
    },
  });

  const handleGenerate = () => {
    if (selectedSubjects.length === 0) {
      toast({ title: "과목을 선택해주세요", variant: "destructive" });
      return;
    }

    const blocks: { blockDate: string; startTime: string; endTime: string; title: string; subjectId?: string; mission?: string; isBuffer?: number; strategyType?: string; strategyLevel?: number }[] = [];
    let currentMinutes = parseInt(startHour) * 60;
    const endMinutes = parseInt(endHour) * 60;
    let subjectIndex = 0;

    if (useStrategyMode && learningStyle) {
      const level = getStrategyLevel(selectedStrategy);
      const studyMethods = getStudyMethods(learningStyle, selectedStrategy, level);
      
      if (studyMethods.length === 0) {
        toast({ title: "해당 조합의 학습 방법이 없습니다", variant: "destructive" });
        return;
      }

      let methodIndex = 0;
      const breakMin = parseInt(breakDuration);

      while (currentMinutes + 25 <= endMinutes) {
        const subjectId = selectedSubjects[subjectIndex % selectedSubjects.length];
        const subject = subjects.find(s => s.id === subjectId);
        const subjectName = subject?.name || "학습";
        
        const method = studyMethods[methodIndex % studyMethods.length];
        const blockMin = method.duration;

        if (currentMinutes + blockMin > endMinutes) break;

        const startH = Math.floor(currentMinutes / 60).toString().padStart(2, "0");
        const startM = (currentMinutes % 60).toString().padStart(2, "0");
        const endM = currentMinutes + blockMin;
        const endH = Math.floor(endM / 60).toString().padStart(2, "0");
        const endMM = (endM % 60).toString().padStart(2, "0");

        blocks.push({
          blockDate: selectedDate,
          startTime: `${startH}:${startM}`,
          endTime: `${endH}:${endMM}`,
          title: `[${STRATEGY_NAMES[selectedStrategy]}] ${subjectName}: ${method.name}`,
          subjectId,
          mission: method.description,
          isBuffer: 0,
          strategyType: selectedStrategy,
          strategyLevel: level,
        });

        currentMinutes += blockMin;
        subjectIndex++;
        methodIndex++;

        if (includeBuffer && currentMinutes + breakMin + 25 <= endMinutes) {
          const breakStartH = Math.floor(currentMinutes / 60).toString().padStart(2, "0");
          const breakStartM = (currentMinutes % 60).toString().padStart(2, "0");
          const breakEndM = currentMinutes + breakMin;
          const breakEndH = Math.floor(breakEndM / 60).toString().padStart(2, "0");
          const breakEndMM = (breakEndM % 60).toString().padStart(2, "0");

          blocks.push({
            blockDate: selectedDate,
            startTime: `${breakStartH}:${breakStartM}`,
            endTime: `${breakEndH}:${breakEndMM}`,
            title: "휴식 및 스트레칭",
            isBuffer: 1,
          });

          currentMinutes += breakMin;
        }
      }
    } else {
      const blockMin = parseInt(blockDuration);
      const breakMin = parseInt(breakDuration);

      while (currentMinutes + blockMin <= endMinutes) {
        const subjectId = selectedSubjects[subjectIndex % selectedSubjects.length];
        const subject = subjects.find(s => s.id === subjectId);
        const subjectName = subject?.name || "학습";
        
        const missions = subjectMissions[subjectName] || ["학습하기"];
        const mission = missions[Math.floor(Math.random() * missions.length)];

        const startH = Math.floor(currentMinutes / 60).toString().padStart(2, "0");
        const startM = (currentMinutes % 60).toString().padStart(2, "0");
        const endM = currentMinutes + blockMin;
        const endH = Math.floor(endM / 60).toString().padStart(2, "0");
        const endMM = (endM % 60).toString().padStart(2, "0");

        blocks.push({
          blockDate: selectedDate,
          startTime: `${startH}:${startM}`,
          endTime: `${endH}:${endMM}`,
          title: `${subjectName}: ${mission}`,
          subjectId,
          mission,
          isBuffer: 0,
        });

        currentMinutes += blockMin;
        subjectIndex++;

        if (includeBuffer && currentMinutes + breakMin + blockMin <= endMinutes) {
          const breakStartH = Math.floor(currentMinutes / 60).toString().padStart(2, "0");
          const breakStartM = (currentMinutes % 60).toString().padStart(2, "0");
          const breakEndM = currentMinutes + breakMin;
          const breakEndH = Math.floor(breakEndM / 60).toString().padStart(2, "0");
          const breakEndMM = (breakEndM % 60).toString().padStart(2, "0");

          blocks.push({
            blockDate: selectedDate,
            startTime: `${breakStartH}:${breakStartM}`,
            endTime: `${breakEndH}:${breakEndMM}`,
            title: "휴식 및 스트레칭",
            isBuffer: 1,
          });

          currentMinutes += breakMin;
        }
      }
    }

    const nonConflictingBlocks = blocks.filter(newBlock => {
      return !existingBlocks.some(existing => 
        hasTimeOverlap(newBlock.startTime, newBlock.endTime, existing.startTime, existing.endTime)
      );
    });

    if (nonConflictingBlocks.length === 0) {
      toast({ 
        title: "생성할 수 있는 시간대가 없습니다", 
        description: "선택한 시간대에 이미 다른 블록이 있습니다",
        variant: "destructive" 
      });
      return;
    }

    if (nonConflictingBlocks.length < blocks.length) {
      const skipped = blocks.length - nonConflictingBlocks.length;
      toast({ 
        title: `${skipped}개의 블록이 중복으로 건너뛰어졌습니다`,
        description: "기존 시간 블록과 겹치는 블록은 생성되지 않았습니다"
      });
    }

    bulkCreateMutation.mutate(nonConflictingBlocks);
  };

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subjectId) 
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const strategyTypes: StrategyType[] = ["distributed", "retrieval", "elaboration", "interleaved", "concrete"];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" data-testid="button-auto-generate">
          <Sparkles className="h-4 w-4 mr-2" />
          자동 생성
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>시간표 자동 생성</DialogTitle>
          <DialogDescription>
            {selectedDate} ({dayName}요일) {isWeekend ? "(주말)" : ""} 학습 계획을 자동으로 생성합니다
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <div>
                <Label className="text-sm font-medium">학습 전략 기반 생성</Label>
                <p className="text-xs text-muted-foreground">
                  {learningStyle ? `${LEARNING_STYLE_NAMES[learningStyle]} 스타일` : "학습 성향 테스트를 먼저 완료해주세요"}
                </p>
              </div>
            </div>
            <Switch
              checked={useStrategyMode}
              onCheckedChange={setUseStrategyMode}
              disabled={!learningStyle}
              data-testid="switch-strategy-mode"
            />
          </div>

          {useStrategyMode && learningStyle && (
            <div className="space-y-3 p-3 border rounded-lg">
              <Label className="text-sm font-medium">학습 전략 선택</Label>
              <div className="grid grid-cols-1 gap-2">
                {strategyTypes.map((strategy) => {
                  const level = getStrategyLevel(strategy);
                  const points = getStrategyPoints(strategy);
                  const nextLevelPoints = STRATEGY_LEVELS.find(l => l.level === level + 1)?.requiredPoints || Infinity;
                  const progress = level < 5 ? ((points / nextLevelPoints) * 100) : 100;
                  
                  return (
                    <div
                      key={strategy}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedStrategy === strategy
                          ? "border-primary bg-primary/5"
                          : "border-border hover-elevate"
                      }`}
                      onClick={() => setSelectedStrategy(strategy)}
                      data-testid={`strategy-${strategy}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{STRATEGY_NAMES[strategy]}</span>
                          <Badge variant="secondary" className="text-xs">
                            Lv.{level} {getLevelName(level)}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">{points}P</span>
                      </div>
                      <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {learningStyle && (
                <div className="mt-3 p-2 bg-muted/50 rounded text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Lightbulb className="h-3 w-3" />
                    <span>
                      {LEARNING_STYLE_NAMES[learningStyle]} 맞춤 {STRATEGY_NAMES[selectedStrategy]} 학습법이 적용됩니다
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <Label className="text-sm font-medium mb-2 block">학습할 과목 선택</Label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((subject) => (
                <Badge
                  key={subject.id}
                  variant={selectedSubjects.includes(subject.id) ? "default" : "outline"}
                  className="cursor-pointer"
                  style={selectedSubjects.includes(subject.id) ? { backgroundColor: subject.color || undefined } : undefined}
                  onClick={() => toggleSubject(subject.id)}
                  data-testid={`badge-subject-${subject.id}`}
                >
                  {subject.name}
                </Badge>
              ))}
            </div>
            {subjects.length === 0 && (
              <p className="text-sm text-muted-foreground">등록된 과목이 없습니다</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs">시작 시간</Label>
              <Select value={startHour} onValueChange={setStartHour}>
                <SelectTrigger data-testid="select-start-hour">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 18 }, (_, i) => i + 5).map((h) => (
                    <SelectItem key={h} value={h.toString().padStart(2, "0")}>
                      {h.toString().padStart(2, "0")}:00
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">종료 시간</Label>
              <Select value={endHour} onValueChange={setEndHour}>
                <SelectTrigger data-testid="select-end-hour">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 18 }, (_, i) => i + 6).map((h) => (
                    <SelectItem key={h} value={h.toString().padStart(2, "0")}>
                      {h.toString().padStart(2, "0")}:00
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!useStrategyMode && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">블록 길이 (분)</Label>
                <Select value={blockDuration} onValueChange={setBlockDuration}>
                  <SelectTrigger data-testid="select-block-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="45">45분</SelectItem>
                    <SelectItem value="60">60분</SelectItem>
                    <SelectItem value="90">90분</SelectItem>
                    <SelectItem value="120">120분</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">휴식 시간 (분)</Label>
                <Select value={breakDuration} onValueChange={setBreakDuration}>
                  <SelectTrigger data-testid="select-break-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10분</SelectItem>
                    <SelectItem value="15">15분</SelectItem>
                    <SelectItem value="20">20분</SelectItem>
                    <SelectItem value="30">30분</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {useStrategyMode && (
            <div className="space-y-1">
              <Label className="text-xs">휴식 시간 (분)</Label>
              <Select value={breakDuration} onValueChange={setBreakDuration}>
                <SelectTrigger data-testid="select-break-duration-strategy">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10분</SelectItem>
                  <SelectItem value="15">15분</SelectItem>
                  <SelectItem value="20">20분</SelectItem>
                  <SelectItem value="30">30분</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="includeBuffer"
              checked={includeBuffer}
              onChange={(e) => setIncludeBuffer(e.target.checked)}
              className="rounded border-gray-300"
              data-testid="checkbox-include-buffer"
            />
            <Label htmlFor="includeBuffer" className="text-sm cursor-pointer">휴식 시간 포함</Label>
          </div>

          <Button 
            onClick={handleGenerate} 
            disabled={bulkCreateMutation.isPending || selectedSubjects.length === 0}
            className="w-full"
            data-testid="button-generate-schedule"
          >
            {bulkCreateMutation.isPending ? "생성 중..." : useStrategyMode ? "학습 전략 기반 시간표 생성" : "시간표 생성"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type PlannerQuestion = {
  subject?: string;
  difficulty: "상" | "중" | "하";
  prompt: string;
  format: "multiple-choice" | "short-answer";
  options?: string[];
  answerKey: string;
  explanation?: string;
};

type QuizResult = {
  quizTitle: string;
  questions: PlannerQuestion[];
  dateRange: { start: string; end: string };
  plannerType: string;
  generatedAt: string;
};

type SavedQuizState = {
  quizResult: QuizResult;
  userAnswers: Record<number, string>;
  showResults: boolean;
  savedAt: string;
};

function StudyQuizPanel({ 
  plannerType, 
  dateRange, 
  subjects,
  subjectIds 
}: { 
  plannerType: "daily" | "weekly" | "monthly" | "midterm" | "final";
  dateRange: { start: string; end: string };
  subjects: Subject[];
  subjectIds?: string[];
}) {
  const { toast } = useToast();
  const storageKey = `quiz_${plannerType}_${dateRange.start}_${dateRange.end}`;
  
  const [quizResult, setQuizResult] = useState<QuizResult | null>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed: SavedQuizState = JSON.parse(saved);
        return parsed.quizResult;
      }
    } catch (e) {
      console.error("Failed to load saved quiz:", e);
    }
    return null;
  });
  
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed: SavedQuizState = JSON.parse(saved);
        return parsed.userAnswers;
      }
    } catch (e) {
      console.error("Failed to load saved answers:", e);
    }
    return {};
  });
  
  const [showResults, setShowResults] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed: SavedQuizState = JSON.parse(saved);
        return parsed.showResults;
      }
    } catch (e) {
      console.error("Failed to load saved results:", e);
    }
    return false;
  });
  
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string[]>([]);

  const saveQuizState = (quiz: QuizResult | null, answers: Record<number, string>, results: boolean) => {
    if (quiz) {
      const state: SavedQuizState = {
        quizResult: quiz,
        userAnswers: answers,
        showResults: results,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem(storageKey, JSON.stringify(state));
    }
  };

  const plannerTypeNames: Record<string, string> = {
    daily: "일일",
    weekly: "주간",
    monthly: "월간",
    midterm: "중간고사",
    final: "기말고사"
  };

  const generateQuizMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/generate-planner-quiz", {
        plannerType,
        dateRange,
        subjectIds: selectedSubjectFilter.length > 0 ? selectedSubjectFilter : subjectIds,
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "퀴즈 생성 실패");
      }
      return res.json() as Promise<QuizResult>;
    },
    onSuccess: (data) => {
      setQuizResult(data);
      setUserAnswers({});
      setShowResults(false);
      saveQuizState(data, {}, false);
      toast({ title: "학습 점검 문제가 생성되었습니다" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    },
  });

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    const newAnswers = { ...userAnswers, [questionIndex]: answer };
    setUserAnswers(newAnswers);
    saveQuizState(quizResult, newAnswers, showResults);
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
    saveQuizState(quizResult, userAnswers, true);
    
    if (quizResult) {
      const correctCount = quizResult.questions.reduce((count, q, idx) => {
        const userAnswer = userAnswers[idx]?.trim().toLowerCase();
        const correctAnswer = q.answerKey.trim().toLowerCase();
        return userAnswer === correctAnswer ? count + 1 : count;
      }, 0);
      
      toast({
        title: "퀴즈 완료!",
        description: `${quizResult.questions.length}문제 중 ${correctCount}문제 정답`
      });
    }
  };

  const handleClearQuiz = () => {
    setQuizResult(null);
    setUserAnswers({});
    setShowResults(false);
    localStorage.removeItem(storageKey);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "상": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300";
      case "중": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300";
      case "하": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300";
      default: return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const isAnswerCorrect = (questionIndex: number) => {
    if (!quizResult) return false;
    const userAnswer = userAnswers[questionIndex]?.trim().toLowerCase();
    const correctAnswer = quizResult.questions[questionIndex].answerKey.trim().toLowerCase();
    return userAnswer === correctAnswer;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              {plannerTypeNames[plannerType]} 학습 점검
            </CardTitle>
            <CardDescription>
              공부한 내용을 바탕으로 AI가 문제를 생성합니다
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {subjects.length > 0 && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" data-testid={`button-filter-subjects-${plannerType}`}>
                    <BookOpen className="h-4 w-4 mr-2" />
                    {selectedSubjectFilter.length > 0 
                      ? `${selectedSubjectFilter.length}과목 선택`
                      : "전체 과목"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56 p-2" align="end">
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setSelectedSubjectFilter([])}
                      data-testid={`button-select-all-subjects-${plannerType}`}
                    >
                      <Check className={cn("mr-2 h-4 w-4", selectedSubjectFilter.length === 0 ? "opacity-100" : "opacity-0")} />
                      전체 과목
                    </Button>
                    {subjects.map(subject => (
                      <Button
                        key={subject.id}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start"
                        onClick={() => {
                          setSelectedSubjectFilter(prev => 
                            prev.includes(subject.id) 
                              ? prev.filter(id => id !== subject.id)
                              : [...prev, subject.id]
                          );
                        }}
                        data-testid={`button-toggle-subject-${plannerType}-${subject.id}`}
                      >
                        <Check className={cn("mr-2 h-4 w-4", selectedSubjectFilter.includes(subject.id) ? "opacity-100" : "opacity-0")} />
                        <div className="h-3 w-3 rounded-full mr-2" style={{ backgroundColor: subject.color || "#3b82f6" }} />
                        {subject.name}
                      </Button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )}
            <Button
              onClick={() => generateQuizMutation.mutate()}
              disabled={generateQuizMutation.isPending}
              data-testid={`button-generate-quiz-${plannerType}`}
            >
              {generateQuizMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  생성 중...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  문제 생성
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!quizResult ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>학습 기간: {dateRange.start} ~ {dateRange.end}</p>
            <p className="text-sm mt-2">"문제 생성" 버튼을 클릭하여 학습 점검 퀴즈를 시작하세요</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{quizResult.quizTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  총 {quizResult.questions.length}문제
                </p>
              </div>
              {showResults && (
                <Button
                  variant="outline"
                  onClick={handleClearQuiz}
                  data-testid={`button-retry-quiz-${plannerType}`}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  다시 풀기
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {quizResult.questions.map((question, idx) => (
                <div 
                  key={idx} 
                  className={cn(
                    "p-4 border rounded-lg",
                    showResults && (isAnswerCorrect(idx) 
                      ? "border-green-500 bg-green-50 dark:bg-green-900/20" 
                      : "border-red-500 bg-red-50 dark:bg-red-900/20")
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-bold text-lg">{idx + 1}.</span>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        {question.subject && (
                          <Badge variant="secondary">{question.subject}</Badge>
                        )}
                        <Badge className={getDifficultyColor(question.difficulty)}>
                          {question.difficulty}
                        </Badge>
                      </div>
                      <p className="font-medium">{question.prompt}</p>

                      {question.format === "multiple-choice" && question.options ? (
                        <div className="space-y-2 mt-3">
                          {question.options.map((option, optIdx) => (
                            <label
                              key={optIdx}
                              className={cn(
                                "flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover-elevate",
                                userAnswers[idx] === option && "border-primary bg-primary/10",
                                showResults && option === question.answerKey && "border-green-500 bg-green-100 dark:bg-green-900/30"
                              )}
                            >
                              <input
                                type="radio"
                                name={`question-${idx}`}
                                value={option}
                                checked={userAnswers[idx] === option}
                                onChange={() => handleAnswerChange(idx, option)}
                                disabled={showResults}
                                className="h-4 w-4"
                                data-testid={`radio-answer-${plannerType}-${idx}-${optIdx}`}
                              />
                              <span>{option}</span>
                              {showResults && option === question.answerKey && (
                                <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" />
                              )}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <Input
                          placeholder="답을 입력하세요..."
                          value={userAnswers[idx] || ""}
                          onChange={(e) => handleAnswerChange(idx, e.target.value)}
                          disabled={showResults}
                          className={cn(
                            showResults && (isAnswerCorrect(idx) 
                              ? "border-green-500" 
                              : "border-red-500")
                          )}
                          data-testid={`input-answer-${plannerType}-${idx}`}
                        />
                      )}

                      {showResults && (
                        <div className="mt-3 p-3 bg-muted rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            {isAnswerCorrect(idx) ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-red-600" />
                            )}
                            <span className="font-medium">
                              {isAnswerCorrect(idx) ? "정답!" : "오답"}
                            </span>
                          </div>
                          {!isAnswerCorrect(idx) && (
                            <p className="text-sm">
                              <span className="text-muted-foreground">정답: </span>
                              <span className="font-medium text-green-600">{question.answerKey}</span>
                            </p>
                          )}
                          {question.explanation && (
                            <p className="text-sm text-muted-foreground mt-2">
                              <span className="font-medium">해설: </span>
                              {question.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {!showResults && quizResult.questions.length > 0 && (
              <Button
                className="w-full"
                onClick={handleSubmitQuiz}
                disabled={Object.keys(userAnswers).length < quizResult.questions.length}
                data-testid={`button-submit-quiz-${plannerType}`}
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                정답 확인
              </Button>
            )}

            {showResults && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">결과</p>
                    <p className="text-2xl font-bold">
                      {quizResult.questions.reduce((count, _, idx) => 
                        isAnswerCorrect(idx) ? count + 1 : count, 0
                      )} / {quizResult.questions.length}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground text-sm">정답률</p>
                    <p className="text-2xl font-bold">
                      {Math.round(
                        (quizResult.questions.reduce((count, _, idx) => 
                          isAnswerCorrect(idx) ? count + 1 : count, 0
                        ) / quizResult.questions.length) * 100
                      )}%
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
