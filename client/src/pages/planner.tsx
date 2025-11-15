import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipboardList } from "lucide-react";

export default function Planner() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-title">
          플래너
        </h1>
        <p className="text-muted-foreground text-base">
          학습 계획을 세우고 관리하세요
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>학습 플래너</CardTitle>
              <CardDescription>
                효과적인 학습 계획을 세우고 실천하세요
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">플래너 기능이 곧 추가될 예정입니다</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
