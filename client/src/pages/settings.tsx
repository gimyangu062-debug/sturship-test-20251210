import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Settings as SettingsIcon, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Plus, 
  Trash2, 
  Save,
  School,
  CalendarDays,
  Search,
  Sparkles,
  Upload,
  FileText,
  Loader2,
  Pencil,
  User,
  LogOut,
  RefreshCw,
  Bell,
  Volume2,
  Clock
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Subject, UserSettings, AcademicEvent } from "@shared/schema";
import { insertSubjectSchema } from "@shared/schema";
import { HIGH_SCHOOL_CURRICULUM, searchCurriculum, type CurriculumSubject as HighSchoolCurriculumSubject } from "@/data/high-school-curriculum";
import { getCurriculumSubjects, searchCurriculumSubjects, type CurriculumSubject, type SchoolLevel } from "@shared/curriculum";
import { hasWeeklyContent, getAvailableSubjectsWithContent } from "@shared/curriculum-content";
import { Checkbox } from "@/components/ui/checkbox";
import { textbookData, getTextbooksBySubject, searchTextbooks, getPublishers, type Textbook } from "@shared/textbooks";

const schoolLevelOptions = [
  { value: "elementary", label: "초등학교", grades: [3, 4, 5, 6] },
  { value: "middle", label: "중학교", grades: [1, 2, 3] },
  { value: "high", label: "고등학교", grades: [1, 2, 3] },
];

const academicEventTypes = [
  { value: "semester_start", label: "학기 시작" },
  { value: "semester_end", label: "학기 종료" },
  { value: "midterm", label: "중간고사" },
  { value: "final", label: "기말고사" },
  { value: "vacation_start", label: "방학 시작" },
  { value: "vacation_end", label: "방학 종료" },
  { value: "event", label: "학교 행사" },
  { value: "holiday", label: "공휴일/휴일" },
];

const subjectFormSchema = insertSubjectSchema.omit({ userId: true });
type SubjectFormData = z.infer<typeof subjectFormSchema>;

const academicEventFormSchema = z.object({
  title: z.string().min(1, "제목을 입력하세요"),
  eventType: z.string().min(1, "유형을 선택하세요"),
  startDate: z.string().min(1, "시작일을 입력하세요"),
  endDate: z.string().optional(),
  description: z.string().optional(),
  scope: z.enum(["personal", "shared"]).default("personal"),
});
type AcademicEventFormData = z.infer<typeof academicEventFormSchema>;

const COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];

