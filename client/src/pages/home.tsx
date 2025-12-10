import { useState, useMemo } from "react";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ClipboardList, Lightbulb, Brain, LogIn, LogOut, Sparkles, Wand2, Calendar, Clock, CheckCircle2, Circle, AlertCircle, RefreshCw, Loader2, Edit3, X, Search, Timer, Trash2, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type UserData = {
  loggedIn: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    picture: string | null;
  };
};

type Subject = {
  id: string;
  name: string;
  color: string;
  icon: string | null;
};

type TimetableEntry = {
  id: string;
  subjectId: string;
  dayOfWeek: number;
  period?: number;
  startTime: string;
  endTime: string;
  room: string | null;
};

const DAYS = ["월", "화", "수", "목", "금"];

type StudyTodo = {
  id: string;
  subjectId: string | null;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  isCompleted: number;
};

type TimeBlock = {
  id: string;
  blockDate: string;
  startTime: string;
  endTime: string;
  title: string;
  subjectId: string | null;
  mission: string | null;
  isCompleted: number;
  isBuffer: number;
  completedAmount: string | null;
  focusLevel: number | null;
  nextSteps: string | null;
  strategyType: string | null;
  strategyLevel: number | null;
  learningStyleType: string | null;
};

type CalendarTask = {
  id: string;
  userId: string | null;
  title: string;
  description: string | null;
  dueDate: string;
  startTime: string | null;
  endTime: string | null;
  category: string | null;
  color: string | null;
  isAllDay: number | null;
  isRecurring: number | null;
  recurringRule: string | null;
  recurringEndDate: string | null;
  createdAt: string;
  source: string | null;
  googleEventId: string | null;
  isDday: number | null;
};

type UserTestResult = {
  id: string;
  userId: string;
  animalType1: string | null;
  animalType2: string | null;
  learningStyle: string | null;
  mbtiType: string | null;
  visualScore: number | null;
  auditoryScore: number | null;
  kinestheticScore: number | null;
  readingScore: number | null;
  completedAt: string;
};

const priorityColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

const schoolLevelOptions = [
  { value: "elementary", label: "초등학교", grades: [3, 4, 5, 6] },
  { value: "middle", label: "중학교", grades: [1, 2, 3] },
  { value: "high", label: "고등학교", grades: [1, 2, 3] },
];

const studyQuotes = [
  { quote: "배움에는 왕도가 없다.", author: "유클리드" },
  { quote: "천 리 길도 한 걸음부터.", author: "노자" },
  { quote: "오늘 걷지 않으면 내일은 뛰어야 한다.", author: "한국 속담" },
  { quote: "공부의 끝은 인격의 완성이다.", author: "정약용" },
  { quote: "나는 배우는 것을 멈추지 않을 것이다.", author: "미켈란젤로" },
  { quote: "지식은 힘이다.", author: "프랜시스 베이컨" },
  { quote: "교육은 미래를 위한 가장 강력한 무기이다.", author: "넬슨 만델라" },
  { quote: "배움은 끝이 없다.", author: "공자" },
  { quote: "실패는 성공의 어머니다.", author: "토마스 에디슨" },
  { quote: "노력 없이 얻어지는 것은 없다.", author: "벤저민 프랭클린" },
  { quote: "오늘 할 수 있는 일을 내일로 미루지 마라.", author: "벤저민 프랭클린" },
  { quote: "반복 학습은 기억의 어머니다.", author: "토마스 풀러" },
  { quote: "스스로 할 수 있다고 믿는 자만이 해낼 수 있다.", author: "버질" },
  { quote: "꿈을 가지되, 꿈만 꾸지는 말아라.", author: "앤드류 카네기" },
  { quote: "작은 걸음도 꾸준하면 멀리 간다.", author: "한국 속담" },
  { quote: "포기하지 않으면 실패는 없다.", author: "닐 암스트롱" },
  { quote: "지금 자는 사람은 꿈을 꾸지만, 지금 공부하는 사람은 꿈을 이룬다.", author: "하버드 도서관 명언" },
  { quote: "매일 조금씩 나아지면 결국 큰 변화가 일어난다.", author: "존 우든" },
  { quote: "독서는 마음의 양식이다.", author: "키케로" },
  { quote: "아는 것이 힘이다. 그러나 실천이 더 큰 힘이다.", author: "괴테" },
];

