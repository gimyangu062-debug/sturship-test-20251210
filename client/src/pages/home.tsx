import { useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ClipboardList, Lightbulb, Brain, LogIn, LogOut, Sparkles, Wand2, Calendar, Clock, CheckCircle2, Circle, AlertCircle, RefreshCw, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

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
  startTime: string;
  endTime: string;
  room: string | null;
};

type StudyTodo = {
  id: string;
  subjectId: string | null;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  isCompleted: number;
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

const dayNames = ["월", "화", "수", "목", "금", "토", "일"];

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

export default function Home() {
  const { toast } = useToast();
  const [schoolLevel, setSchoolLevel] = useState("high");
  const [grade, setGrade] = useState(1);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<Set<string>>(new Set());
  const [resetPlannerDialogOpen, setResetPlannerDialogOpen] = useState(false);

  const selectedSchoolOption = schoolLevelOptions.find(opt => opt.value === schoolLevel);
  const availableGrades = selectedSchoolOption?.grades || [1, 2, 3];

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

  const today = new Date().getDay();
  const todayIndex = today === 0 ? 7 : today;
  
  // 오늘의 시간표를 찾고, 없으면 다음 평일(월요일) 시간표를 보여줌
  let displayTimetable = timetable
    .filter(entry => entry.dayOfWeek === todayIndex)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  let displayDay = todayIndex;
  let isNextWeek = false;
  
  // 주말이거나 오늘 시간표가 없으면 다음 월요일 시간표 표시
  if (displayTimetable.length === 0 && timetable.length > 0) {
    displayDay = 1; // 월요일
    isNextWeek = todayIndex > 5; // 토요일이나 일요일이면 다음주
    displayTimetable = timetable
      .filter(entry => entry.dayOfWeek === 1)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }
  
  const todaysTimetable = displayTimetable;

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

      {(todaysTimetable.length > 0 || incompleteTodos.length > 0) && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 오늘의 시간표 */}
            {todaysTimetable.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold flex items-center gap-2">
                    <Calendar className="h-6 w-6" />
                    {displayDay === todayIndex ? "오늘의 시간표" : isNextWeek ? "다음 주 시간표" : "내일의 시간표"}
                  </h2>
                  <Link href="/my-page">
                    <Button variant="ghost" size="sm" data-testid="button-view-all-timetable">
                      전체 보기 →
                    </Button>
                  </Link>
                </div>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{dayNames[displayDay - 1]}요일</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {todaysTimetable.map(entry => {
                      const subject = subjects.find(s => s.id === entry.subjectId);
                      return (
                        <div 
                          key={entry.id} 
                          className="p-3 rounded-md text-sm"
                          style={{ 
                            backgroundColor: subject?.color ? `${subject.color}20` : '#f3f4f6',
                            borderLeft: `3px solid ${subject?.color || '#9ca3af'}`
                          }}
                          data-testid={`home-timetable-entry-${entry.id}`}
                        >
                          <div className="font-medium">{subject?.name || "알 수 없음"}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" />
                            {entry.startTime} - {entry.endTime}
                          </div>
                          {entry.room && (
                            <div className="text-xs text-muted-foreground mt-1">{entry.room}</div>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 할일 목록 */}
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
        </>
      )}

    </div>
  );
}