export default function Settings() {
  const { toast } = useToast();
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [deleteSubjectId, setDeleteSubjectId] = useState<string | null>(null);
  const [deleteEventId, setDeleteEventId] = useState<string | null>(null);
  const [curriculumSearch, setCurriculumSearch] = useState("");
  const [hwpUploading, setHwpUploading] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState<HighSchoolCurriculumSubject | null>(null);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<Set<string>>(new Set());
  const [addSubjectMode, setAddSubjectMode] = useState<"curriculum" | "manual">("curriculum");
  const [autoFillWeeklyContent, setAutoFillWeeklyContent] = useState(true);
  const [semesterOption, setSemesterOption] = useState<"semester1-only" | "semester2-only" | "both-semesters">("both-semesters");
  const [bulkSemesterOption, setBulkSemesterOption] = useState<"semester1-only" | "semester2-only" | "both-semesters">("both-semesters");
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [pendingSubjectData, setPendingSubjectData] = useState<SubjectFormData | null>(null);
  const [existingSubjectId, setExistingSubjectId] = useState<string | null>(null);
  const [timetableDialogOpen, setTimetableDialogOpen] = useState(false);
  const [newSubjectId, setNewSubjectId] = useState<string | null>(null);
  const [newSubjectName, setNewSubjectName] = useState<string>("");
  const [selectedReplaceSubjectId, setSelectedReplaceSubjectId] = useState<string | null>(null);
  const [textbookSearch, setTextbookSearch] = useState("");
  const [selectedTextbook, setSelectedTextbook] = useState<Textbook | null>(null);
  const [editSubjectDialogOpen, setEditSubjectDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editTextbookSearch, setEditTextbookSearch] = useState("");
  const [editSelectedTextbook, setEditSelectedTextbook] = useState<Textbook | null>(null);

  const filteredCurriculum = curriculumSearch 
    ? searchCurriculum(curriculumSearch)
    : HIGH_SCHOOL_CURRICULUM;

  const { data: settings, isLoading: settingsLoading } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: academicEvents = [] } = useQuery<AcademicEvent[]>({
    queryKey: ["/api/academic-events", { includeShared: true }],
    queryFn: async () => {
      const response = await fetch("/api/academic-events?includeShared=true");
      if (!response.ok) throw new Error("Failed to fetch academic events");
      return response.json();
    },
  });

  const { data: userInfo, isLoading: userLoading } = useQuery<{ loggedIn: boolean; user?: { id: string; email: string; name: string; picture: string | null } }>({
    queryKey: ["/api/user/me"],
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/user/logout");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      toast({
        title: "로그아웃 완료",
        description: "계정에서 로그아웃되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "로그아웃 실패",
        description: "다시 시도해 주세요.",
        variant: "destructive",
      });
    },
  });

  const [schoolLevel, setSchoolLevel] = useState("high");
  const [grade, setGrade] = useState(1);
  const [schoolRegion, setSchoolRegion] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [className, setClassName] = useState("");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [schoolSearchResults, setSchoolSearchResults] = useState<Array<{code: string; name: string; address: string; region: string; regionName: string; schoolLevel: string}>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    if (settings) {
      setSchoolLevel(settings.schoolLevel || "high");
      setGrade(settings.grade || 1);
      setSchoolRegion(settings.schoolRegion || "");
      setSchoolName(settings.schoolName || "");
      setClassName(settings.className || "");
      setSchoolSearch(settings.schoolName || "");
    }
  }, [settings]);

  const selectedSchoolOption = schoolLevelOptions.find(opt => opt.value === schoolLevel);
  const availableGrades = selectedSchoolOption?.grades || [1, 2, 3];

  const gradeBasedSubjects = getCurriculumSubjects(schoolLevel as SchoolLevel, grade);
  const filteredGradeSubjects = curriculumSearch
    ? searchCurriculumSubjects(schoolLevel as SchoolLevel, grade, curriculumSearch)
    : gradeBasedSubjects;

  const existingSubjectNames = new Set(subjects.map(s => s.name));

  const toggleSubjectSelection = (subjectId: string) => {
    setSelectedSubjectIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(subjectId)) {
        newSet.delete(subjectId);
      } else {
        newSet.add(subjectId);
      }
      return newSet;
    });
  };

  const selectAllSubjects = () => {
    const availableSubjects = filteredGradeSubjects.filter(s => !existingSubjectNames.has(s.name));
    setSelectedSubjectIds(new Set(availableSubjects.map(s => s.id)));
  };

  const deselectAllSubjects = () => {
    setSelectedSubjectIds(new Set());
  };

  const subjectForm = useForm<SubjectFormData>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: { name: "", color: "#3b82f6", publisher: "", author: "", textbookName: "" },
  });

  const eventForm = useForm<AcademicEventFormData>({
    resolver: zodResolver(academicEventFormSchema),
    defaultValues: { title: "", eventType: "", startDate: "", endDate: "", description: "", scope: "personal" },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<UserSettings>) => {
      return await apiRequest("PUT", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "설정이 저장되었습니다" });
    },
    onError: () => {
      toast({ title: "설정 저장 실패", variant: "destructive" });
    },
  });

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

  const createSubjectMutation = useMutation({
    mutationFn: async (data: SubjectFormData) => {
      const response = await apiRequest("POST", "/api/subjects", data);
      const result = await response.json() as { id: string };
      
      if (autoFillWeeklyContent && selectedCurriculum) {
        const semestersToAdd = semesterOption === "semester1-only" 
          ? selectedCurriculum.semesters.filter(s => s.semester.endsWith("-1"))
          : semesterOption === "semester2-only"
          ? selectedCurriculum.semesters.filter(s => s.semester.endsWith("-2"))
          : selectedCurriculum.semesters;
        
        for (const semesterData of semestersToAdd) {
          for (const week of semesterData.weeks) {
            await apiRequest("POST", `/api/subjects/${result.id}/weekly-contents`, {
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
      return { id: result.id, name: data.name };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      subjectForm.reset();
      setSubjectDialogOpen(false);
      setSelectedCurriculum(null);
      setCurriculumSearch("");
      setSelectedTextbook(null);
      setTextbookSearch("");
      toast({ 
        title: "과목이 추가되었습니다",
        description: autoFillWeeklyContent && selectedCurriculum 
          ? (semesterOption === "semester1-only" ? "1학기 주차별 학습 내용이 추가되었습니다." : semesterOption === "semester2-only" ? "2학기 주차별 학습 내용이 추가되었습니다." : "1학기와 2학기 주차별 학습 내용이 모두 추가되었습니다.")
          : undefined
      });
      // Ask about adding to timetable
      setNewSubjectId(result.id);
      setNewSubjectName(result.name);
      setSelectedReplaceSubjectId(null);
      setTimetableDialogOpen(true);
    },
  });

  const replaceSubjectMutation = useMutation({
    mutationFn: async ({ existingId, data }: { existingId: string; data: SubjectFormData }) => {
      await apiRequest("DELETE", `/api/subjects/${existingId}`, {});
      
      const response = await apiRequest("POST", "/api/subjects", data);
      const result = await response.json() as { id: string };
      
      if (autoFillWeeklyContent && selectedCurriculum) {
        const semestersToAdd = semesterOption === "semester1-only" 
          ? selectedCurriculum.semesters.filter(s => s.semester.endsWith("-1"))
          : semesterOption === "semester2-only"
          ? selectedCurriculum.semesters.filter(s => s.semester.endsWith("-2"))
          : selectedCurriculum.semesters;
        
        for (const semesterData of semestersToAdd) {
          for (const week of semesterData.weeks) {
            await apiRequest("POST", `/api/subjects/${result.id}/weekly-contents`, {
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
      return { id: result.id, name: data.name };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      subjectForm.reset();
      setSubjectDialogOpen(false);
      setDuplicateDialogOpen(false);
      setSelectedCurriculum(null);
      setCurriculumSearch("");
      setSelectedTextbook(null);
      setTextbookSearch("");
      setPendingSubjectData(null);
      setExistingSubjectId(null);
      toast({ 
        title: "과목이 교체되었습니다",
        description: autoFillWeeklyContent && selectedCurriculum 
          ? "1학기와 2학기 주차별 학습 내용이 모두 추가되었습니다."
          : undefined
      });
      // Ask about adding to timetable
      setNewSubjectId(result.id);
      setNewSubjectName(result.name);
      setSelectedReplaceSubjectId(null);
      setTimetableDialogOpen(true);
    },
  });

  const addToTimetableMutation = useMutation({
    mutationFn: async ({ subjectId, replaceSubjectId }: { subjectId: string; replaceSubjectId?: string }) => {
      return await apiRequest("POST", "/api/timetable/add-subject", {
        subjectId,
        replaceSubjectId,
      });
    },
    onSuccess: async (response) => {
      const result = await response.json() as { message: string; addedCount: number };
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      setTimetableDialogOpen(false);
      setNewSubjectId(null);
      setNewSubjectName("");
      setSelectedReplaceSubjectId(null);
      toast({ 
        title: "시간표가 업데이트되었습니다",
        description: result.message
      });
    },
    onError: () => {
      toast({ title: "시간표 업데이트 실패", variant: "destructive" });
    },
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/subjects/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      setDeleteSubjectId(null);
      toast({ title: "과목이 삭제되었습니다" });
    },
  });

  const updateSubjectMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<SubjectFormData> }) => {
      return await apiRequest("PATCH", `/api/subjects/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      setEditSubjectDialogOpen(false);
      setEditingSubject(null);
      setEditTextbookSearch("");
      setEditSelectedTextbook(null);
      toast({ title: "과목 정보가 수정되었습니다" });
    },
  });

  const [bulkAutoFillWeekly, setBulkAutoFillWeekly] = useState(true);

  const bulkCreateSubjectsMutation = useMutation({
    mutationFn: async (subjectsToAdd: CurriculumSubject[]) => {
      const response = await apiRequest("POST", "/api/subjects/bulk", {
        subjects: subjectsToAdd.map(s => ({ name: s.name, color: s.color })),
        schoolLevel,
        grade,
        autoFillWeeklyContent: bulkAutoFillWeekly,
        semesterOption: bulkSemesterOption,
      });
      return await response.json() as { 
        subjects: Array<{ id: string }>; 
        weeklyContentsCreated: Array<{ subjectId: string; count: number }>;
        message: string;
      };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      setSubjectDialogOpen(false);
      setSelectedSubjectIds(new Set());
      setCurriculumSearch("");
      
      const weeklyCount = result.weeklyContentsCreated.reduce((sum, w) => sum + w.count, 0);
      toast({ 
        title: "과목이 추가되었습니다",
        description: weeklyCount > 0 
          ? `${result.subjects.length}개의 과목과 ${weeklyCount}개의 주차별 내용이 추가되었습니다.`
          : `${result.subjects.length}개의 과목이 추가되었습니다.`
      });
    },
    onError: () => {
      toast({ title: "과목 추가 실패", variant: "destructive" });
    },
  });

  const availableSubjectsWithContent = getAvailableSubjectsWithContent(schoolLevel as SchoolLevel, grade);
  const hasAnySubjectWithContent = availableSubjectsWithContent.length > 0;

  const handleBulkAddSubjects = () => {
    const subjectsToAdd = filteredGradeSubjects.filter(s => 
      selectedSubjectIds.has(s.id) && !existingSubjectNames.has(s.name)
    );
    if (subjectsToAdd.length > 0) {
      bulkCreateSubjectsMutation.mutate(subjectsToAdd);
    }
  };

  const [resetSubjectsDialogOpen, setResetSubjectsDialogOpen] = useState(false);

  const resetAllSubjectsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/subjects/reset/all`, {});
    },
    onSuccess: async (response) => {
      const result = await response.json() as { deletedCount: number };
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      setResetSubjectsDialogOpen(false);
      toast({ 
        title: "과목 초기화 완료", 
        description: `${result.deletedCount}개의 과목이 삭제되었습니다.`
      });
    },
    onError: () => {
      toast({ title: "과목 초기화 실패", variant: "destructive" });
    },
  });

  const [generateWeeklyDialogOpen, setGenerateWeeklyDialogOpen] = useState(false);
  const [generateWeekCount, setGenerateWeekCount] = useState(16);

  const generateAllWeeklyMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/weekly-contents/generate-all`, {
        weekCount: generateWeekCount,
      });
    },
    onSuccess: async (response) => {
      const result = await response.json() as { message: string; createdCount: number; skippedCount: number };
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      setGenerateWeeklyDialogOpen(false);
      toast({ 
        title: "주차 계획 생성 완료", 
        description: result.message
      });
    },
    onError: () => {
      toast({ title: "주차 계획 생성 실패", variant: "destructive" });
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: AcademicEventFormData) => {
      return await apiRequest("POST", "/api/academic-events", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/academic-events", { includeShared: true }] });
      eventForm.reset();
      setEventDialogOpen(false);
      toast({ title: "정보가 추가되었습니다" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/academic-events/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/academic-events", { includeShared: true }] });
      setDeleteEventId(null);
      toast({ title: "정보가 삭제되었습니다" });
    },
  });

  const handleSaveSettings = () => {
    updateSettingsMutation.mutate({
      schoolLevel,
      grade,
      schoolRegion: schoolRegion || null,
      schoolName: schoolName || null,
      className: className || null,
    });
  };

  const handleSchoolSearch = async (keyword: string) => {
    setSchoolSearch(keyword);
    if (keyword.length < 2) {
      setSchoolSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setIsSearching(true);
    try {
      const params = new URLSearchParams({ keyword });
      if (schoolRegion) {
        params.append('region', schoolRegion);
      }
      const response = await fetch(`/api/schools/search?${params.toString()}`);
      const data = await response.json();
      setSchoolSearchResults(data);
      setShowSearchResults(data.length > 0);
    } catch (error) {
      console.error("Error searching schools:", error);
      setSchoolSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSchool = (school: {code: string; name: string; address: string; region: string; regionName: string}) => {
    setSchoolName(school.name);
    setSchoolSearch(school.name);
    if (!schoolRegion && school.region) {
      setSchoolRegion(school.region);
    }
    setShowSearchResults(false);
  };

  const handleSchoolLevelChange = (value: string) => {
    setSchoolLevel(value);
    const newGrades = schoolLevelOptions.find(opt => opt.value === value)?.grades || [1];
    if (!newGrades.includes(grade)) {
      setGrade(newGrades[0]);
    }
  };

  const handleHwpUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.hwp')) {
      toast({ 
        title: "지원하지 않는 파일 형식", 
        description: "HWP 파일만 업로드 가능합니다.",
        variant: "destructive"
      });
      return;
    }

    setHwpUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/academic-events/upload-hwp', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/academic-events", { includeShared: true }] });
        toast({ 
          title: "학사력 업로드 완료", 
          description: result.message
        });
      } else {
        toast({ 
          title: "업로드 실패", 
          description: result.error || "파일 처리 중 오류가 발생했습니다.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('HWP upload error:', error);
      toast({ 
        title: "업로드 실패", 
        description: "파일 업로드 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    } finally {
      setHwpUploading(false);
      event.target.value = '';
    }
  };

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <SettingsIcon className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">설정</h1>
      </div>

      <Tabs defaultValue="school" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="school" data-testid="tab-school">
            <School className="h-4 w-4 mr-2" />
            학교 정보
          </TabsTrigger>
          <TabsTrigger value="calendar" data-testid="tab-calendar">
            <CalendarDays className="h-4 w-4 mr-2" />
            정보 공유
          </TabsTrigger>
          <TabsTrigger value="subjects" data-testid="tab-subjects">
            <BookOpen className="h-4 w-4 mr-2" />
            과목 관리
          </TabsTrigger>
          <TabsTrigger value="notification" data-testid="tab-notification">
            <Bell className="h-4 w-4 mr-2" />
            알림
          </TabsTrigger>
          <TabsTrigger value="account" data-testid="tab-account">
            <User className="h-4 w-4 mr-2" />
            계정
          </TabsTrigger>
        </TabsList>

        <TabsContent value="school">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                학교 및 학년 설정
              </CardTitle>
              <CardDescription>
                학교급과 학년을 설정하면 맞춤형 학습 플래너가 제공됩니다
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="schoolLevel">학교급</Label>
                  <Select value={schoolLevel} onValueChange={handleSchoolLevelChange}>
                    <SelectTrigger id="schoolLevel" data-testid="select-school-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {schoolLevelOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grade">학년</Label>
                  <Select value={grade.toString()} onValueChange={(v) => setGrade(parseInt(v))}>
                    <SelectTrigger id="grade" data-testid="select-grade">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGrades.map(g => (
                        <SelectItem key={g} value={g.toString()}>{g}학년</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="schoolRegion">지역</Label>
                  <Select value={schoolRegion} onValueChange={setSchoolRegion}>
                    <SelectTrigger id="schoolRegion" data-testid="select-school-region">
                      <SelectValue placeholder="지역 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="B10">서울</SelectItem>
                      <SelectItem value="C10">부산</SelectItem>
                      <SelectItem value="D10">대구</SelectItem>
                      <SelectItem value="E10">인천</SelectItem>
                      <SelectItem value="F10">광주</SelectItem>
                      <SelectItem value="G10">대전</SelectItem>
                      <SelectItem value="H10">울산</SelectItem>
                      <SelectItem value="I10">세종</SelectItem>
                      <SelectItem value="J10">경기</SelectItem>
                      <SelectItem value="K10">강원</SelectItem>
                      <SelectItem value="M10">충북</SelectItem>
                      <SelectItem value="N10">충남</SelectItem>
                      <SelectItem value="P10">전북</SelectItem>
                      <SelectItem value="Q10">전남</SelectItem>
                      <SelectItem value="R10">경북</SelectItem>
                      <SelectItem value="S10">경남</SelectItem>
                      <SelectItem value="T10">제주</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 relative">
                  <Label htmlFor="schoolName">학교명</Label>
                  <div className="relative">
                    <Input
                      id="schoolName"
                      placeholder="학교명을 검색하세요 (2글자 이상)"
                      value={schoolSearch || schoolName}
                      onChange={(e) => {
                        handleSchoolSearch(e.target.value);
                        if (e.target.value !== schoolName) {
                          setSchoolName(e.target.value);
                        }
                      }}
                      onFocus={() => {
                        if (schoolSearchResults.length > 0) {
                          setShowSearchResults(true);
                        }
                      }}
                      data-testid="input-school-name"
                    />
                    {isSearching && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  {showSearchResults && schoolSearchResults.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-auto">
                      {schoolSearchResults.map((school, index) => (
                        <button
                          key={`${school.code}-${index}`}
                          type="button"
                          className="w-full px-3 py-2 text-left hover-elevate flex flex-col gap-0.5 border-b last:border-b-0"
                          onClick={() => handleSelectSchool(school)}
                          data-testid={`school-result-${index}`}
                        >
                          <span className="font-medium">{school.name}</span>
                          <span className="text-xs text-muted-foreground">{school.address}</span>
                          <div className="flex gap-2 text-xs">
                            <Badge variant="secondary" className="text-xs">{school.regionName}</Badge>
                            <Badge variant="outline" className="text-xs">{school.schoolLevel}</Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="className">반</Label>
                  <Input
                    id="className"
                    placeholder="예: 1반, 2반, A반..."
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    data-testid="input-class-name"
                  />
                  <p className="text-xs text-muted-foreground">
                    같은 학교/학년/반 학생과 정보를 공유할 수 있습니다
                  </p>
                </div>
              </div>

              <Button 
                onClick={handleSaveSettings} 
                disabled={updateSettingsMutation.isPending}
                data-testid="button-save-settings"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateSettingsMutation.isPending ? "저장 중..." : "설정 저장"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    정보 공유
                  </CardTitle>
                  <CardDescription>
                    학사일정, 시험, 수행평가, 과제 등을 같은 반 학생과 공유하세요
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="file"
                      accept=".hwp"
                      onChange={handleHwpUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={hwpUploading}
                      data-testid="input-hwp-upload"
                    />
                    <Button variant="outline" disabled={hwpUploading} data-testid="button-hwp-upload">
                      {hwpUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          업로드 중...
                        </>
                      ) : (
                        <>
                          <FileText className="h-4 w-4 mr-2" />
                          학사력 가져오기 (.hwp)
                        </>
                      )}
                    </Button>
                  </div>
                  <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-add-event">
                        <Plus className="h-4 w-4 mr-2" />
                        일정 추가
                      </Button>
                    </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>정보 추가</DialogTitle>
                      <DialogDescription>학사일정, 시험, 수행평가, 과제 등을 등록하세요</DialogDescription>
                    </DialogHeader>
                    <Form {...eventForm}>
                      <form onSubmit={eventForm.handleSubmit((data) => createEventMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={eventForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>제목</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="예: 1학기 중간고사" data-testid="input-event-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={eventForm.control}
                          name="eventType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>유형</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-event-type">
                                    <SelectValue placeholder="일정 유형 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {academicEventTypes.map(type => (
                                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={eventForm.control}
                            name="startDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>시작일</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} data-testid="input-event-start" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={eventForm.control}
                            name="endDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>종료일 (선택)</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} data-testid="input-event-end" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={eventForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>설명 (선택)</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="추가 설명" data-testid="input-event-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={eventForm.control}
                          name="scope"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>공유 범위</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-event-scope">
                                    <SelectValue placeholder="공유 범위 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="personal">개인 일정</SelectItem>
                                  <SelectItem value="shared">반 공유 일정</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription className="text-xs">
                                {field.value === "shared" 
                                  ? "같은 학교/학년/반 학생과 공유됩니다" 
                                  : "나만 볼 수 있는 개인 일정입니다"}
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full" disabled={createEventMutation.isPending} data-testid="button-submit-event">
                          {createEventMutation.isPending ? "추가 중..." : "일정 추가"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {academicEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  등록된 정보가 없습니다
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {academicEvents.map((event) => {
                      const eventType = academicEventTypes.find(t => t.value === event.eventType);
                      return (
                        <div 
                          key={event.id} 
                          className="flex items-center justify-between p-4 border rounded-lg"
                          data-testid={`event-item-${event.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <Calendar className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{event.title}</span>
                                {event.scope === "shared" ? (
                                  <Badge variant="outline" className="text-xs">반 공유</Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">개인</Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <Badge variant="secondary" className="mr-2">{eventType?.label || event.eventType}</Badge>
                                {event.startDate}
                                {event.endDate && ` ~ ${event.endDate}`}
                              </div>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setDeleteEventId(event.id)}
                            data-testid={`button-delete-event-${event.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subjects">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    과목 관리
                  </CardTitle>
                  <CardDescription>
                    학습할 과목을 추가하고 관리하세요
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <AlertDialog open={resetSubjectsDialogOpen} onOpenChange={setResetSubjectsDialogOpen}>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>과목 전체 초기화</AlertDialogTitle>
                        <AlertDialogDescription>
                          모든 과목과 관련 데이터가 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
                          정말로 초기화하시겠습니까?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => resetAllSubjectsMutation.mutate()}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          data-testid="button-confirm-reset-subjects"
                        >
                          {resetAllSubjectsMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : "초기화"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <Button 
                    variant="outline" 
                    onClick={() => setResetSubjectsDialogOpen(true)}
                    disabled={subjects.length === 0}
                    data-testid="button-reset-subjects"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    전체 초기화
                  </Button>
                  <Dialog open={generateWeeklyDialogOpen} onOpenChange={setGenerateWeeklyDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="secondary"
                        disabled={subjects.length === 0}
                        data-testid="button-generate-all-weekly"
                      >
                        <Sparkles className="h-4 w-4 mr-2" />
                        주차 계획 일괄 생성
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>주차 계획 일괄 생성</DialogTitle>
                        <DialogDescription>모든 과목에 대해 주차별 학습 계획을 자동으로 생성합니다</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>주차 수</Label>
                          <Select value={String(generateWeekCount)} onValueChange={(v) => setGenerateWeekCount(Number(v))}>
                            <SelectTrigger data-testid="select-week-count">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[8, 10, 12, 14, 16, 18, 20].map((n) => (
                                <SelectItem key={n} value={String(n)}>{n}주</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="p-3 border rounded-lg bg-muted/50 text-sm">
                          <p className="font-medium mb-1">{subjects.length}개 과목에 대해</p>
                          <p className="text-muted-foreground">
                            1~{generateWeekCount}주차 계획이 생성됩니다. 
                            이미 존재하는 주차는 건너뜁니다.
                          </p>
                        </div>
                        <Button 
                          onClick={() => generateAllWeeklyMutation.mutate()}
                          disabled={generateAllWeeklyMutation.isPending || subjects.length === 0}
                          className="w-full"
                          data-testid="button-confirm-generate-weekly"
                        >
                          {generateAllWeeklyMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              생성 중...
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4 mr-2" />
                              생성하기
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Dialog open={subjectDialogOpen} onOpenChange={(open) => {
                    setSubjectDialogOpen(open);
                    if (!open) {
                      setSelectedCurriculum(null);
                      setCurriculumSearch("");
                      setSelectedSubjectIds(new Set());
                      setAddSubjectMode("curriculum");
                      setSelectedTextbook(null);
                      setTextbookSearch("");
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-add-subject">
                        <Plus className="h-4 w-4 mr-2" />
                        과목 추가
                      </Button>
                    </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>과목 추가</DialogTitle>
                      <DialogDescription>
                        {schoolLevelOptions.find(o => o.value === schoolLevel)?.label} {grade}학년 교육과정에서 과목을 선택하세요
                      </DialogDescription>
                    </DialogHeader>
                    
                    <Tabs value={addSubjectMode} onValueChange={(v) => setAddSubjectMode(v as "curriculum" | "manual")} className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="curriculum" data-testid="tab-curriculum-select">
                          <GraduationCap className="h-4 w-4 mr-2" />
                          교육과정에서 선택
                        </TabsTrigger>
                        <TabsTrigger value="manual" data-testid="tab-manual-input">
                          <Plus className="h-4 w-4 mr-2" />
                          직접 입력
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="curriculum" className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="flex items-center gap-2">
                              <Search className="h-4 w-4" />
                              과목 검색
                            </Label>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={selectAllSubjects}
                                data-testid="button-select-all"
                              >
                                전체 선택
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={deselectAllSubjects}
                                data-testid="button-deselect-all"
                              >
                                선택 해제
                              </Button>
                            </div>
                          </div>
                          <Input
                            placeholder="과목명으로 검색..."
                            value={curriculumSearch}
                            onChange={(e) => setCurriculumSearch(e.target.value)}
                            data-testid="input-curriculum-search"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>필수과목</span>
                            <span>{selectedSubjectIds.size}개 선택됨</span>
                          </div>
                          <ScrollArea className="h-64 border rounded-md p-3">
                            <div className="space-y-2">
                              {filteredGradeSubjects.filter(s => s.category === "required").map((subject) => {
                                const isExisting = existingSubjectNames.has(subject.name);
                                const isSelected = selectedSubjectIds.has(subject.id);
                                return (
                                  <div 
                                    key={subject.id}
                                    className={`flex items-center gap-3 p-2 rounded-md ${isExisting ? "opacity-50" : "hover-elevate cursor-pointer"}`}
                                    onClick={() => !isExisting && toggleSubjectSelection(subject.id)}
                                    data-testid={`curriculum-item-${subject.id}`}
                                  >
                                    <Checkbox 
                                      checked={isSelected}
                                      disabled={isExisting}
                                      onCheckedChange={() => toggleSubjectSelection(subject.id)}
                                      data-testid={`checkbox-${subject.id}`}
                                    />
                                    <div 
                                      className="w-4 h-4 rounded-full flex-shrink-0" 
                                      style={{ backgroundColor: subject.color }} 
                                    />
                                    <span className="font-medium">{subject.name}</span>
                                    <div className="flex gap-1 ml-auto">
                                      {hasWeeklyContent(schoolLevel as SchoolLevel, grade, subject.name) && (
                                        <Badge variant="outline" className="text-xs text-primary border-primary">
                                          <Sparkles className="h-3 w-3 mr-1" />
                                          주차별 내용
                                        </Badge>
                                      )}
                                      {isExisting && (
                                        <Badge variant="secondary" className="text-xs">추가됨</Badge>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {filteredGradeSubjects.some(s => s.category === "elective") && (
                              <>
                                <div className="text-sm text-muted-foreground mt-4 mb-2">선택과목</div>
                                <div className="space-y-2">
                                  {filteredGradeSubjects.filter(s => s.category === "elective").map((subject) => {
                                    const isExisting = existingSubjectNames.has(subject.name);
                                    const isSelected = selectedSubjectIds.has(subject.id);
                                    return (
                                      <div 
                                        key={subject.id}
                                        className={`flex items-center gap-3 p-2 rounded-md ${isExisting ? "opacity-50" : "hover-elevate cursor-pointer"}`}
                                        onClick={() => !isExisting && toggleSubjectSelection(subject.id)}
                                        data-testid={`curriculum-item-${subject.id}`}
                                      >
                                        <Checkbox 
                                          checked={isSelected}
                                          disabled={isExisting}
                                          onCheckedChange={() => toggleSubjectSelection(subject.id)}
                                          data-testid={`checkbox-${subject.id}`}
                                        />
                                        <div 
                                          className="w-4 h-4 rounded-full flex-shrink-0" 
                                          style={{ backgroundColor: subject.color }} 
                                        />
                                        <span className="font-medium">{subject.name}</span>
                                        <div className="flex gap-1 ml-auto">
                                          {hasWeeklyContent(schoolLevel as SchoolLevel, grade, subject.name) && (
                                            <Badge variant="outline" className="text-xs text-primary border-primary">
                                              <Sparkles className="h-3 w-3 mr-1" />
                                              주차별 내용
                                            </Badge>
                                          )}
                                          {isExisting && (
                                            <Badge variant="secondary" className="text-xs">추가됨</Badge>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </>
                            )}

                            {filteredGradeSubjects.length === 0 && (
                              <p className="text-sm text-muted-foreground text-center py-8">
                                해당 학년의 교육과정 과목이 없습니다
                              </p>
                            )}
                          </ScrollArea>
                        </div>

                        <div className="p-3 border rounded-lg bg-muted/50 space-y-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            <Label className="text-sm font-medium">학기 선택</Label>
                          </div>
                          <div className="flex gap-3 flex-wrap">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="bulkSemesterOption"
                                value="semester1-only"
                                checked={bulkSemesterOption === "semester1-only"}
                                onChange={() => setBulkSemesterOption("semester1-only")}
                                className="w-4 h-4"
                                data-testid="radio-semester1-only"
                              />
                              <span className="text-sm">1학기만</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="bulkSemesterOption"
                                value="semester2-only"
                                checked={bulkSemesterOption === "semester2-only"}
                                onChange={() => setBulkSemesterOption("semester2-only")}
                                className="w-4 h-4"
                                data-testid="radio-semester2-only"
                              />
                              <span className="text-sm">2학기만</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="bulkSemesterOption"
                                value="both-semesters"
                                checked={bulkSemesterOption === "both-semesters"}
                                onChange={() => setBulkSemesterOption("both-semesters")}
                                className="w-4 h-4"
                                data-testid="radio-both-semesters"
                              />
                              <span className="text-sm">1학기 + 2학기</span>
                            </label>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {bulkSemesterOption === "semester1-only" 
                              ? "1학기 내용만 추가됩니다" 
                              : bulkSemesterOption === "semester2-only"
                              ? "2학기 내용만 추가됩니다"
                              : "1학기와 2학기 내용이 모두 추가됩니다"}
                          </p>
                        </div>

                        {hasAnySubjectWithContent && (
                          <div className="p-3 border rounded-lg bg-muted/50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-primary" />
                                <Label className="text-sm">주차별 학습 내용 자동 채우기</Label>
                              </div>
                              <Switch
                                checked={bulkAutoFillWeekly}
                                onCheckedChange={setBulkAutoFillWeekly}
                                data-testid="switch-bulk-auto-fill"
                              />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {availableSubjectsWithContent.length}개 과목에 주차별 내용이 준비되어 있습니다: {availableSubjectsWithContent.slice(0, 3).join(", ")}{availableSubjectsWithContent.length > 3 ? ` 외 ${availableSubjectsWithContent.length - 3}개` : ""}
                            </p>
                          </div>
                        )}

                        <Button 
                          onClick={handleBulkAddSubjects} 
                          className="w-full" 
                          disabled={selectedSubjectIds.size === 0 || bulkCreateSubjectsMutation.isPending}
                          data-testid="button-bulk-add-subjects"
                        >
                          {bulkCreateSubjectsMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              추가 중...
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4 mr-2" />
                              {selectedSubjectIds.size}개 과목 추가
                              {bulkAutoFillWeekly && hasAnySubjectWithContent && " (주차별 내용 포함)"}
                            </>
                          )}
                        </Button>
                      </TabsContent>

                      <TabsContent value="manual" className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <Label className="flex items-center gap-2">
                            <Search className="h-4 w-4" />
                            고등학교 교육과정에서 선택 (주차별 내용 자동 입력)
                          </Label>
                          <Input
                            placeholder="과목명으로 검색... (예: 수학, 영어, 물리)"
                            value={curriculumSearch}
                            onChange={(e) => setCurriculumSearch(e.target.value)}
                            data-testid="input-hs-curriculum-search"
                          />
                          <ScrollArea className="h-40 border rounded-md p-2">
                            <div className="space-y-1">
                              {filteredCurriculum.map((subject) => (
                                <button
                                  key={subject.id}
                                  type="button"
                                  className={`w-full text-left p-2 rounded-md hover-elevate ${selectedCurriculum?.id === subject.id ? "bg-primary/10 border border-primary" : ""}`}
                                  onClick={() => {
                                    setSelectedCurriculum(subject);
                                    subjectForm.setValue("name", subject.name);
                                  }}
                                  data-testid={`hs-curriculum-item-${subject.id}`}
                                >
                                  <div className="font-medium">{subject.name}</div>
                                  <div className="text-xs text-muted-foreground">{subject.category}</div>
                                </button>
                              ))}
                              {filteredCurriculum.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-4">검색 결과가 없습니다</p>
                              )}
                            </div>
                          </ScrollArea>
                        </div>

                        {selectedCurriculum && (
                          <div className="p-3 border rounded-lg bg-muted/50 space-y-3">
                            <div className="flex items-center gap-2">
                              <Sparkles className="h-4 w-4 text-primary" />
                              <span className="font-medium">선택된 과목: {selectedCurriculum.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={autoFillWeeklyContent}
                                onCheckedChange={setAutoFillWeeklyContent}
                                data-testid="switch-auto-fill"
                              />
                              <Label className="text-sm">주차별 학습 내용 자동 채우기</Label>
                            </div>
                            
                            {autoFillWeeklyContent && (
                              <div className="pt-2 border-t">
                                <div className="flex items-center gap-2 mb-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  <Label className="text-sm">학기 선택</Label>
                                </div>
                                <div className="flex gap-3 flex-wrap">
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      name="semesterOption"
                                      value="semester1-only"
                                      checked={semesterOption === "semester1-only"}
                                      onChange={() => setSemesterOption("semester1-only")}
                                      className="w-4 h-4"
                                      data-testid="radio-manual-semester1-only"
                                    />
                                    <span className="text-sm">1학기만</span>
                                  </label>
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      name="semesterOption"
                                      value="semester2-only"
                                      checked={semesterOption === "semester2-only"}
                                      onChange={() => setSemesterOption("semester2-only")}
                                      className="w-4 h-4"
                                      data-testid="radio-manual-semester2-only"
                                    />
                                    <span className="text-sm">2학기만</span>
                                  </label>
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      name="semesterOption"
                                      value="both-semesters"
                                      checked={semesterOption === "both-semesters"}
                                      onChange={() => setSemesterOption("both-semesters")}
                                      className="w-4 h-4"
                                      data-testid="radio-manual-both-semesters"
                                    />
                                    <span className="text-sm">1학기 + 2학기</span>
                                  </label>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <Form {...subjectForm}>
                          <form onSubmit={subjectForm.handleSubmit(handleSubjectSubmit)} className="space-y-4">
                            <FormField
                              control={subjectForm.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>과목명</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="예: 수학" data-testid="input-subject-name" />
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
                                  <div className="flex gap-2 flex-wrap">
                                    {COLORS.map((color) => (
                                      <button
                                        key={color}
                                        type="button"
                                        className={`w-8 h-8 rounded-full border-2 ${field.value === color ? "border-foreground" : "border-transparent"}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => field.onChange(color)}
                                        data-testid={`color-${color}`}
                                      />
                                    ))}
                                  </div>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
                              <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-primary" />
                                <Label className="text-sm font-medium">교과서 선택 (선택사항)</Label>
                              </div>
                              
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                  placeholder="출판사, 저자, 교과서명 검색..."
                                  value={textbookSearch}
                                  onChange={(e) => setTextbookSearch(e.target.value)}
                                  className="pl-9"
                                  data-testid="input-textbook-search"
                                />
                              </div>
                              
                              {textbookSearch && (
                                <ScrollArea className="h-32 border rounded-md bg-background">
                                  <div className="p-2 space-y-1">
                                    {searchTextbooks(textbookSearch, schoolLevel as "elementary" | "middle" | "high").slice(0, 10).map((textbook) => (
                                      <div
                                        key={textbook.id}
                                        className={`p-2 rounded cursor-pointer hover-elevate ${selectedTextbook?.id === textbook.id ? "bg-primary/10 border border-primary" : ""}`}
                                        onClick={() => {
                                          setSelectedTextbook(textbook);
                                          subjectForm.setValue("publisher", textbook.publisher);
                                          subjectForm.setValue("author", textbook.author);
                                          subjectForm.setValue("textbookName", textbook.textbookName);
                                          setTextbookSearch("");
                                        }}
                                        data-testid={`textbook-option-${textbook.id}`}
                                      >
                                        <div className="font-medium text-sm">{textbook.textbookName}</div>
                                        <div className="text-xs text-muted-foreground">
                                          {textbook.publisher} | {textbook.author}
                                        </div>
                                      </div>
                                    ))}
                                    {searchTextbooks(textbookSearch, schoolLevel as "elementary" | "middle" | "high").length === 0 && (
                                      <div className="text-sm text-muted-foreground text-center py-2">
                                        검색 결과가 없습니다
                                      </div>
                                    )}
                                  </div>
                                </ScrollArea>
                              )}
                              
                              {selectedTextbook && (
                                <div className="flex items-center justify-between p-2 bg-primary/5 rounded border">
                                  <div>
                                    <div className="font-medium text-sm">{selectedTextbook.textbookName}</div>
                                    <div className="text-xs text-muted-foreground">
                                      {selectedTextbook.publisher} | {selectedTextbook.author}
                                    </div>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedTextbook(null);
                                      subjectForm.setValue("publisher", "");
                                      subjectForm.setValue("author", "");
                                      subjectForm.setValue("textbookName", "");
                                    }}
                                    data-testid="button-clear-textbook"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                              
                              {!selectedTextbook && (
                                <div className="grid grid-cols-2 gap-2">
                                  <FormField
                                    control={subjectForm.control}
                                    name="publisher"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel className="text-xs">출판사</FormLabel>
                                        <FormControl>
                                          <Input {...field} value={field.value || ""} placeholder="직접 입력" className="h-8 text-sm" data-testid="input-publisher" />
                                        </FormControl>
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={subjectForm.control}
                                    name="author"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel className="text-xs">저자</FormLabel>
                                        <FormControl>
                                          <Input {...field} value={field.value || ""} placeholder="직접 입력" className="h-8 text-sm" data-testid="input-author" />
                                        </FormControl>
                                      </FormItem>
                                    )}
                                  />
                                </div>
                              )}
                            </div>
                            
                            <Button type="submit" className="w-full" disabled={createSubjectMutation.isPending} data-testid="button-submit-subject">
                              {createSubjectMutation.isPending ? "추가 중..." : "과목 추가"}
                            </Button>
                          </form>
                        </Form>
                      </TabsContent>
                    </Tabs>
                  </DialogContent>
                </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {subjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  등록된 과목이 없습니다
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {subjects.map((subject) => (
                    <div 
                      key={subject.id} 
                      className="flex items-center justify-between p-4 border rounded-lg hover-elevate cursor-pointer"
                      onClick={() => {
                        setEditingSubject(subject);
                        setEditSubjectDialogOpen(true);
                        if (subject.publisher || subject.author) {
                          setEditSelectedTextbook({
                            id: "custom",
                            subject: subject.name,
                            publisher: subject.publisher || "",
                            author: subject.author || "",
                            textbookName: subject.textbookName || subject.name,
                            schoolLevel: schoolLevel as "elementary" | "middle" | "high"
                          });
                        }
                      }}
                      data-testid={`subject-item-${subject.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded-full" 
                            style={{ backgroundColor: subject.color || "#3b82f6" }} 
                          />
                          <span className="font-medium">{subject.name}</span>
                        </div>
                        {(subject.publisher || subject.author) && (
                          <div className="text-xs text-muted-foreground mt-1 ml-7">
                            {subject.publisher}{subject.author ? ` | ${subject.author}` : ""}
                          </div>
                        )}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteSubjectId(subject.id);
                        }}
                        data-testid={`button-delete-subject-${subject.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notification">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                플래너 알림 설정
              </CardTitle>
              <CardDescription>
                시간 블록 시작 전 알림을 받아 학습 일정을 놓치지 마세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">알림 활성화</div>
                      <div className="text-sm text-muted-foreground">
                        시간 블록 시작 전에 알림을 받습니다
                      </div>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.notificationEnabled === 1}
                    onCheckedChange={(checked) => {
                      updateSettingsMutation.mutate({
                        notificationEnabled: checked ? 1 : 0,
                      });
                    }}
                    data-testid="switch-notification-enabled"
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">알림 시간</div>
                      <div className="text-sm text-muted-foreground">
                        시간 블록 시작 몇 분 전에 알림을 받을지 설정합니다
                      </div>
                    </div>
                  </div>
                  <Select 
                    value={String(settings?.notificationLeadTime ?? 10)}
                    onValueChange={(value) => {
                      updateSettingsMutation.mutate({
                        notificationLeadTime: parseInt(value),
                      });
                    }}
                    disabled={settings?.notificationEnabled !== 1}
                  >
                    <SelectTrigger className="w-32" data-testid="select-notification-lead-time">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5분 전</SelectItem>
                      <SelectItem value="10">10분 전</SelectItem>
                      <SelectItem value="15">15분 전</SelectItem>
                      <SelectItem value="30">30분 전</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Volume2 className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">알림음</div>
                      <div className="text-sm text-muted-foreground">
                        알림 시 소리로 알려줍니다
                      </div>
                    </div>
                  </div>
                  <Switch
                    checked={settings?.notificationSound === 1}
                    onCheckedChange={(checked) => {
                      updateSettingsMutation.mutate({
                        notificationSound: checked ? 1 : 0,
                      });
                    }}
                    disabled={settings?.notificationEnabled !== 1}
                    data-testid="switch-notification-sound"
                  />
                </div>
              </div>

              <div className="p-4 border rounded-lg bg-muted/30 space-y-2">
                <div className="font-medium text-sm">알림 사용 안내</div>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>브라우저 알림 권한이 필요합니다. 플래너 페이지에서 "알림 허용" 버튼을 눌러주세요.</li>
                  <li>알림은 오늘의 시간 블록에 대해서만 작동합니다.</li>
                  <li>브라우저 탭이 열려 있어야 알림을 받을 수 있습니다.</li>
                  <li>설정한 시간 전에 한 번 알림이 표시됩니다.</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                계정 관리
              </CardTitle>
              <CardDescription>
                연동된 계정 정보를 확인하고 관리할 수 있습니다
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {userLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : userInfo?.loggedIn && userInfo.user ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/30">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={userInfo.user.picture || undefined} alt={userInfo.user.name} />
                      <AvatarFallback className="text-lg">
                        {userInfo.user.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-semibold text-lg" data-testid="text-user-name">
                        {userInfo.user.name}
                      </div>
                      <div className="text-muted-foreground" data-testid="text-user-email">
                        {userInfo.user.email}
                      </div>
                      <Badge variant="secondary" className="mt-2">
                        Google 계정 연동됨
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">Google 계정</div>
                        <div className="text-sm text-muted-foreground">
                          Google OAuth를 통해 로그인되었습니다
                        </div>
                      </div>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        연동됨
                      </Badge>
                    </div>
                  </div>

                  <div className="pt-4 border-t space-y-3">
                    <div className="text-sm text-muted-foreground mb-3">
                      계정 관리 옵션
                    </div>
                    <div className="flex flex-col gap-3">
                      <Button
                        variant="outline"
                        className="justify-start"
                        onClick={() => {
                          window.location.href = "/auth/user-login/google";
                        }}
                        data-testid="button-change-account"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        다른 계정으로 로그인
                      </Button>
                      <Button
                        variant="outline"
                        className="justify-start text-destructive hover:text-destructive"
                        onClick={() => logoutMutation.mutate()}
                        disabled={logoutMutation.isPending}
                        data-testid="button-logout"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        {logoutMutation.isPending ? "로그아웃 중..." : "로그아웃"}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 space-y-4">
                  <div className="text-muted-foreground">
                    현재 로그인되어 있지 않습니다
                  </div>
                  <Button
                    onClick={() => {
                      window.location.href = "/auth/user-login/google";
                    }}
                    data-testid="button-login"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Google 계정으로 로그인
                  </Button>
                  <div className="text-sm text-muted-foreground">
                    로그인하면 학습 데이터를 안전하게 저장하고<br />
                    여러 기기에서 동기화할 수 있습니다
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteSubjectId} onOpenChange={() => setDeleteSubjectId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>과목 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 과목을 삭제하시겠습니까? 관련된 시간표, 할 일, 학습 기록도 함께 삭제될 수 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-subject">취소</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteSubjectId && deleteSubjectMutation.mutate(deleteSubjectId)}
              data-testid="button-confirm-delete-subject"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteEventId} onOpenChange={() => setDeleteEventId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>정보 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 정보를 삭제하시겠습니까?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-event">취소</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteEventId && deleteEventMutation.mutate(deleteEventId)}
              data-testid="button-confirm-delete-event"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={duplicateDialogOpen} onOpenChange={setDuplicateDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>동일한 과목이 이미 존재합니다</AlertDialogTitle>
            <AlertDialogDescription>
              "{pendingSubjectData?.name}" 과목이 이미 등록되어 있습니다. 
              기존 과목을 교체하시겠습니까? 기존 과목과 관련된 데이터는 삭제됩니다.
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
              data-testid="button-confirm-replace"
            >
              교체하기
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={timetableDialogOpen} onOpenChange={setTimetableDialogOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>시간표에 추가하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>"{newSubjectName}" 과목을 시간표에 추가하시겠습니까?</p>
                
                {subjects.filter(s => s.id !== newSubjectId).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">다른 과목을 교체하시려면 선택하세요:</p>
                    <Select value={selectedReplaceSubjectId || ""} onValueChange={setSelectedReplaceSubjectId}>
                      <SelectTrigger data-testid="select-replace-subject">
                        <SelectValue placeholder="교체할 과목 선택 (선택사항)" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.filter(s => s.id !== newSubjectId).map(s => (
                          <SelectItem key={s.id} value={s.id} data-testid={`select-item-subject-${s.id}`}>
                            <span className="flex items-center gap-2">
                              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color || "#3b82f6" }} />
                              {s.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={() => {
                setTimetableDialogOpen(false);
                setNewSubjectId(null);
                setNewSubjectName("");
                setSelectedReplaceSubjectId(null);
              }}
              data-testid="button-cancel-timetable"
            >
              건너뛰기
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (newSubjectId) {
                  addToTimetableMutation.mutate({ 
                    subjectId: newSubjectId,
                    replaceSubjectId: selectedReplaceSubjectId || undefined
                  });
                }
              }}
              disabled={addToTimetableMutation.isPending}
              data-testid="button-confirm-timetable"
            >
              {addToTimetableMutation.isPending ? "추가 중..." : selectedReplaceSubjectId ? "교체하기" : "추가하기"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={editSubjectDialogOpen} onOpenChange={(open) => {
        setEditSubjectDialogOpen(open);
        if (!open) {
          setEditingSubject(null);
          setEditTextbookSearch("");
          setEditSelectedTextbook(null);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              과목 정보 수정
            </DialogTitle>
            <DialogDescription>
              "{editingSubject?.name}" 과목의 교과서 정보를 수정합니다.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <Label className="text-sm font-medium">교과서 선택</Label>
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="출판사, 저자, 교과서명 검색..."
                  value={editTextbookSearch}
                  onChange={(e) => setEditTextbookSearch(e.target.value)}
                  className="pl-9"
                  data-testid="input-edit-textbook-search"
                />
              </div>
              
              {editTextbookSearch && (
                <ScrollArea className="h-32 border rounded-md bg-background">
                  <div className="p-2 space-y-1">
                    {searchTextbooks(editTextbookSearch, schoolLevel as "elementary" | "middle" | "high").slice(0, 10).map((textbook) => (
                      <div
                        key={textbook.id}
                        className={`p-2 rounded cursor-pointer hover-elevate ${editSelectedTextbook?.id === textbook.id ? "bg-primary/10 border border-primary" : ""}`}
                        onClick={() => {
                          setEditSelectedTextbook(textbook);
                          setEditTextbookSearch("");
                        }}
                        data-testid={`edit-textbook-option-${textbook.id}`}
                      >
                        <div className="font-medium text-sm">{textbook.textbookName}</div>
                        <div className="text-xs text-muted-foreground">
                          {textbook.publisher} | {textbook.author}
                        </div>
                      </div>
                    ))}
                    {searchTextbooks(editTextbookSearch, schoolLevel as "elementary" | "middle" | "high").length === 0 && (
                      <div className="text-sm text-muted-foreground text-center py-2">
                        검색 결과가 없습니다
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
              
              {editSelectedTextbook && (
                <div className="flex items-center justify-between p-2 bg-primary/5 rounded border">
                  <div>
                    <div className="font-medium text-sm">{editSelectedTextbook.textbookName}</div>
                    <div className="text-xs text-muted-foreground">
                      {editSelectedTextbook.publisher} | {editSelectedTextbook.author}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditSelectedTextbook(null)}
                    data-testid="button-edit-clear-textbook"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
              
              {!editSelectedTextbook && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">출판사</Label>
                    <Input
                      value={editingSubject?.publisher || ""}
                      onChange={(e) => {
                        if (editingSubject) {
                          setEditingSubject({ ...editingSubject, publisher: e.target.value });
                        }
                      }}
                      placeholder="직접 입력"
                      className="h-8 text-sm mt-1"
                      data-testid="input-edit-publisher"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">저자</Label>
                    <Input
                      value={editingSubject?.author || ""}
                      onChange={(e) => {
                        if (editingSubject) {
                          setEditingSubject({ ...editingSubject, author: e.target.value });
                        }
                      }}
                      placeholder="직접 입력"
                      className="h-8 text-sm mt-1"
                      data-testid="input-edit-author"
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setEditSubjectDialogOpen(false);
                  setEditingSubject(null);
                  setEditTextbookSearch("");
                  setEditSelectedTextbook(null);
                }}
                data-testid="button-cancel-edit-subject"
              >
                취소
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (editingSubject) {
                    const updateData = editSelectedTextbook 
                      ? {
                          publisher: editSelectedTextbook.publisher,
                          author: editSelectedTextbook.author,
                          textbookName: editSelectedTextbook.textbookName,
                        }
                      : {
                          publisher: editingSubject.publisher || null,
                          author: editingSubject.author || null,
                          textbookName: editingSubject.textbookName || null,
                        };
                    updateSubjectMutation.mutate({ id: editingSubject.id, data: updateData });
                  }
                }}
                disabled={updateSubjectMutation.isPending}
                data-testid="button-save-edit-subject"
              >
                {updateSubjectMutation.isPending ? "저장 중..." : "저장"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
