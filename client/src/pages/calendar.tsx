import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarIcon } from "lucide-react";

export default function Calendar() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">
          캘린더
        </h1>
        <p className="text-muted-foreground text-base">
          학습 일정을 관리하세요
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CalendarIcon className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>캘린더 기능</CardTitle>
              <CardDescription>
                학습 일정과 목표를 한눈에 확인하세요
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">캘린더 기능이 곧 추가될 예정입니다</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
