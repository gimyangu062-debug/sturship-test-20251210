import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle2, BookOpen } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import type { Student } from "@shared/schema";
import { animalTypes, learningStyles } from "@shared/schema";

export default function Dashboard() {
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const test1Completed = students.filter((s) => s.animalType1).length;
  const test2Completed = students.filter((s) => s.animalType2).length;
  const learningCompleted = students.filter((s) => s.learningStyle).length;

  // Animal type 1 distribution
  const animalType1Counts: Record<string, number> = {};
  students.forEach((s) => {
    if (s.animalType1) {
      animalType1Counts[s.animalType1] = (animalType1Counts[s.animalType1] || 0) + 1;
    }
  });

  const animalType1Data = animalTypes.map((type) => ({
    name: type.name,
    value: animalType1Counts[type.id] || 0,
    emoji: type.emoji,
  }));

  // Animal type 2 distribution
  const animalType2Counts: Record<string, number> = {};
  students.forEach((s) => {
    if (s.animalType2) {
      animalType2Counts[s.animalType2] = (animalType2Counts[s.animalType2] || 0) + 1;
    }
  });

  const animalType2Data = animalTypes.map((type) => ({
    name: type.name,
    value: animalType2Counts[type.id] || 0,
    emoji: type.emoji,
  }));

  // Learning styles distribution
  const learningStyleCounts: Record<string, number> = {};
  students.forEach((s) => {
    if (s.learningStyle) {
      learningStyleCounts[s.learningStyle] = (learningStyleCounts[s.learningStyle] || 0) + 1;
    }
  });

  const learningStyleData = learningStyles.map((style) => ({
    name: style.name,
    value: learningStyleCounts[style.id] || 0,
    emoji: style.emoji,
  }));

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

  const stats = [
    {
      title: "전체 학생",
      value: students.length,
      icon: Users,
      description: "등록된 학생 수",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "테스트 완료율",
      value: students.length > 0 ? `${Math.round((test1Completed / students.length) * 100)}%` : "0%",
      icon: CheckCircle2,
      description: "동물 유형 테스트1",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "학습법 분석",
      value: students.length > 0 ? `${Math.round((learningCompleted / students.length) * 100)}%` : "0%",
      icon: BookOpen,
      description: "학습법 테스트 완료율",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
          결과 대시보드
        </h1>
        <p className="text-muted-foreground mt-1">
          학생들의 테스트 결과와 통계를 확인하세요
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const statId = stat.title.replace(/\s+/g, '-').toLowerCase();
          return (
            <Card key={stat.title} data-testid={`card-stat-${statId}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-medium" data-testid={`text-stat-title-${statId}`}>
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold" data-testid={`text-stat-value-${statId}`}>
                  {stat.value}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-animal-type1-distribution">
          <CardHeader>
            <CardTitle data-testid="text-animal-type1-distribution-title">
              동물 유형 분포 (테스트1)
            </CardTitle>
            <CardDescription data-testid="text-animal-type1-distribution-count">
              {test1Completed}명 완료 / 전체 {students.length}명
            </CardDescription>
          </CardHeader>
          <CardContent>
            {test1Completed > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={animalType1Data.filter((d) => d.value > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.emoji} ${entry.value}명`}
                      outerRadius={80}
                      fill="hsl(var(--primary))"
                      dataKey="value"
                    >
                      {animalType1Data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2">
                  {animalType1Data.filter((d) => d.value > 0).map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm">
                        {item.emoji} {item.name}: {item.value}명
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                아직 완료된 테스트가 없습니다
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-animal-type2-distribution">
          <CardHeader>
            <CardTitle data-testid="text-animal-type2-distribution-title">
              동물 유형 분포 (테스트2)
            </CardTitle>
            <CardDescription data-testid="text-animal-type2-distribution-count">
              {test2Completed}명 완료 / 전체 {students.length}명
            </CardDescription>
          </CardHeader>
          <CardContent>
            {test2Completed > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={animalType2Data.filter((d) => d.value > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.emoji} ${entry.value}명`}
                      outerRadius={80}
                      fill="hsl(var(--primary))"
                      dataKey="value"
                    >
                      {animalType2Data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2">
                  {animalType2Data.filter((d) => d.value > 0).map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm">
                        {item.emoji} {item.name}: {item.value}명
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                아직 완료된 테스트가 없습니다
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-learning-style-distribution">
        <CardHeader>
          <CardTitle data-testid="text-learning-style-distribution-title">
            학습 유형 분포
          </CardTitle>
          <CardDescription data-testid="text-learning-style-distribution-count">
            {learningCompleted}명 완료 / 전체 {students.length}명
          </CardDescription>
        </CardHeader>
        <CardContent>
          {learningCompleted > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={learningStyleData.filter((d) => d.value > 0)}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="hsl(var(--primary))" name="학생 수" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              아직 완료된 학습법 테스트가 없습니다
            </div>
          )}
        </CardContent>
      </Card>

      {students.length > 0 && (
        <Card data-testid="card-student-test-status">
          <CardHeader>
            <CardTitle data-testid="text-student-test-status-title">
              학생별 테스트 현황
            </CardTitle>
            <CardDescription>
              각 학생의 테스트 완료 상태를 확인하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {students.slice(0, 10).map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  data-testid={`row-student-status-${student.id}`}
                >
                  <div className="flex-1">
                    <div className="font-medium" data-testid={`text-student-name-${student.id}`}>
                      {student.name}
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-student-number-${student.id}`}>
                      {student.studentNumber}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Badge 
                      variant={student.animalType1 ? "default" : "secondary"}
                      data-testid={`badge-test1-${student.id}`}
                    >
                      테스트1
                    </Badge>
                    <Badge 
                      variant={student.animalType2 ? "default" : "secondary"}
                      data-testid={`badge-test2-${student.id}`}
                    >
                      테스트2
                    </Badge>
                    <Badge 
                      variant={student.learningStyle ? "default" : "secondary"}
                      data-testid={`badge-learning-${student.id}`}
                    >
                      학습법
                    </Badge>
                  </div>
                </div>
              ))}
              {students.length > 10 && (
                <div className="text-center text-sm text-muted-foreground pt-2">
                  그 외 {students.length - 10}명의 학생...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
