import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, CheckCircle2, Clock } from "lucide-react";
import type { Student } from "@shared/schema";

export default function Tests() {
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const test1Completed = students.filter((s) => s.animalType1).length;
  const test2Completed = students.filter((s) => s.animalType2).length;
  const learningCompleted = students.filter((s) => s.learningStyle).length;

  const tests = [
    {
      title: "동물 유형 테스트 1",
      description: "친구들과의 관계와 학습 태도를 파악하는 테스트",
      completed: test1Completed,
      total: students.length,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "동물 유형 테스트 2",
      description: "일상생활과 학습 방식을 파악하는 테스트",
      completed: test2Completed,
      total: students.length,
      icon: FileText,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "학습법 분석 테스트",
      description: "평소 학습 방법과 습관을 분석하는 테스트",
      completed: learningCompleted,
      total: students.length,
      icon: FileText,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-tests-title">
          테스트 관리
        </h1>
        <p className="text-muted-foreground mt-1">
          학생들의 테스트 진행 상황을 확인하세요
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tests.map((test) => {
          const percentage = test.total > 0 ? Math.round((test.completed / test.total) * 100) : 0;
          const testId = test.title.replace(/\s+/g, '-').toLowerCase();
          return (
            <Card key={test.title} className="hover-elevate" data-testid={`card-${testId}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-lg" data-testid={`text-${testId}-title`}>
                      {test.title}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {test.description}
                    </CardDescription>
                  </div>
                  <div className={`p-3 rounded-lg ${test.bgColor}`}>
                    <test.icon className={`h-6 w-6 ${test.color}`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">완료율</span>
                    <span className="font-medium" data-testid={`text-${testId}-percentage`}>
                      {percentage}%
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${percentage}%` }}
                      data-testid={`progress-${testId}`}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span data-testid={`text-${testId}-completed`}>완료: {test.completed}명</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span data-testid={`text-${testId}-pending`}>대기: {test.total - test.completed}명</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>테스트 사용 방법</CardTitle>
          <CardDescription>
            학생들이 테스트를 완료할 수 있도록 안내하세요
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  1
                </div>
                학생 정보 등록
              </h3>
              <p className="text-sm text-muted-foreground ml-8">
                학생 관리 페이지에서 학생들의 이름과 학번을 등록합니다.
                등록과 동시에 각 학생별로 고유한 테스트 링크가 자동 생성됩니다.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  2
                </div>
                QR 코드 또는 링크 공유
              </h3>
              <p className="text-sm text-muted-foreground ml-8">
                학생 목록에서 각 학생의 QR 코드를 확인하거나 링크를 복사하여
                학생들에게 공유합니다. 각 학생은 3개의 테스트 링크를 받게 됩니다.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  3
                </div>
                테스트 진행
              </h3>
              <p className="text-sm text-muted-foreground ml-8">
                학생들이 각자의 링크로 접속하여 테스트를 완료합니다.
                동물 유형 테스트 1, 2는 각 5문항, 학습법 분석은 6문항으로 구성되어 있습니다.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  4
                </div>
                결과 확인 및 모둠 편성
              </h3>
              <p className="text-sm text-muted-foreground ml-8">
                테스트 완료 후 결과 대시보드에서 통계를 확인하고,
                모둠 관리 페이지에서 자동으로 모둠을 편성할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-semibold text-sm">💡 참고사항</h4>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
              <li>각 학생의 테스트 링크는 고유하며, 다른 학생이 사용할 수 없습니다</li>
              <li>테스트는 한 번만 완료할 수 있으며, 결과는 자동으로 저장됩니다</li>
              <li>모든 학생이 테스트를 완료한 후 모둠을 편성하는 것을 권장합니다</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
