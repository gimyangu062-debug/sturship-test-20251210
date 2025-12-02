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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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
  Loader2
} from "lucide-react";
import type { Subject, UserSettings, AcademicEvent } from "@shared/schema";
import { insertSubjectSchema } from "@shared/schema";
import { HIGH_SCHOOL_CURRICULUM, searchCurriculum, type CurriculumSubject } from "@/data/high-school-curriculum";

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
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumSubject | null>(null);
  const [autoFillWeeklyContent, setAutoFillWeeklyContent] = useState(true);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [pendingSubjectData, setPendingSubjectData] = useState<SubjectFormData | null>(null);
  const [existingSubjectId, setExistingSubjectId] = useState<string | null>(null);
  const [timetableDialogOpen, setTimetableDialogOpen] = useState(false);
  const [newSubjectId, setNewSubjectId] = useState<string | null>(null);
  const [newSubjectName, setNewSubjectName] = useState<string>("");
  const [selectedReplaceSubjectId, setSelectedReplaceSubjectId] = useState<string | null>(null);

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
    queryKey: ["/api/academic-events"],
  });

  const [schoolLevel, setSchoolLevel] = useState("high");
  const [grade, setGrade] = useState(1);
  const [schoolRegion, setSchoolRegion] = useState("");
  const [schoolName, setSchoolName] = useState("");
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
      setSchoolSearch(settings.schoolName || "");
    }
  }, [settings]);

  const selectedSchoolOption = schoolLevelOptions.find(opt => opt.value === schoolLevel);
  const availableGrades = selectedSchoolOption?.grades || [1, 2, 3];

  const subjectForm = useForm<SubjectFormData>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: { name: "", color: "#3b82f6" },
  });

  const eventForm = useForm<AcademicEventFormData>({
    resolver: zodResolver(academicEventFormSchema),
    defaultValues: { title: "", eventType: "", startDate: "", endDate: "", description: "" },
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
        for (const semesterData of selectedCurriculum.semesters) {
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
      toast({ 
        title: "과목이 추가되었습니다",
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

  const replaceSubjectMutation = useMutation({
    mutationFn: async ({ existingId, data }: { existingId: string; data: SubjectFormData }) => {
      await apiRequest("DELETE", `/api/subjects/${existingId}`, {});
      
      const response = await apiRequest("POST", "/api/subjects", data);
      const result = await response.json() as { id: string };
      
      if (autoFillWeeklyContent && selectedCurriculum) {
        for (const semesterData of selectedCurriculum.semesters) {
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
      queryClient.invalidateQueries({ queryKey: ["/api/academic-events"] });
      eventForm.reset();
      setEventDialogOpen(false);
      toast({ title: "학사일정이 추가되었습니다" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/academic-events/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/academic-events"] });
      setDeleteEventId(null);
      toast({ title: "학사일정이 삭제되었습니다" });
    },
  });

  const handleSaveSettings = () => {
    updateSettingsMutation.mutate({
      schoolLevel,
      grade,
      schoolRegion: schoolRegion || null,
      schoolName: schoolName || null,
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
        queryClient.invalidateQueries({ queryKey: ["/api/academic-events"] });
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="school" data-testid="tab-school">
            <School className="h-4 w-4 mr-2" />
            학교 정보
          </TabsTrigger>
          <TabsTrigger value="calendar" data-testid="tab-calendar">
            <CalendarDays className="h-4 w-4 mr-2" />
            학사일정
          </TabsTrigger>
          <TabsTrigger value="subjects" data-testid="tab-subjects">
            <BookOpen className="h-4 w-4 mr-2" />
            과목 관리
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
                    학사일정 관리
                  </CardTitle>
                  <CardDescription>
                    중요한 학사일정을 등록하여 학습 계획에 반영하세요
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
                      <DialogTitle>학사일정 추가</DialogTitle>
                      <DialogDescription>새로운 학사일정을 등록하세요</DialogDescription>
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
                  등록된 학사일정이 없습니다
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
                              <div className="font-medium">{event.title}</div>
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
                      <DialogDescription>교육과정에서 과목을 검색하거나 직접 입력하세요</DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Search className="h-4 w-4" />
                          교육과정에서 선택 (선택 시 주차별 내용 자동 입력)
                        </Label>
                        <Input
                          placeholder="과목명으로 검색... (예: 수학, 영어, 물리)"
                          value={curriculumSearch}
                          onChange={(e) => setCurriculumSearch(e.target.value)}
                          data-testid="input-curriculum-search"
                        />
                        <ScrollArea className="h-48 border rounded-md p-2">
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
                                data-testid={`curriculum-item-${subject.id}`}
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
                        <div className="p-3 border rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2 mb-2">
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
                            <Accordion type="single" collapsible className="mt-2">
                              <AccordionItem value="preview">
                                <AccordionTrigger className="text-sm">주차별 내용 미리보기</AccordionTrigger>
                                <AccordionContent>
                                  <ScrollArea className="h-32">
                                    <div className="space-y-2 text-xs">
                                      {selectedCurriculum.semesters.map((sem) => (
                                        <div key={sem.semester}>
                                          <div className="font-medium text-primary">{sem.semester}</div>
                                          {sem.weeks.slice(0, 3).map((week) => (
                                            <div key={week.week} className="pl-2 text-muted-foreground">
                                              {week.week}주차: {week.title}
                                            </div>
                                          ))}
                                          {sem.weeks.length > 3 && (
                                            <div className="pl-2 text-muted-foreground">... 외 {sem.weeks.length - 3}개 주차</div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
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
                          <Button type="submit" className="w-full" disabled={createSubjectMutation.isPending} data-testid="button-submit-subject">
                            {createSubjectMutation.isPending ? "추가 중..." : "과목 추가"}
                          </Button>
                        </form>
                      </Form>
                    </div>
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
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`subject-item-${subject.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: subject.color || "#3b82f6" }} 
                        />
                        <span className="font-medium">{subject.name}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setDeleteSubjectId(subject.id)}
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
            <AlertDialogTitle>학사일정 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 학사일정을 삭제하시겠습니까?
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
    </div>
  );
}
