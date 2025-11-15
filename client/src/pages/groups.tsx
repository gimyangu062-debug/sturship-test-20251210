import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Shuffle, Users, ChevronDown, Settings, Info } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Student, Group } from "@shared/schema";
import { animalTypes, animalTypes2, mbtiTypes } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";

type GroupMode = "basic" | "advanced";
type GroupPurpose = "discussion" | "project" | "cooperative" | "competitive";
type GroupCountMode = "auto" | "manual";

interface GroupOptions {
  targetGroupSize: number;
  groupCountMode: GroupCountMode;
  targetGroupCount?: number;
  groupPurpose?: GroupPurpose;
  className?: string;
}

export default function Groups() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("group1");
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<GroupMode>("basic");
  const [selectedTestType, setSelectedTestType] = useState<"test1" | "test2">("test1");
  
  // Group configuration options
  const [groupSize, setGroupSize] = useState<number>(4);
  const [groupCountMode, setGroupCountMode] = useState<GroupCountMode>("auto");
  const [groupCount, setGroupCount] = useState<number>(6);
  const [groupPurpose, setGroupPurpose] = useState<GroupPurpose>("discussion");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [viewFilter, setViewFilter] = useState<string>("all"); // Filter for viewing groups

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  // Get unique class names
  const classNames = Array.from(new Set(students.map(s => s.className).filter(Boolean))).sort();

  const generateGroupMutation = useMutation({
    mutationFn: async (params: {
      testType: "test1" | "test2";
      mode: GroupMode;
      options: GroupOptions;
    }) => {
      return await apiRequest("POST", "/api/groups/generate", params);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      const groupName = variables.testType === "test1" ? "모둠1" : "모둠2";
      const modeText = variables.mode === "basic" ? "기본" : "고급";
      toast({
        title: `${groupName} ${modeText} 생성 완료`,
        description: "설정한 옵션에 따라 모둠이 생성되었습니다.",
      });
      setConfigDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "모둠 생성 실패",
        description: error.message || "모둠 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const openConfigDialog = (mode: GroupMode, testType: "test1" | "test2") => {
    setSelectedMode(mode);
    setSelectedTestType(testType);
    setSelectedClass(viewFilter); // Initialize dialog class selection from page filter
    setConfigDialogOpen(true);
  };

  const handleGenerateGroup = () => {
    const options: GroupOptions = {
      targetGroupSize: groupSize,
      groupCountMode,
      targetGroupCount: groupCountMode === "manual" ? groupCount : undefined,
      groupPurpose: selectedMode === "advanced" ? groupPurpose : undefined,
      className: selectedClass === "all" ? undefined : selectedClass,
    };

    generateGroupMutation.mutate({
      testType: selectedTestType,
      mode: selectedMode,
      options,
    });
  };

  // Filter groups by class
  const filteredGroups = groups.filter((g) => {
    if (viewFilter === "all") return true;
    return g.className === viewFilter;
  });

  const test1Groups = filteredGroups.filter((g) => g.testType === "test1").sort((a, b) => a.groupNumber - b.groupNumber);
  const test2Groups = filteredGroups.filter((g) => g.testType === "test2").sort((a, b) => a.groupNumber - b.groupNumber);

  // Group students (legacy - fallback if groups not available)
  const group1Map = new Map<number, Student[]>();
  const group2Map = new Map<number, Student[]>();

  students.forEach((student) => {
    if (student.group1) {
      if (!group1Map.has(student.group1)) {
        group1Map.set(student.group1, []);
      }
      group1Map.get(student.group1)!.push(student);
    }
    if (student.group2) {
      if (!group2Map.has(student.group2)) {
        group2Map.set(student.group2, []);
      }
      group2Map.get(student.group2)!.push(student);
    }
  });

  const group1Array = Array.from(group1Map.entries()).sort((a, b) => a[0] - b[0]);
  const group2Array = Array.from(group2Map.entries()).sort((a, b) => a[0] - b[0]);

  const getInitials = (name: string) => {
    return name.substring(0, 2);
  };

  const studentsWithTest1 = students.filter((s) => s.animalType1).length;
  const studentsWithTest2 = students.filter((s) => s.animalType2).length;

  // New render function using groups data
  const renderGroupCardsFromGroups = (groupList: Group[]) => {
    if (groupList.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground" data-testid="text-no-groups">
          <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>생성된 모둠이 없습니다</p>
          <p className="text-sm mt-2">위의 모둠 자동 생성 버튼을 클릭하세요</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groupList.map((group) => {
          const memberDetails = group.memberDetails as any || [];
          return (
            <Card key={group.id} className="hover-elevate" data-testid={`card-group-${group.groupNumber}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl" data-testid={`text-group-number-${group.groupNumber}`}>
                    {group.name}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Badge variant="secondary" data-testid={`badge-group-count-${group.groupNumber}`}>
                      {memberDetails.length}명
                    </Badge>
                    {group.compatibilityScore !== null && (
                      <Badge variant="default" data-testid={`badge-group-score-${group.groupNumber}`}>
                        {group.compatibilityScore}점
                      </Badge>
                    )}
                  </div>
                </div>
                <CardDescription data-testid={`text-group-members-${group.groupNumber}`}>
                  {memberDetails.map((m: any) => m.studentName).join(", ")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {memberDetails.map((member: any) => (
                    <div
                      key={member.studentId}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                      data-testid={`row-group-member-${member.studentId}`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {getInitials(member.studentName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-medium" data-testid={`text-member-name-${member.studentId}`}>
                          {member.studentName}
                        </div>
                        <div className="text-sm text-muted-foreground" data-testid={`text-member-score-${member.studentId}`}>
                          호환성: {member.totalScore}점
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderGroupCards = (groupArray: [number, Student[]][]) => {
    if (groupArray.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground" data-testid="text-no-groups">
          <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>생성된 모둠이 없습니다</p>
          <p className="text-sm mt-2">위의 모둠 자동 생성 버튼을 클릭하세요</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groupArray.map(([groupNum, members]) => (
          <Card key={groupNum} className="hover-elevate" data-testid={`card-group-${groupNum}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl" data-testid={`text-group-number-${groupNum}`}>
                  {groupNum}조
                </CardTitle>
                <Badge variant="secondary" data-testid={`badge-group-count-${groupNum}`}>
                  {members.length}명
                </Badge>
              </div>
              <CardDescription data-testid={`text-group-members-${groupNum}`}>
                {members.map((m) => m.name).join(", ")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`row-group-member-${member.id}`}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-medium" data-testid={`text-member-name-${member.id}`}>
                        {member.name}
                      </div>
                      <div className="text-sm text-muted-foreground" data-testid={`text-member-number-${member.id}`}>
                        {member.studentNumber}
                      </div>
                    </div>
                    <div>
                      {activeTab === "group1" && member.animalType1 && (
                        <Badge variant="outline" className="text-xs" data-testid={`badge-member-type-${member.id}`}>
                          {member.animalType1}
                        </Badge>
                      )}
                      {activeTab === "group2" && member.animalType2 && (
                        <Badge variant="outline" className="text-xs" data-testid={`badge-member-type-${member.id}`}>
                          {member.animalType2}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-groups-title">
          모둠 관리
        </h1>
        <p className="text-muted-foreground mt-1">
          동물 유형을 기반으로 모둠을 관리하세요
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="group1" data-testid="tab-group1">
              모둠1 (동물 유형1)
            </TabsTrigger>
            <TabsTrigger value="group2" data-testid="tab-group2">
              모둠2 (동물 유형2)
            </TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <Select value={viewFilter} onValueChange={setViewFilter}>
              <SelectTrigger className="w-[150px]" data-testid="select-class-filter">
                <SelectValue placeholder="전체 반" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 반</SelectItem>
                {classNames.map((className) => (
                  <SelectItem key={className} value={className!}>
                    {className}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {activeTab === "group1" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    disabled={generateGroupMutation.isPending || studentsWithTest1 === 0}
                    data-testid="button-generate-group1"
                  >
                    <Shuffle className="h-4 w-4 mr-2" />
                    {generateGroupMutation.isPending ? "생성 중..." : "모둠1 생성"}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>모둠 생성 방식</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => openConfigDialog("basic", "test1")} data-testid="menu-basic-group1">
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">기본 생성</div>
                      <div className="text-xs text-muted-foreground">동물 유형만 고려</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => openConfigDialog("advanced", "test1")}
                    disabled={students.filter((s) => s.animalType1 && s.learningStyle).length === 0}
                    data-testid="menu-advanced-group1"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">고급 생성</div>
                      <div className="text-xs text-muted-foreground">동물 유형 + 학습법 고려</div>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {activeTab === "group2" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    disabled={generateGroupMutation.isPending || studentsWithTest2 === 0}
                    data-testid="button-generate-group2"
                  >
                    <Shuffle className="h-4 w-4 mr-2" />
                    {generateGroupMutation.isPending ? "생성 중..." : "모둠2 생성"}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>모둠 생성 방식</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => openConfigDialog("basic", "test2")} data-testid="menu-basic-group2">
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">기본 생성</div>
                      <div className="text-xs text-muted-foreground">동물 유형만 고려</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => openConfigDialog("advanced", "test2")}
                    disabled={students.filter((s) => s.animalType2 && s.learningStyle).length === 0}
                    data-testid="menu-advanced-group2"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">고급 생성</div>
                      <div className="text-xs text-muted-foreground">동물 유형 + 학습법 고려</div>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <TabsContent value="group1" className="space-y-6">
          <Card data-testid="card-group1-info">
            <CardHeader>
              <CardTitle data-testid="text-group1-info-title">모둠1 정보</CardTitle>
              <CardDescription>
                동물 유형 테스트1 결과를 기반으로 생성된 모둠입니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="text-muted-foreground">테스트 완료: </span>
                  <span className="font-medium" data-testid="text-group1-test-completed">
                    {studentsWithTest1} / {students.length}명
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">생성된 모둠: </span>
                  <span className="font-medium" data-testid="text-group1-count">
                    {test1Groups.length}개
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {renderGroupCardsFromGroups(test1Groups)}
        </TabsContent>

        <TabsContent value="group2" className="space-y-6">
          <Card data-testid="card-group2-info">
            <CardHeader>
              <CardTitle data-testid="text-group2-info-title">모둠2 정보</CardTitle>
              <CardDescription>
                동물 유형 테스트2 결과를 기반으로 생성된 모둠입니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="text-muted-foreground">테스트 완료: </span>
                  <span className="font-medium" data-testid="text-group2-test-completed">
                    {studentsWithTest2} / {students.length}명
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">생성된 모둠: </span>
                  <span className="font-medium" data-testid="text-group2-count">
                    {test2Groups.length}개
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {renderGroupCardsFromGroups(test2Groups)}
        </TabsContent>
      </Tabs>

      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-group-config">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">
              모둠 생성 설정
            </DialogTitle>
            <DialogDescription>
              {selectedMode === "basic" ? "기본 생성" : "고급 생성"} 모드로 모둠을 구성합니다
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="class-filter" className="text-sm font-medium">
                반 선택
              </Label>
              <Select
                value={selectedClass}
                onValueChange={setSelectedClass}
              >
                <SelectTrigger id="class-filter" data-testid="select-class">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 반</SelectItem>
                  {classNames.map((className) => (
                    <SelectItem key={className} value={className!}>
                      {className}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="group-size" className="text-sm font-medium">
                모둠 인원
              </Label>
              <Select
                value={groupSize.toString()}
                onValueChange={(value) => setGroupSize(Number(value))}
              >
                <SelectTrigger id="group-size" data-testid="select-group-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3명</SelectItem>
                  <SelectItem value="4">4명</SelectItem>
                  <SelectItem value="5">5명</SelectItem>
                  <SelectItem value="6">6명</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">모둠 수 설정</Label>
              <RadioGroup
                value={groupCountMode}
                onValueChange={(value) => setGroupCountMode(value as GroupCountMode)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="auto" data-testid="radio-auto" />
                  <Label htmlFor="auto" className="font-normal cursor-pointer">
                    자동 계산 (학생 수에 따라)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual" id="manual" data-testid="radio-manual" />
                  <Label htmlFor="manual" className="font-normal cursor-pointer">
                    수동 지정
                  </Label>
                </div>
              </RadioGroup>

              {groupCountMode === "manual" && (
                <div className="ml-6">
                  <Select
                    value={groupCount.toString()}
                    onValueChange={(value) => setGroupCount(Number(value))}
                  >
                    <SelectTrigger data-testid="select-group-count">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num}개 모둠
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {selectedMode === "advanced" && (
              <div className="space-y-2">
                <Label htmlFor="purpose" className="text-sm font-medium">
                  모둠 수업 목적
                </Label>
                <Select
                  value={groupPurpose}
                  onValueChange={(value) => setGroupPurpose(value as GroupPurpose)}
                >
                  <SelectTrigger id="purpose" data-testid="select-purpose">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discussion">
                      <div className="flex flex-col gap-1">
                        <div className="font-medium">토론</div>
                        <div className="text-xs text-muted-foreground">
                          다양한 성격 유형 혼합
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="project">
                      <div className="flex flex-col gap-1">
                        <div className="font-medium">프로젝트</div>
                        <div className="text-xs text-muted-foreground">
                          역할 분담 가능한 조합
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="cooperative">
                      <div className="flex flex-col gap-1">
                        <div className="font-medium">협동학습</div>
                        <div className="text-xs text-muted-foreground">
                          학습 스타일 다양성
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="competitive">
                      <div className="flex flex-col gap-1">
                        <div className="font-medium">경쟁학습</div>
                        <div className="text-xs text-muted-foreground">
                          균등한 실력 분배
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfigDialogOpen(false)}
              data-testid="button-cancel"
            >
              취소
            </Button>
            <Button
              onClick={handleGenerateGroup}
              disabled={generateGroupMutation.isPending}
              data-testid="button-confirm-generate"
            >
              {generateGroupMutation.isPending ? (
                <>
                  <Settings className="h-4 w-4 mr-2 animate-spin" />
                  생성 중...
                </>
              ) : (
                <>
                  <Shuffle className="h-4 w-4 mr-2" />
                  모둠 생성
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