export default function Home() {
  const { toast } = useToast();
  const [schoolLevel, setSchoolLevel] = useState("high");
  const [grade, setGrade] = useState(1);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<Set<string>>(new Set());
  const [resetPlannerDialogOpen, setResetPlannerDialogOpen] = useState(false);
  const [timetableEditMode, setTimetableEditMode] = useState(false);
  const [timetableDialogOpen, setTimetableDialogOpen] = useState(false);
  const [editingTimetableEntry, setEditingTimetableEntry] = useState<{day: number; period: number; subject: string; startTime: string; endTime: string} | null>(null);
  const [timetableStartTime, setTimetableStartTime] = useState("");
  const [timetableEndTime, setTimetableEndTime] = useState("");
  const [timetableSelectedSubject, setTimetableSelectedSubject] = useState("");
  const [subjectSearchQuery, setSubjectSearchQuery] = useState("");
  const [pastQuotesDialogOpen, setPastQuotesDialogOpen] = useState(false);

  const selectedSchoolOption = schoolLevelOptions.find(opt => opt.value === schoolLevel);
  const availableGrades = selectedSchoolOption?.grades || [1, 2, 3];

  const getQuoteForDate = (dateStr: string) => {
    const seed = dateStr.split('-').reduce((a, b) => a + parseInt(b), 0);
    const index = seed % studyQuotes.length;
    return studyQuotes[index];
  };

  const todayQuote = useMemo(() => {
    const todayDate = new Date().toISOString().split('T')[0];
    return getQuoteForDate(todayDate);
  }, []);

  const pastQuotes = useMemo(() => {
    const quotes: { date: string; formattedDate: string; quote: string; author: string }[] = [];
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const pastDate = new Date(today);
      pastDate.setDate(today.getDate() - i);
      const dateStr = pastDate.toISOString().split('T')[0];
      const q = getQuoteForDate(dateStr);
      quotes.push({
        date: dateStr,
        formattedDate: `${pastDate.getMonth() + 1}월 ${pastDate.getDate()}일`,
        quote: q.quote,
        author: q.author,
      });
    }
    return quotes;
  }, []);

  const { data: userData } = useQuery<UserData>({
    queryKey: ["/api/user/me"],
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: testResult } = useQuery<UserTestResult>({
    queryKey: ["/api/user-test-result"],
  });

  const { data: timetable = [] } = useQuery<TimetableEntry[]>({
    queryKey: ["/api/timetable"],
  });

  const { data: todos = [] } = useQuery<StudyTodo[]>({
    queryKey: ["/api/study-todos"],
  });

  const today = new Date().toISOString().split('T')[0];
  
  const { data: timeBlocks = [], isLoading: blocksLoading } = useQuery<TimeBlock[]>({
    queryKey: ["/api/time-blocks", today],
    queryFn: async () => {
      const res = await fetch(`/api/time-blocks/${today}`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const sortedBlocks = useMemo(() => {
    return [...timeBlocks].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [timeBlocks]);

  const { data: ddayTasks = [] } = useQuery<CalendarTask[]>({
    queryKey: ["/api/calendar-tasks/dday"],
    queryFn: async () => {
      const res = await fetch("/api/calendar-tasks/dday");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const calculateDday = (dueDate: string) => {
    const dateStr = dueDate.slice(0, 10);
    const due = new Date(dateStr + "T00:00:00");
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return { text: "D-Day", diff };
    if (diff > 0) return { text: `D-${diff}`, diff };
    return { text: `D+${Math.abs(diff)}`, diff };
  };

  const sortedDdayTasks = useMemo(() => {
    return [...ddayTasks]
      .map(task => ({ ...task, ddayInfo: calculateDday(task.dueDate) }))
      .sort((a, b) => a.ddayInfo.diff - b.ddayInfo.diff);
  }, [ddayTasks]);

  const deleteTimeBlockMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/time-blocks/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-blocks", today] });
      toast({ title: "시간 블록이 삭제되었습니다" });
    },
    onError: (error: Error) => {
      toast({
        title: "삭제 실패",
        description: error.message || "시간 블록 삭제에 실패했습니다",
        variant: "destructive",
      });
    },
  });

  const removeDdayMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/calendar-tasks/${id}/dday`, { isDday: 0 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks/dday"] });
      toast({ title: "D-day에서 제거되었습니다" });
    },
    onError: (error: Error) => {
      toast({
        title: "제거 실패",
        description: error.message || "D-day 제거에 실패했습니다",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/user/logout", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me"] });
      toast({
        title: "로그아웃 완료",
        description: "성공적으로 로그아웃되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "로그아웃 실패",
        description: "오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const generatePlannerMutation = useMutation({
    mutationFn: async ({ schoolLevel, grade, subjectIds }: { schoolLevel: string; grade: number; subjectIds: string[] }) => {
      return await apiRequest("POST", "/api/generate-planner-data", { schoolLevel, grade, subjectIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      setSelectedSubjectIds(new Set());
      toast({
        title: "플래너 자동 생성 완료",
        description: `선택한 ${selectedSubjectIds.size}개 과목의 플래너 데이터가 생성되었습니다.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "플래너 생성 실패",
        description: error.message || "오류가 발생했습니다.",
        variant: "destructive",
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
      toast({
        title: "플래너 초기화 완료",
        description: "모든 플래너 데이터가 삭제되었습니다.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "플래너 초기화 실패",
        description: error.message || "오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const generateDemoDataMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/generate-demo-data", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-todos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/academic-events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-test-result"] });
      queryClient.invalidateQueries({ queryKey: ["/api/metacognition-checks"] });
      toast({
        title: "부스 데모 데이터 생성 완료",
        description: "고등학교 1학년 기준 가상 데이터가 생성되었습니다.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "데모 데이터 생성 실패",
        description: error.message || "오류가 발생했습니다.",
        variant: "destructive",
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
      setSubjectSearchQuery("");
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
    setSubjectSearchQuery("");
    setTimetableDialogOpen(true);
  };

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

  const filteredSubjects = useMemo(() => {
    if (!subjectSearchQuery.trim()) return subjects;
    const query = subjectSearchQuery.toLowerCase();
    return subjects.filter(subject => 
      subject.name.toLowerCase().includes(query)
    );
  }, [subjects, subjectSearchQuery]);

  const toggleSubjectSelection = (subjectId: string) => {
    const newSelection = new Set(selectedSubjectIds);
    if (newSelection.has(subjectId)) {
      newSelection.delete(subjectId);
    } else {
      newSelection.add(subjectId);
    }
    setSelectedSubjectIds(newSelection);
  };

  const selectAllSubjects = () => {
    if (selectedSubjectIds.size === subjects.length) {
      setSelectedSubjectIds(new Set());
    } else {
      setSelectedSubjectIds(new Set(subjects.map(s => s.id)));
    }
  };

  const hasTestResult = testResult && (testResult.animalType1 || testResult.animalType2 || testResult.learningStyle || testResult.mbtiType);

  const incompleteTodos = todos
    .filter(todo => !todo.isCompleted)
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
    })
    .slice(0, 5);

  const getSubjectName = (subjectId: string | null) => {
    if (!subjectId) return "기타";
    const subject = subjects.find(s => s.id === subjectId);
    return subject?.name || "알 수 없음";
  };

  const tests = [
    {
      title: "동물 유형 테스트 1",
      description: "친구들과의 관계와 학습 태도를 파악하는 테스트",
      icon: ClipboardList,
      href: "/test1",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "동물 유형 테스트 2",
      description: "일상생활과 학습 방식을 파악하는 테스트",
      icon: ClipboardList,
      href: "/test2",
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "학습 스타일 테스트",
      description: "평소 학습 방법과 습관을 분석하는 테스트",
      icon: Lightbulb,
      href: "/learning-test",
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      title: "MBTI 테스트",
      description: "성격 유형을 파악하는 MBTI 테스트",
      icon: Brain,
      href: "/mbti-test",
      color: "text-violet-600",
      bgColor: "bg-violet-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-title">
            학습 리소스 센터
          </h1>
          <p className="text-muted-foreground text-base">
            성격 유형 테스트와 효과적인 학습 전략을 확인하세요
          </p>
        </div>

        <div className="flex items-center gap-3">
          {userData?.loggedIn ? (
            <>
              <div className="flex items-center gap-2" data-testid="user-info">
                {userData.user?.picture && (
                  <img 
                    src={userData.user.picture} 
                    alt={userData.user.name}
                    className="w-8 h-8 rounded-full"
                  />
                )}
                <span className="text-sm font-medium">{userData.user?.name}</span>
              </div>
              <Button
                variant="outline"
                size="default"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                {logoutMutation.isPending ? "로그아웃 중..." : "로그아웃"}
              </Button>
            </>
          ) : (
            <Button
              variant="default"
              size="default"
              onClick={() => window.location.href = '/auth/user-login/google'}
              data-testid="button-login"
            >
              <LogIn className="h-4 w-4 mr-2" />
              Google 로그인
            </Button>
          )}
        </div>
      </div>

      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950 border-amber-200 dark:border-amber-800" data-testid="card-daily-quote">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Quote className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <CardTitle className="text-lg text-amber-900 dark:text-amber-100">오늘의 명언</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPastQuotesDialogOpen(true)}
              className="text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100"
              data-testid="button-past-quotes"
            >
              지난 명언 보기
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <p className="text-lg font-medium text-amber-900 dark:text-amber-100 mb-2 italic" data-testid="text-quote">
            "{todayQuote.quote}"
          </p>
          <p className="text-sm text-amber-700 dark:text-amber-300 text-right" data-testid="text-quote-author">
            - {todayQuote.author}
          </p>
        </CardContent>
      </Card>

      <Dialog open={pastQuotesDialogOpen} onOpenChange={setPastQuotesDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>지난 명언</DialogTitle>
            <DialogDescription>최근 30일간의 명언입니다</DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 space-y-3 pr-2">
            {pastQuotes.map((item) => (
              <div
                key={item.date}
                className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800"
                data-testid={`past-quote-${item.date}`}
              >
                <p className="text-xs text-amber-600 dark:text-amber-400 mb-1">{item.formattedDate}</p>
                <p className="text-sm font-medium text-amber-900 dark:text-amber-100 italic">"{item.quote}"</p>
                <p className="text-xs text-amber-700 dark:text-amber-300 text-right mt-1">- {item.author}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Card data-testid="card-daily-plan">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">일일 계획</CardTitle>
          </div>
          <CardDescription>오늘의 시간 블록 (예: 20:00-21:00 수학: 내신 프린트 p.10~15)</CardDescription>
        </CardHeader>
        <CardContent>
          {blocksLoading ? (
            <p className="text-muted-foreground text-center py-4">로딩 중...</p>
          ) : sortedBlocks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">등록된 시간 블록이 없습니다</p>
              <Link href="/planner">
                <Button variant="outline" className="mt-4" data-testid="button-go-to-planner">
                  플래너에서 시간 블록 추가하기
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedBlocks.map((block) => {
                const subject = subjects.find(s => s.id === block.subjectId);
                return (
                  <div
                    key={block.id}
                    className={`p-4 border rounded-lg ${block.isCompleted ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : ""} ${block.isBuffer ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" : ""}`}
                    data-testid={`timeblock-home-${block.id}`}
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
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTimeBlockMutation.mutate(block.id)}
                        disabled={deleteTimeBlockMutation.isPending}
                        data-testid={`button-delete-block-home-${block.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-dday">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">D-day 일정</CardTitle>
          </div>
          <CardDescription>중요한 시험, 과제 등의 남은 기간을 확인하세요</CardDescription>
        </CardHeader>
        <CardContent>
          {sortedDdayTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">등록된 D-day 일정이 없습니다</p>
              <Link href="/calendar">
                <Button variant="outline" className="mt-4" data-testid="button-go-to-calendar">
                  캘린더에서 D-day 추가하기
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedDdayTasks.map((task) => {
                const isPast = task.ddayInfo.diff < 0;
                const isToday = task.ddayInfo.diff === 0;
                const displayDate = task.dueDate.slice(0, 10);
                return (
                  <div
                    key={task.id}
                    className={`p-4 border rounded-lg flex items-center justify-between ${isToday ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800" : isPast ? "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800" : ""}`}
                    data-testid={`dday-item-${task.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`text-lg font-bold ${isToday ? "text-red-600 dark:text-red-400" : isPast ? "text-gray-500" : "text-primary"}`}>
                        {task.ddayInfo.text}
                      </div>
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-muted-foreground">{displayDate}</p>
                      </div>
                      {(task.isDday ?? 0) >= 1 && (
                        <Badge variant="default" className="bg-amber-500">
                          {"★".repeat(task.isDday ?? 0)}
                        </Badge>
                      )}
                      {task.category && (
                        <Badge variant="secondary">{task.category}</Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDdayMutation.mutate(task.id)}
                      disabled={removeDdayMutation.isPending}
                      data-testid={`button-remove-dday-${task.id}`}
                    >
                      <X className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Link href="/integrated-test">
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-primary hover-elevate" data-testid="card-integrated-test">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">통합 성향 테스트</CardTitle>
                    <CardDescription className="text-base mt-1">
                      4가지 테스트를 한 번에! 나만의 학습 전략을 찾아보세요
                    </CardDescription>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">동물 유형 1</span>
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">동물 유형 2</span>
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">학습 스타일</span>
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary">MBTI</span>
                </div>
              </div>
              <Button variant="default" size="lg" className="ml-4" data-testid="button-start-integrated-test">
                시작하기 →
              </Button>
            </div>
          </CardHeader>
        </Card>
      </Link>

      <Card className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-green-500/10">
                  <Wand2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle>플래너 자동 생성</CardTitle>
                  <CardDescription className="mt-1">
                    통합 성향 테스트 결과를 기반으로 맞춤형 플래너를 생성합니다
                  </CardDescription>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!hasTestResult ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                플래너 자동 생성을 위해서는 먼저 <Link href="/integrated-test" className="font-medium underline">통합 성향 테스트</Link>를 완료해야 합니다.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium whitespace-nowrap">학교급:</span>
                  <Select 
                    value={schoolLevel} 
                    onValueChange={(value) => {
                      setSchoolLevel(value);
                      const newGrades = schoolLevelOptions.find(opt => opt.value === value)?.grades || [1];
                      if (!newGrades.includes(grade)) {
                        setGrade(newGrades[0]);
                      }
                    }}
                  >
                    <SelectTrigger className="w-[120px]" data-testid="select-school-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {schoolLevelOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium whitespace-nowrap">학년:</span>
                  <Select 
                    value={grade.toString()} 
                    onValueChange={(value) => setGrade(parseInt(value))}
                  >
                    <SelectTrigger className="w-[80px]" data-testid="select-grade">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGrades.map(g => (
                        <SelectItem key={g} value={g.toString()}>{g}학년</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {subjects.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">플래너를 생성할 과목 선택:</span>
                    <Button variant="ghost" size="sm" onClick={selectAllSubjects} data-testid="button-select-all-subjects-home">
                      {selectedSubjectIds.size === subjects.length ? "전체 해제" : "전체 선택"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {subjects.map(subject => (
                      <div 
                        key={subject.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                          selectedSubjectIds.has(subject.id) 
                            ? 'border-primary bg-primary/10' 
                            : 'border-border hover:bg-muted/50'
                        }`}
                        onClick={() => toggleSubjectSelection(subject.id)}
                        data-testid={`checkbox-subject-${subject.id}`}
                      >
                        <Checkbox 
                          checked={selectedSubjectIds.has(subject.id)}
                          onCheckedChange={() => toggleSubjectSelection(subject.id)}
                        />
                        <div 
                          className="h-3 w-3 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: subject.color }}
                        />
                        <span className="text-sm truncate">{subject.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    등록된 과목이 없습니다. <Link href="/settings" className="font-medium underline">설정</Link>에서 먼저 과목을 추가해주세요.
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2 pt-2 flex-wrap">
                <Button 
                  variant="default" 
                  onClick={() => generatePlannerMutation.mutate({ 
                    schoolLevel, 
                    grade, 
                    subjectIds: Array.from(selectedSubjectIds) 
                  })}
                  disabled={generatePlannerMutation.isPending || selectedSubjectIds.size === 0}
                  data-testid="button-generate-planner"
                >
                  <Wand2 className="h-4 w-4 mr-2" />
                  {generatePlannerMutation.isPending ? "생성 중..." : `플래너 생성 (${selectedSubjectIds.size}개 과목)`}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setResetPlannerDialogOpen(true)}
                  disabled={resetPlannerMutation.isPending}
                  data-testid="button-reset-planner"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  플래너 초기화
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => generateDemoDataMutation.mutate()}
                  disabled={generateDemoDataMutation.isPending}
                  data-testid="button-generate-demo-data"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {generateDemoDataMutation.isPending ? "생성 중..." : "부스 데모 데이터"}
                </Button>
              </div>

              <div className="text-sm text-muted-foreground space-y-1 pt-2">
                <p><strong>테스트 결과 기반:</strong> {testResult?.learningStyle && `학습 스타일 - ${testResult.learningStyle}`}{testResult?.mbtiType && ` · MBTI - ${testResult.mbtiType}`}</p>
                <p><strong>생성 항목:</strong> 할 일 · 학습 기록 · 캘린더 일정 (시간표는 직접 편집)</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={resetPlannerDialogOpen} onOpenChange={(open) => !resetPlannerMutation.isPending && setResetPlannerDialogOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>플래너를 초기화하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              모든 과목, 시간표, 할 일, 학습 기록, 캘린더 일정이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-reset-planner">취소</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => resetPlannerMutation.mutate()}
              disabled={resetPlannerMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-reset-planner"
            >
              {resetPlannerMutation.isPending ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />초기화 중...</>
              ) : (
                "초기화"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">개별 테스트</h2>
          <p className="text-muted-foreground">
            원하는 테스트만 따로 진행할 수도 있습니다
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tests.map((test) => (
            <a key={test.title} href={test.href}>
              <Card className="hover-elevate h-full">
                <CardHeader className="space-y-4">
                  <div className={`p-4 rounded-lg ${test.bgColor} w-fit`}>
                    <test.icon className={`h-8 w-8 ${test.color}`} />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-lg">
                      {test.title}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {test.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </a>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle>주간 시간표</CardTitle>
            </div>
            <Button
              variant={timetableEditMode ? "default" : "outline"}
              size="sm"
              onClick={() => setTimetableEditMode(!timetableEditMode)}
              data-testid="button-toggle-timetable-edit-home"
            >
              <Edit3 className="h-4 w-4 mr-2" />
              {timetableEditMode ? "편집 완료" : "편집 모드"}
            </Button>
          </div>
          <CardDescription>주간 시간표를 직접 편집하세요</CardDescription>
        </CardHeader>
        <CardContent>
          {subjects.length === 0 ? (
            <div className="text-muted-foreground text-center py-8">
              <Link href="/settings" className="underline">설정</Link>에서 먼저 과목을 추가해주세요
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
                            data-testid={`home-timetable-cell-${dayIndex}-${period}`}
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
                  value={subjectSearchQuery}
                  onChange={(e) => setSubjectSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-subject-search"
                />
              </div>
              <div className="grid gap-2 max-h-48 overflow-y-auto">
                {filteredSubjects.length === 0 ? (
                  <div className="text-sm text-muted-foreground text-center py-4">
                    검색 결과가 없습니다
                  </div>
                ) : (
                  filteredSubjects.map((subject) => (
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
                  data-testid="input-timetable-start-time-home"
                />
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">종료 시간</Label>
                <Input
                  type="time"
                  value={timetableEndTime}
                  onChange={(e) => setTimetableEndTime(e.target.value)}
                  data-testid="input-timetable-end-time-home"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSaveTimetableEntry}
                disabled={!timetableSelectedSubject || createTimetableEntryMutation.isPending}
                className="flex-1"
                data-testid="button-save-timetable-entry-home"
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
                    setSubjectSearchQuery("");
                  }
                }}
                data-testid="button-clear-timetable-entry-home"
              >
                <X className="h-4 w-4 mr-2" />
                비우기
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {incompleteTodos.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <ClipboardList className="h-6 w-6" />
              할일 목록
            </h2>
            <Link href="/my-page">
              <Button variant="ghost" size="sm" data-testid="button-view-all-todos">
                전체 보기 →
              </Button>
            </Link>
          </div>
          <Card>
            <CardContent className="p-6 space-y-3">
              {incompleteTodos.map(todo => (
                <div 
                  key={todo.id} 
                  className="flex items-start gap-3 p-3 rounded-md hover-elevate"
                  data-testid={`home-todo-item-${todo.id}`}
                >
                  <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{todo.title}</span>
                      <div className={`w-2 h-2 rounded-full ${priorityColors[todo.priority] || priorityColors.medium}`} />
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {getSubjectName(todo.subjectId)}
                      {todo.dueDate && ` · ${new Date(todo.dueDate).toLocaleDateString('ko-KR')}`}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}
