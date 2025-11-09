import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Shuffle, Users, ChevronDown } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Student } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function Groups() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("group1");

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const generateGroup1Mutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/groups/generate1", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "모둠1 생성 완료",
        description: "동물 유형1을 기반으로 모둠이 생성되었습니다.",
      });
    },
  });

  const generateGroup2Mutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/groups/generate2", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "모둠2 생성 완료",
        description: "동물 유형2를 기반으로 모둠이 생성되었습니다.",
      });
    },
  });

  const generateAdvancedMutation = useMutation({
    mutationFn: async ({ testType }: { testType: "test1" | "test2" }) => {
      return await apiRequest("POST", "/api/groups/generate-advanced", { testType });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      const groupName = variables.testType === "test1" ? "모둠1" : "모둠2";
      toast({
        title: `${groupName} 고급 생성 완료`,
        description: "동물 유형과 학습법을 모두 고려하여 모둠이 생성되었습니다.",
      });
    },
  });

  // Group students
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
            {activeTab === "group1" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    disabled={generateGroup1Mutation.isPending || generateAdvancedMutation.isPending || studentsWithTest1 === 0}
                    data-testid="button-generate-group1"
                  >
                    <Shuffle className="h-4 w-4 mr-2" />
                    {generateGroup1Mutation.isPending || generateAdvancedMutation.isPending ? "생성 중..." : "모둠1 생성"}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>모둠 생성 방식</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => generateGroup1Mutation.mutate()} data-testid="menu-basic-group1">
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">기본 생성</div>
                      <div className="text-xs text-muted-foreground">동물 유형만 고려</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => generateAdvancedMutation.mutate({ testType: "test1" })}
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
                    disabled={generateGroup2Mutation.isPending || generateAdvancedMutation.isPending || studentsWithTest2 === 0}
                    data-testid="button-generate-group2"
                  >
                    <Shuffle className="h-4 w-4 mr-2" />
                    {generateGroup2Mutation.isPending || generateAdvancedMutation.isPending ? "생성 중..." : "모둠2 생성"}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>모둠 생성 방식</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => generateGroup2Mutation.mutate()} data-testid="menu-basic-group2">
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">기본 생성</div>
                      <div className="text-xs text-muted-foreground">동물 유형만 고려</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => generateAdvancedMutation.mutate({ testType: "test2" })}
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
                    {group1Array.length}개
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {renderGroupCards(group1Array)}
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
                    {group2Array.length}개
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {renderGroupCards(group2Array)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
