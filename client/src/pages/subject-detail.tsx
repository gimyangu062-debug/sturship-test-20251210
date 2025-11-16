import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, ArrowLeft, Pencil, Trash2, BookOpen } from "lucide-react";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WeeklyContent, Subject } from "@shared/schema";
import { insertWeeklyContentSchema } from "@shared/schema";

const weeklyContentFormSchema = insertWeeklyContentSchema.omit({ subjectId: true });
type WeeklyContentFormData = z.infer<typeof weeklyContentFormSchema>;

export default function SubjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<WeeklyContent | null>(null);

  const { data: subject, isLoading: subjectLoading } = useQuery<Subject>({
    queryKey: ["/api/subjects", id],
    enabled: !!id,
  });

  const { data: contents = [] } = useQuery<WeeklyContent[]>({
    queryKey: ["/api/subjects", id, "weekly-contents"],
    enabled: !!id && !!subject,
  });

  const form = useForm<WeeklyContentFormData>({
    resolver: zodResolver(weeklyContentFormSchema),
    defaultValues: {
      semester: "1학기",
      week: 1,
      title: "",
      content: "",
      objectives: "",
      resources: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: WeeklyContentFormData) => {
      return await apiRequest("POST", `/api/subjects/${id}/weekly-contents`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", id, "weekly-contents"] });
      form.reset();
      setDialogOpen(false);
      toast({ title: "주차별 내용이 추가되었습니다" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id: contentId, data }: { id: string; data: Partial<WeeklyContent> }) => {
      return await apiRequest("PATCH", `/api/weekly-contents/${contentId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", id, "weekly-contents"] });
      setEditingContent(null);
      setDialogOpen(false);
      toast({ title: "주차별 내용이 수정되었습니다" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (contentId: string) => {
      return await apiRequest("DELETE", `/api/weekly-contents/${contentId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", id, "weekly-contents"] });
      toast({ title: "주차별 내용이 삭제되었습니다" });
    },
  });

  const handleOpenDialog = (content?: WeeklyContent) => {
    if (content) {
      setEditingContent(content);
      form.reset({
        semester: content.semester,
        week: content.week,
        title: content.title,
        content: content.content || "",
        objectives: content.objectives || "",
        resources: content.resources || "",
      });
    } else {
      setEditingContent(null);
      form.reset({
        semester: "1학기",
        week: 1,
        title: "",
        content: "",
        objectives: "",
        resources: "",
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = (data: WeeklyContentFormData) => {
    if (editingContent) {
      updateMutation.mutate({ id: editingContent.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const groupedContents = contents.reduce((acc, content) => {
    if (!acc[content.semester]) {
      acc[content.semester] = [];
    }
    acc[content.semester].push(content);
    return acc;
  }, {} as Record<string, WeeklyContent[]>);

  Object.keys(groupedContents).forEach(semester => {
    groupedContents[semester].sort((a, b) => a.week - b.week);
  });

  if (subjectLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <p className="text-muted-foreground text-center">로딩 중...</p>
      </div>
    );
  }

  if (!subject && id) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/planner")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">과목을 찾을 수 없습니다</h1>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              요청하신 과목을 찾을 수 없습니다
            </p>
            <Button onClick={() => navigate("/planner")} data-testid="button-back-to-planner">
              플래너로 돌아가기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/planner")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-subject-name">
              {subject?.name || "과목"}
            </h1>
            <p className="text-muted-foreground">학기별 주차별 학습 내용을 관리하세요</p>
          </div>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} data-testid="button-add-content">
              <Plus className="h-4 w-4 mr-2" />
              주차 내용 추가
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingContent ? "주차 내용 수정" : "새 주차 내용 추가"}</DialogTitle>
              <DialogDescription>
                {editingContent ? "주차별 학습 내용을 수정하세요" : "학기와 주차를 선택하고 학습 내용을 입력하세요"}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="semester"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>학기 *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-semester">
                              <SelectValue placeholder="학기 선택" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1학기">1학기</SelectItem>
                            <SelectItem value="2학기">2학기</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="week"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>주차 *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            max="20"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                            data-testid="input-week"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>제목 *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="예: 파이썬 기초 문법" data-testid="input-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>학습 내용</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="이번 주에 배울 내용을 입력하세요"
                          rows={4}
                          data-testid="textarea-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="objectives"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>학습 목표</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="이번 주의 학습 목표를 입력하세요"
                          rows={3}
                          data-testid="textarea-objectives"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="resources"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>학습 자료</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="참고 자료나 링크를 입력하세요"
                          rows={3}
                          data-testid="textarea-resources"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    취소
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-submit"
                  >
                    {editingContent ? "수정" : "추가"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {Object.keys(groupedContents).length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                아직 등록된 주차별 내용이 없습니다
              </p>
              <Button onClick={() => handleOpenDialog()} data-testid="button-add-first-content">
                <Plus className="h-4 w-4 mr-2" />
                첫 주차 내용 추가하기
              </Button>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedContents).map(([semester, semesterContents]) => (
            <Card key={semester} data-testid={`card-semester-${semester}`}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Badge variant="default" className="text-base px-3 py-1">
                    {semester}
                  </Badge>
                  <CardTitle className="text-xl">총 {semesterContents.length}주차</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {semesterContents.map((content) => (
                    <AccordionItem key={content.id} value={content.id}>
                      <AccordionTrigger
                        className="hover:no-underline"
                        data-testid={`accordion-trigger-week-${content.week}`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <Badge variant="outline">{content.week}주차</Badge>
                          <span className="text-left font-medium">{content.title}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4 pt-4">
                          {content.content && (
                            <div>
                              <h4 className="font-semibold text-sm mb-2">학습 내용</h4>
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {content.content}
                              </p>
                            </div>
                          )}
                          {content.objectives && (
                            <div>
                              <h4 className="font-semibold text-sm mb-2">학습 목표</h4>
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {content.objectives}
                              </p>
                            </div>
                          )}
                          {content.resources && (
                            <div>
                              <h4 className="font-semibold text-sm mb-2">학습 자료</h4>
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {content.resources}
                              </p>
                            </div>
                          )}
                          <Separator />
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDialog(content)}
                              data-testid={`button-edit-${content.id}`}
                            >
                              <Pencil className="h-3 w-3 mr-2" />
                              수정
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteMutation.mutate(content.id)}
                              data-testid={`button-delete-${content.id}`}
                            >
                              <Trash2 className="h-3 w-3 mr-2" />
                              삭제
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
