import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, FileText, Calendar, Trash2, Star, MessageSquare } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Student, GroupActivity, ActivityEvaluation } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertGroupActivitySchema, insertActivityEvaluationSchema } from "@shared/schema";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type ActivityFormData = z.infer<typeof insertGroupActivitySchema>;
type EvaluationFormData = z.infer<typeof insertActivityEvaluationSchema>;

export default function Activities() {
  const { toast } = useToast();
  const [selectedGroupType, setSelectedGroupType] = useState<1 | 2>(1);
  const [selectedGroupNumber, setSelectedGroupNumber] = useState<number>(1);
  const [isActivityDialogOpen, setIsActivityDialogOpen] = useState(false);
  const [expandedActivities, setExpandedActivities] = useState<Set<string>>(new Set());

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: activities = [] } = useQuery<GroupActivity[]>({
    queryKey: ["/api/activities"],
  });

  const { data: allEvaluations = [] } = useQuery<ActivityEvaluation[]>({
    queryKey: ["/api/evaluations", activities.map(a => a.id).join(",")],
    queryFn: async () => {
      const evaluations: ActivityEvaluation[] = [];
      for (const activity of activities) {
        try {
          const res = await fetch(`/api/evaluations/activity/${activity.id}`);
          if (res.ok) {
            const activityEvals = await res.json();
            evaluations.push(...activityEvals);
          }
        } catch (e) {
          console.error(`Failed to fetch evaluations for activity ${activity.id}`, e);
        }
      }
      return evaluations;
    },
    enabled: activities.length > 0,
  });

  const activityForm = useForm<ActivityFormData>({
    resolver: zodResolver(insertGroupActivitySchema),
    defaultValues: {
      groupType: 1,
      groupNumber: 1,
      title: "",
      description: "",
      activityDate: new Date().toISOString().split("T")[0],
    },
  });

  const createActivityMutation = useMutation({
    mutationFn: async (data: ActivityFormData) => {
      return await apiRequest("POST", "/api/activities", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "활동 등록 완료",
        description: "모둠 활동이 등록되었습니다.",
      });
      setIsActivityDialogOpen(false);
      activityForm.reset();
    },
  });

  const deleteActivityMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/activities/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "활동 삭제 완료",
        description: "모둠 활동이 삭제되었습니다.",
      });
    },
  });

  const createOrUpdateEvaluationMutation = useMutation({
    mutationFn: async ({ evaluationId, data }: { evaluationId?: string; data: EvaluationFormData }) => {
      if (evaluationId) {
        return await apiRequest("PATCH", `/api/evaluations/${evaluationId}`, data);
      }
      return await apiRequest("POST", "/api/evaluations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evaluations"] });
      toast({
        title: "평가 저장 완료",
        description: "학생 평가가 저장되었습니다.",
      });
    },
  });

  const handleSubmitActivity = (data: ActivityFormData) => {
    createActivityMutation.mutate(data);
  };

  const handleDeleteActivity = (id: string) => {
    if (confirm("정말 이 활동을 삭제하시겠습니까?")) {
      deleteActivityMutation.mutate(id);
    }
  };

  const [localEvaluations, setLocalEvaluations] = useState<Map<string, { score: number | null; comment: string | null }>>(new Map());

  const getEvaluationKey = (activityId: string, studentId: string) => `${activityId}:${studentId}`;

  const getEvaluationValue = (activityId: string, studentId: string, field: "score" | "comment") => {
    const key = getEvaluationKey(activityId, studentId);
    const local = localEvaluations.get(key);
    const existing = allEvaluations.find((e) => e.activityId === activityId && e.studentId === studentId);
    
    if (local !== undefined) {
      return field === "score" ? local.score : local.comment;
    }
    return field === "score" ? existing?.score : existing?.comment;
  };

  const handleEvaluationChange = (activityId: string, studentId: string, field: "score" | "comment", value: string | number | null) => {
    const key = getEvaluationKey(activityId, studentId);
    const current = localEvaluations.get(key);
    const existing = allEvaluations.find((e) => e.activityId === activityId && e.studentId === studentId);
    
    setLocalEvaluations((prev) => {
      const newMap = new Map(prev);
      newMap.set(key, {
        score: field === "score" ? (value as number | null) : (current?.score ?? existing?.score ?? null),
        comment: field === "comment" ? (value as string | null) : (current?.comment ?? existing?.comment ?? null),
      });
      return newMap;
    });
  };

  const saveEvaluation = (activityId: string, studentId: string) => {
    const key = getEvaluationKey(activityId, studentId);
    const local = localEvaluations.get(key);
    const existing = allEvaluations.find((e) => e.activityId === activityId && e.studentId === studentId);
    
    if (!local) return;

    const evaluationData: EvaluationFormData = {
      activityId,
      studentId,
      score: local.score,
      comment: local.comment,
    };

    createOrUpdateEvaluationMutation.mutate({
      evaluationId: existing?.id,
      data: evaluationData,
    }, {
      onSuccess: () => {
        setLocalEvaluations((prev) => {
          const newMap = new Map(prev);
          newMap.delete(key);
          return newMap;
        });
      },
    });
  };

  const toggleActivityExpanded = (activityId: string) => {
    const newExpanded = new Set(expandedActivities);
    if (newExpanded.has(activityId)) {
      newExpanded.delete(activityId);
    } else {
      newExpanded.add(activityId);
    }
    setExpandedActivities(newExpanded);
  };

  const filteredActivities = activities.filter(
    (a) => a.groupType === selectedGroupType && a.groupNumber === selectedGroupNumber
  );

  const availableGroups = Array.from(
    new Set(
      students
        .map((s) => (selectedGroupType === 1 ? s.group1 : s.group2))
        .filter((g): g is number => g !== null)
    )
  ).sort((a, b) => a - b);

  const getGroupStudents = (groupType: number, groupNumber: number): Student[] => {
    return students.filter((s) => {
      const studentGroup = groupType === 1 ? s.group1 : s.group2;
      return studentGroup === groupNumber;
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-activities-title">
            모둠 활동 기록
          </h1>
          <p className="text-muted-foreground mt-1">모둠별 활동을 기록하고 평가하세요</p>
        </div>
        <Dialog open={isActivityDialogOpen} onOpenChange={setIsActivityDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-activity">
              <Plus className="h-4 w-4 mr-2" />
              활동 추가
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 활동 추가</DialogTitle>
              <DialogDescription>모둠 활동 정보를 입력하세요</DialogDescription>
            </DialogHeader>
            <Form {...activityForm}>
              <form onSubmit={activityForm.handleSubmit(handleSubmitActivity)} className="space-y-4">
                <FormField
                  control={activityForm.control}
                  name="groupType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>모둠 유형</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger data-testid="select-group-type">
                            <SelectValue placeholder="모둠 유형 선택" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">모둠1 (동물 유형1)</SelectItem>
                          <SelectItem value="2">모둠2 (동물 유형2)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={activityForm.control}
                  name="groupNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>모둠 번호</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          data-testid="input-group-number"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={activityForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>활동 제목</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-activity-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={activityForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>활동 설명</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} data-testid="input-activity-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={activityForm.control}
                  name="activityDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>활동 날짜</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-activity-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={createActivityMutation.isPending} data-testid="button-submit-activity">
                    {createActivityMutation.isPending ? "등록 중..." : "등록"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 items-center">
        <Label>모둠 유형:</Label>
        <Select value={String(selectedGroupType)} onValueChange={(value) => setSelectedGroupType(parseInt(value) as 1 | 2)}>
          <SelectTrigger className="w-48" data-testid="select-filter-group-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">모둠1 (동물 유형1)</SelectItem>
            <SelectItem value="2">모둠2 (동물 유형2)</SelectItem>
          </SelectContent>
        </Select>

        <Label>모둠 번호:</Label>
        <Select
          value={String(selectedGroupNumber)}
          onValueChange={(value) => setSelectedGroupNumber(parseInt(value))}
          disabled={availableGroups.length === 0}
        >
          <SelectTrigger className="w-32" data-testid="select-filter-group-number">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableGroups.map((groupNum) => (
              <SelectItem key={groupNum} value={String(groupNum)}>
                {groupNum}번 모둠
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {filteredActivities.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">등록된 활동이 없습니다.</p>
            </CardContent>
          </Card>
        ) : (
          filteredActivities.map((activity) => {
            const groupStudents = getGroupStudents(activity.groupType, activity.groupNumber);
            const isExpanded = expandedActivities.has(activity.id);
            
            return (
              <Card key={activity.id} data-testid={`card-activity-${activity.id}`}>
                <Collapsible open={isExpanded} onOpenChange={() => toggleActivityExpanded(activity.id)}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CollapsibleTrigger asChild>
                        <div className="flex-1 cursor-pointer">
                          <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            {activity.title}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-2">
                            <Calendar className="h-4 w-4" />
                            {activity.activityDate}
                          </CardDescription>
                        </div>
                      </CollapsibleTrigger>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteActivity(activity.id)}
                          data-testid={`button-delete-activity-${activity.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {activity.description && <p className="text-sm text-muted-foreground mt-2">{activity.description}</p>}
                  </CardHeader>
                  
                  <CollapsibleContent>
                    <CardContent>
                      <div className="space-y-3">
                        <h4 className="font-semibold text-sm">학생별 평가</h4>
                        {groupStudents.length === 0 ? (
                          <p className="text-sm text-muted-foreground">이 모둠에 학생이 없습니다.</p>
                        ) : (
                          <div className="space-y-2">
                            {groupStudents.map((student) => {
                              const evaluation = allEvaluations.find(
                                (e) => e.activityId === activity.id && e.studentId === student.id
                              );
                              
                              return (
                                <div key={student.id} className="flex items-center gap-3 p-3 border rounded-md" data-testid={`evaluation-${activity.id}-${student.id}`}>
                                  <div className="flex-1">
                                    <p className="font-medium text-sm">{student.name}</p>
                                    <p className="text-xs text-muted-foreground">{student.studentNumber}</p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Star className="h-4 w-4 text-muted-foreground" />
                                    <Input
                                      type="number"
                                      min="0"
                                      max="100"
                                      placeholder="점수"
                                      className="w-20"
                                      value={getEvaluationValue(activity.id, student.id, "score") ?? ""}
                                      onChange={(e) => {
                                        const value = e.target.value === "" ? null : parseInt(e.target.value);
                                        handleEvaluationChange(activity.id, student.id, "score", value);
                                      }}
                                      onBlur={() => saveEvaluation(activity.id, student.id)}
                                      data-testid={`input-score-${activity.id}-${student.id}`}
                                    />
                                  </div>
                                  <div className="flex items-center gap-2 flex-1">
                                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                                    <Input
                                      placeholder="코멘트"
                                      value={getEvaluationValue(activity.id, student.id, "comment") ?? ""}
                                      onChange={(e) => {
                                        handleEvaluationChange(activity.id, student.id, "comment", e.target.value || null);
                                      }}
                                      onBlur={() => saveEvaluation(activity.id, student.id)}
                                      data-testid={`input-comment-${activity.id}-${student.id}`}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
