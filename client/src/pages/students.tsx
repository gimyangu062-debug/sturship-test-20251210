import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, QrCode, Pencil, Trash2, Link as LinkIcon, Search, Upload, Download, FileDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertStudentSchema, type Student, type InsertStudent, animalTypes } from "@shared/schema";
import { QRCodeSVG } from "qrcode.react";

export default function Students() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isQROpen, setIsQROpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<any>(null);

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertStudent) => {
      return await apiRequest("POST", "/api/students", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setIsAddOpen(false);
      toast({
        title: "학생 등록 완료",
        description: "학생이 성공적으로 등록되었습니다.",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Student> }) => {
      return await apiRequest("PATCH", `/api/students/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setIsEditOpen(false);
      toast({
        title: "학생 정보 수정 완료",
        description: "학생 정보가 성공적으로 수정되었습니다.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/students/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "학생 삭제 완료",
        description: "학생이 성공적으로 삭제되었습니다.",
      });
    },
  });

  const importMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/students/import', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '파일 가져오기 실패');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setImportResult(data);
      setImportFile(null);
      
      const insertedCount = data.details?.inserted?.length || data.inserted || 0;
      const duplicatesCount = data.details?.duplicates?.length || data.duplicates || 0;
      const errorsCount = data.details?.errors?.length || data.errors || 0;
      
      toast({
        title: "가져오기 완료",
        description: `${insertedCount}명 등록, ${duplicatesCount}명 중복, ${errorsCount}명 오류`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "가져오기 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const form = useForm<InsertStudent>({
    resolver: zodResolver(insertStudentSchema),
    defaultValues: {
      name: "",
      studentNumber: "",
    },
  });

  const editForm = useForm<InsertStudent>({
    resolver: zodResolver(insertStudentSchema),
  });

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (student: Student) => {
    setSelectedStudent(student);
    editForm.reset({
      name: student.name,
      studentNumber: student.studentNumber,
    });
    setIsEditOpen(true);
  };

  const getAnimalEmoji = (animalType: string | null) => {
    if (!animalType) return null;
    return animalTypes.find((a) => a.id === animalType)?.emoji;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "복사 완료",
      description: `${label}가 클립보드에 복사되었습니다.`,
    });
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      const response = await fetch(`/api/students/export?format=${format}`);
      if (!response.ok) throw new Error('내보내기 실패');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `students.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "내보내기 완료",
        description: `${students.length}명의 학생 데이터가 다운로드되었습니다.`,
      });
    } catch (error) {
      toast({
        title: "내보내기 실패",
        description: "파일 다운로드에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadTemplate = async (format: 'xlsx' | 'csv') => {
    try {
      const response = await fetch(`/api/students/template?format=${format}`);
      if (!response.ok) throw new Error('템플릿 다운로드 실패');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `student-template.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "템플릿 다운로드 완료",
        description: "학생 등록 템플릿이 다운로드되었습니다.",
      });
    } catch (error) {
      toast({
        title: "다운로드 실패",
        description: "템플릿 다운로드에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  const handleImportSubmit = () => {
    if (importFile) {
      importMutation.mutate(importFile);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-students-title">
            학생 관리
          </h1>
          <p className="text-muted-foreground mt-1">
            학생 정보를 등록하고 관리하세요
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="button-download-template">
                <FileDown className="h-4 w-4 mr-2" />
                템플릿 다운로드
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleDownloadTemplate('xlsx')} data-testid="menu-template-excel">
                Excel 파일 (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDownloadTemplate('csv')} data-testid="menu-template-csv">
                CSV 파일 (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-import-students">
                <Upload className="h-4 w-4 mr-2" />
                가져오기
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>학생 가져오기</DialogTitle>
                <DialogDescription>
                  Excel 또는 CSV 파일로 여러 학생을 한 번에 등록하세요
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setImportFile(file);
                        setImportResult(null);
                      }
                    }}
                    data-testid="input-import-file"
                  />
                </div>
                {importResult && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">가져오기 결과</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>성공:</span>
                        <Badge variant="default">{importResult.details?.inserted?.length || importResult.inserted || 0}명</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>중복:</span>
                        <Badge variant="secondary">{importResult.details?.duplicates?.length || importResult.duplicates || 0}명</Badge>
                      </div>
                      {importResult.details?.duplicates?.length > 0 && (
                        <div className="pl-4 space-y-1 text-sm text-muted-foreground">
                          {importResult.details.duplicates.slice(0, 5).map((dup: any, idx: number) => (
                            <div key={idx}>
                              행 {dup.row}: {dup.studentNumber} - {dup.reason}
                            </div>
                          ))}
                          {importResult.details.duplicates.length > 5 && (
                            <div className="text-xs">...외 {importResult.details.duplicates.length - 5}건</div>
                          )}
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>오류:</span>
                        <Badge variant="destructive">{importResult.details?.errors?.length || importResult.errors || 0}명</Badge>
                      </div>
                      {importResult.details?.errors?.length > 0 && (
                        <div className="pl-4 space-y-1 text-sm text-muted-foreground">
                          {importResult.details.errors.slice(0, 5).map((err: any, idx: number) => (
                            <div key={idx}>
                              행 {err.row}: {err.reason}
                            </div>
                          ))}
                          {importResult.details.errors.length > 5 && (
                            <div className="text-xs">...외 {importResult.details.errors.length - 5}건</div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
              <DialogFooter>
                <Button
                  onClick={handleImportSubmit}
                  disabled={!importFile || importMutation.isPending}
                  data-testid="button-submit-import"
                >
                  {importMutation.isPending ? "가져오는 중..." : "가져오기"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="button-export-students">
                <Download className="h-4 w-4 mr-2" />
                내보내기
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('xlsx')} data-testid="menu-export-excel">
                Excel 파일 (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('csv')} data-testid="menu-export-csv">
                CSV 파일 (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-student">
                <Plus className="h-4 w-4 mr-2" />
                학생 추가
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>학생 추가</DialogTitle>
                <DialogDescription>
                  새로운 학생의 정보를 입력하세요
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit((data) => createMutation.mutate(data))}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>이름</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="홍길동"
                            {...field}
                            data-testid="input-student-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="studentNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>학번</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="20240101"
                            {...field}
                            data-testid="input-student-number"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      data-testid="button-submit-student"
                    >
                      {createMutation.isPending ? "등록 중..." : "등록"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center gap-4">
            <div>
              <CardTitle>학생 목록</CardTitle>
              <CardDescription>
                총 {students.length}명의 학생이 등록되어 있습니다
              </CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="이름 또는 학번 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-students"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              로딩 중...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? "검색 결과가 없습니다" : "등록된 학생이 없습니다"}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>이름</TableHead>
                    <TableHead>학번</TableHead>
                    <TableHead>동물 유형1</TableHead>
                    <TableHead>동물 유형2</TableHead>
                    <TableHead>학습 유형</TableHead>
                    <TableHead>MBTI</TableHead>
                    <TableHead>모둠1</TableHead>
                    <TableHead>모둠2</TableHead>
                    <TableHead className="text-right">작업</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id} data-testid={`row-student-${student.id}`}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.studentNumber}</TableCell>
                      <TableCell>
                        {student.animalType1 ? (
                          <Badge variant="secondary">
                            {getAnimalEmoji(student.animalType1)} {student.animalType1}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.animalType2 ? (
                          <Badge variant="secondary">
                            {getAnimalEmoji(student.animalType2)} {student.animalType2}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.learningStyle ? (
                          <Badge variant="secondary">{student.learningStyle}</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.mbti ? (
                          <Badge variant="secondary">{student.mbti}</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.group1 ? (
                          <Badge>{student.group1}조</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.group2 ? (
                          <Badge>{student.group2}조</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedStudent(student);
                              setIsQROpen(true);
                            }}
                            data-testid={`button-qr-${student.id}`}
                          >
                            <QrCode className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(student)}
                            data-testid={`button-edit-${student.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm("정말 삭제하시겠습니까?")) {
                                deleteMutation.mutate(student.id);
                              }
                            }}
                            data-testid={`button-delete-${student.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* QR Code Dialog */}
      <Dialog open={isQROpen} onOpenChange={setIsQROpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedStudent?.name} - QR 코드 & 링크</DialogTitle>
            <DialogDescription>
              학생이 각 테스트에 접근할 수 있는 QR 코드와 링크입니다
            </DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-6">
              {/* Test 1 */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">동물 유형 테스트 1</h3>
                <div className="flex gap-4 items-start">
                  <div className="bg-white p-4 rounded-lg border">
                    <QRCodeSVG
                      value={`${window.location.origin}/test1/${selectedStudent.testLink1}`}
                      size={120}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="text-sm text-muted-foreground">링크 주소</div>
                    <div className="flex gap-2">
                      <Input
                        value={`${window.location.origin}/test1/${selectedStudent.testLink1}`}
                        readOnly
                        className="text-sm"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          copyToClipboard(
                            `${window.location.origin}/test1/${selectedStudent.testLink1}`,
                            "테스트1 링크"
                          )
                        }
                      >
                        <LinkIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Test 2 */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">동물 유형 테스트 2</h3>
                <div className="flex gap-4 items-start">
                  <div className="bg-white p-4 rounded-lg border">
                    <QRCodeSVG
                      value={`${window.location.origin}/test2/${selectedStudent.testLink2}`}
                      size={120}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="text-sm text-muted-foreground">링크 주소</div>
                    <div className="flex gap-2">
                      <Input
                        value={`${window.location.origin}/test2/${selectedStudent.testLink2}`}
                        readOnly
                        className="text-sm"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          copyToClipboard(
                            `${window.location.origin}/test2/${selectedStudent.testLink2}`,
                            "테스트2 링크"
                          )
                        }
                      >
                        <LinkIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Test */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">학습법 분석 테스트</h3>
                <div className="flex gap-4 items-start">
                  <div className="bg-white p-4 rounded-lg border">
                    <QRCodeSVG
                      value={`${window.location.origin}/learning-test/${selectedStudent.learningTestLink}`}
                      size={120}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="text-sm text-muted-foreground">링크 주소</div>
                    <div className="flex gap-2">
                      <Input
                        value={`${window.location.origin}/learning-test/${selectedStudent.learningTestLink}`}
                        readOnly
                        className="text-sm"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          copyToClipboard(
                            `${window.location.origin}/learning-test/${selectedStudent.learningTestLink}`,
                            "학습법 테스트 링크"
                          )
                        }
                      >
                        <LinkIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* MBTI Test */}
              {selectedStudent.mbtiTestLink && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">MBTI 성격 유형 검사</h3>
                  <div className="flex gap-4 items-start">
                    <div className="bg-white p-4 rounded-lg border">
                      <QRCodeSVG
                        value={`${window.location.origin}/mbti-test/${selectedStudent.mbtiTestLink}`}
                        size={120}
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="text-sm text-muted-foreground">링크 주소</div>
                      <div className="flex gap-2">
                        <Input
                          value={`${window.location.origin}/mbti-test/${selectedStudent.mbtiTestLink}`}
                          readOnly
                          className="text-sm"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            copyToClipboard(
                              `${window.location.origin}/mbti-test/${selectedStudent.mbtiTestLink}`,
                              "MBTI 테스트 링크"
                            )
                          }
                        >
                          <LinkIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>학생 정보 수정</DialogTitle>
            <DialogDescription>
              학생의 정보를 수정하세요
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form
              onSubmit={editForm.handleSubmit((data) => {
                if (selectedStudent) {
                  updateMutation.mutate({ id: selectedStudent.id, data });
                }
              })}
              className="space-y-4"
            >
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>이름</FormLabel>
                    <FormControl>
                      <Input placeholder="홍길동" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="studentNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>학번</FormLabel>
                    <FormControl>
                      <Input placeholder="20240101" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "수정 중..." : "수정"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
