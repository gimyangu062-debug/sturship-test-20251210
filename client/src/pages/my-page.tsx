import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BookOpen, Brain, Sparkles, Calendar, ClipboardList, Clock, GraduationCap, CheckCircle2, Circle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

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

type StudyRecord = {
  id: string;
  subjectId: string;
  studyDate: string;
  startTime: string;
  endTime: string;
  duration: number;
  notes: string | null;
  rating: number | null;
};

const animalTypeNames: Record<string, string> = {
  lion: "사자",
  dolphin: "돌고래",
  owl: "올빼미",
  elephant: "코끼리",
  tiger: "호랑이",
  cow: "소",
  dog: "개",
  eagle: "독수리",
  peacock: "공작",
  deer: "사슴",
  monkey: "원숭이",
};

const learningStyleNames: Record<string, string> = {
  visual: "시각형",
  auditory: "청각형",
  kinesthetic: "체감각형",
  reading: "읽기/쓰기형",
};

const dayNames = ["월", "화", "수", "목", "금", "토", "일"];

const priorityColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

export default function MyPage() {
  const { data: testResult, isLoading: testResultLoading } = useQuery<UserTestResult>({
    queryKey: ["/api/user-test-result"],
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: timetable = [], isLoading: timetableLoading } = useQuery<TimetableEntry[]>({
    queryKey: ["/api/timetable"],
  });

  const { data: todos = [], isLoading: todosLoading } = useQuery<StudyTodo[]>({
    queryKey: ["/api/study-todos"],
  });

  const { data: records = [], isLoading: recordsLoading } = useQuery<StudyRecord[]>({
    queryKey: ["/api/study-records"],
  });

  const getSubjectName = (subjectId: string | null) => {
    if (!subjectId) return "기타";
    const subject = subjects.find(s => s.id === subjectId);
    return subject?.name || "알 수 없음";
  };

  const groupedTimetable = timetable.reduce((acc, entry) => {
    if (!acc[entry.dayOfWeek]) {
      acc[entry.dayOfWeek] = [];
    }
    acc[entry.dayOfWeek].push(entry);
    return acc;
  }, {} as Record<number, TimetableEntry[]>);

  // Sort timetable entries by start time
  Object.keys(groupedTimetable).forEach(day => {
    groupedTimetable[parseInt(day)].sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  const resources = [
    {
      title: "학습 전략 훈련",
      description: "효과적인 학습 전략을 배우고 적용해보세요",
      icon: BookOpen,
      href: "/learning-strategies",
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "MBTI 학습법",
      description: "MBTI 유형별 맞춤 학습 방법을 확인하세요",
      icon: Brain,
      href: "/mbti-recommendations",
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "동물 유형 가이드",
      description: "동물 유형별 성격 특징과 팀워크 방법을 알아보세요",
      icon: Sparkles,
      href: "/animal-type-guide",
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">
          마이페이지
        </h1>
        <p className="text-muted-foreground text-base">
          나의 학습 데이터와 가이드를 확인하세요
        </p>
      </div>

      {/* 테스트 결과 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Brain className="h-6 w-6" />
          테스트 결과
        </h2>
        {testResultLoading ? (
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ) : testResult ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card data-testid="card-test-result-animal1">
              <CardHeader>
                <CardTitle className="text-lg">동물 유형 테스트 1</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className="text-base px-3 py-1" data-testid="badge-animal-type-1">
                  {testResult.animalType1 ? animalTypeNames[testResult.animalType1] || testResult.animalType1 : "미완료"}
                </Badge>
              </CardContent>
            </Card>

            <Card data-testid="card-test-result-animal2">
              <CardHeader>
                <CardTitle className="text-lg">동물 유형 테스트 2</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className="text-base px-3 py-1" data-testid="badge-animal-type-2">
                  {testResult.animalType2 ? animalTypeNames[testResult.animalType2] || testResult.animalType2 : "미완료"}
                </Badge>
              </CardContent>
            </Card>

            <Card data-testid="card-test-result-learning">
              <CardHeader>
                <CardTitle className="text-lg">학습 스타일</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className="text-base px-3 py-1 mb-3" data-testid="badge-learning-style">
                  {testResult.learningStyle ? learningStyleNames[testResult.learningStyle] || testResult.learningStyle : "미완료"}
                </Badge>
                {(testResult.visualScore !== null || testResult.auditoryScore !== null || 
                  testResult.kinestheticScore !== null || testResult.readingScore !== null) && (
                  <div className="space-y-2 mt-3">
                    <div className="flex justify-between text-sm">
                      <span>시각형</span>
                      <span className="font-semibold">{testResult.visualScore || 0}점</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>청각형</span>
                      <span className="font-semibold">{testResult.auditoryScore || 0}점</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>체감각형</span>
                      <span className="font-semibold">{testResult.kinestheticScore || 0}점</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>읽기/쓰기형</span>
                      <span className="font-semibold">{testResult.readingScore || 0}점</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-test-result-mbti">
              <CardHeader>
                <CardTitle className="text-lg">MBTI</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className="text-base px-3 py-1" data-testid="badge-mbti-type">
                  {testResult.mbtiType || "미완료"}
                </Badge>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              아직 완료된 테스트 결과가 없습니다.
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* 과목 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <GraduationCap className="h-6 w-6" />
          내 과목
        </h2>
        {subjectsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : subjects.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {subjects.map(subject => (
              <Card key={subject.id} data-testid={`card-subject-${subject.id}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: subject.color }}
                  />
                  <div className="flex items-center gap-2">
                    {subject.icon && <span className="text-lg">{subject.icon}</span>}
                    <span className="font-medium">{subject.name}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              등록된 과목이 없습니다.
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* 시간표 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Calendar className="h-6 w-6" />
          주간 시간표
        </h2>
        {timetableLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : Object.keys(groupedTimetable).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(day => (
              <Card key={day} data-testid={`card-timetable-day-${day}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-center">{dayNames[day - 1]}요일</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {groupedTimetable[day]?.map(entry => {
                    const subject = subjects.find(s => s.id === entry.subjectId);
                    return (
                      <div 
                        key={entry.id} 
                        className="p-2 rounded-md text-sm"
                        style={{ 
                          backgroundColor: subject?.color ? `${subject.color}20` : '#f3f4f6',
                          borderLeft: `3px solid ${subject?.color || '#9ca3af'}`
                        }}
                        data-testid={`timetable-entry-${entry.id}`}
                      >
                        <div className="font-medium">{subject?.name || "알 수 없음"}</div>
                        <div className="text-xs text-muted-foreground">
                          {entry.startTime} - {entry.endTime}
                        </div>
                        {entry.room && (
                          <div className="text-xs text-muted-foreground">{entry.room}</div>
                        )}
                      </div>
                    );
                  }) || (
                    <div className="text-sm text-muted-foreground text-center py-4">
                      수업 없음
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              등록된 시간표가 없습니다.
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* 할일 목록과 학습 기록을 두 컬럼으로 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 할일 목록 섹션 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <ClipboardList className="h-6 w-6" />
            할일 목록
          </h2>
          {todosLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : todos.length > 0 ? (
            <Card>
              <CardContent className="p-6 space-y-3">
                {todos.slice(0, 5).map(todo => (
                  <div 
                    key={todo.id} 
                    className="flex items-start gap-3 p-3 rounded-md hover-elevate"
                    data-testid={`todo-item-${todo.id}`}
                  >
                    {todo.isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-medium ${todo.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                          {todo.title}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${priorityColors[todo.priority] || priorityColors.medium}`} />
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {getSubjectName(todo.subjectId)}
                        {todo.dueDate && ` · ${new Date(todo.dueDate).toLocaleDateString('ko-KR')}`}
                      </div>
                    </div>
                  </div>
                ))}
                {todos.length > 5 && (
                  <div className="text-sm text-muted-foreground text-center pt-2">
                    외 {todos.length - 5}개 항목
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                등록된 할일이 없습니다.
              </CardContent>
            </Card>
          )}
        </div>

        {/* 학습 기록 섹션 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Clock className="h-6 w-6" />
            최근 학습 기록
          </h2>
          {recordsLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : records.length > 0 ? (
            <Card>
              <CardContent className="p-6 space-y-3">
                {records.slice(0, 5).map(record => {
                  const subject = subjects.find(s => s.id === record.subjectId);
                  return (
                    <div 
                      key={record.id} 
                      className="p-3 rounded-md hover-elevate"
                      style={{ 
                        backgroundColor: subject?.color ? `${subject.color}15` : '#f9fafb',
                      }}
                      data-testid={`record-item-${record.id}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{subject?.name || "알 수 없음"}</span>
                        <Badge variant="outline">{record.duration}분</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(record.studyDate).toLocaleDateString('ko-KR')} · {record.startTime} - {record.endTime}
                      </div>
                      {record.notes && (
                        <div className="text-sm mt-2">{record.notes}</div>
                      )}
                      {record.rating && (
                        <div className="text-sm mt-2">
                          {"⭐".repeat(record.rating)}
                        </div>
                      )}
                    </div>
                  );
                })}
                {records.length > 5 && (
                  <div className="text-sm text-muted-foreground text-center pt-2">
                    외 {records.length - 5}개 기록
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                등록된 학습 기록이 없습니다.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Separator />

      {/* 학습 가이드 섹션 */}
      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">학습 가이드</h2>
          <p className="text-muted-foreground">
            효과적인 학습 방법과 유형별 맞춤 가이드
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <a key={resource.title} href={resource.href}>
              <Card className="hover-elevate h-full">
                <CardHeader className="space-y-4">
                  <div className={`p-4 rounded-lg ${resource.bgColor} w-fit`}>
                    <resource.icon className={`h-8 w-8 ${resource.color}`} />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl">
                      {resource.title}
                    </CardTitle>
                    <CardDescription className="text-base">
                      {resource.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
