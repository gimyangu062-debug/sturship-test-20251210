import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, QrCode, Pencil, Trash2, Link as LinkIcon, Search, Upload, Download, FileDown, Eye, Users as UsersIcon, Heart, AlertTriangle, ArrowUpDown, Filter, X, FileText } from "lucide-react";
import { Link } from "wouter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { normalizeTestResult } from "@/lib/jsonbUtils";
import { 
  insertStudentSchema, 
  type Student, 
  type InsertStudent, 
  type AnimalTest1Result,
  type AnimalTest2Result,
  type LearningStyleResult,
  type MbtiTestResult,
  animalTypes,
  animalTypes2,
  learningStyles,
  mbtiTypes,
  mbtiQuestions,
  animalTest1Questions,
  learningStyleQuestions,
} from "@shared/schema";
import { QRCodeSVG } from "qrcode.react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";

// Type guards for test results - defensive checks for jsonb fields
function isAnimalTest1Result(data: any): data is AnimalTest1Result {
  return data && typeof data.animalType === 'string' && data.answers !== undefined;
}

function isAnimalTest2Result(data: any): data is AnimalTest2Result {
  return data && typeof data.animalType === 'string' && data.answers !== undefined;
}

function isLearningStyleResult(data: any): data is LearningStyleResult {
  return data && typeof data.learningStyle === 'string' && data.scores !== undefined;
}

function isMbtiTestResult(data: any): data is MbtiTestResult {
  return data && typeof data.mbtiType === 'string' && data.answers !== undefined;
}

export default function Students() {
  const { toast} = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isQROpen, setIsQROpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<any>(null);
  
  // Sorting and filtering state
  const [sortBy, setSortBy] = useState<'name' | 'studentNumber' | 'className'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterClassName, setFilterClassName] = useState<string>('all');
  const [filterAnimalType1, setFilterAnimalType1] = useState<string>('all');
  const [filterAnimalType2, setFilterAnimalType2] = useState<string>('all');
  const [filterLearningStyle, setFilterLearningStyle] = useState<string>('all');
  const [filterMbti, setFilterMbti] = useState<string>('all');
  
  const [testResultDialog, setTestResultDialog] = useState<{
    isOpen: boolean;
    type: 'animal1' | 'animal2' | 'learning' | 'mbti' | null;
    studentId: string | null;
  }>({ isOpen: false, type: null, studentId: null });
  
  const [groupDetailDialog, setGroupDetailDialog] = useState<{
    isOpen: boolean;
    groupType: 'group1' | 'group2' | null;
    groupNumber: number | null;
  }>({ isOpen: false, groupType: null, groupNumber: null });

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

  const generateTestDataMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/students/generate-test-data", {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      const { results } = data;
      toast({
        title: "테스트 데이터 생성 완료",
        description: `${results.studentsUpdated}명 업데이트, ${results.animal1Created + results.animal2Created + results.learningCreated + results.mbtiCreated}개 테스트 결과 생성`,
      });
    },
    onError: () => {
      toast({
        title: "테스트 데이터 생성 실패",
        description: "테스트 데이터 생성에 실패했습니다.",
        variant: "destructive",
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

  // Test result queries (lazy loaded) - using apiRequest for consistency
  const { data: testResultData, isLoading: isTestResultLoading, error: testResultError } = useQuery<
    AnimalTest1Result | AnimalTest2Result | LearningStyleResult | MbtiTestResult | null
  >({
    queryKey: ['/api/students', testResultDialog.studentId, testResultDialog.type, 'result'],
    queryFn: async () => {
      if (!testResultDialog.studentId || !testResultDialog.type) return null;
      
      const endpoints = {
        animal1: `/api/students/${testResultDialog.studentId}/animal-test1-result`,
        animal2: `/api/students/${testResultDialog.studentId}/animal-test2-result`,
        learning: `/api/students/${testResultDialog.studentId}/learning-style-result`,
        mbti: `/api/students/${testResultDialog.studentId}/mbti-result`,
      };
      
      try {
        const result = await apiRequest("GET", endpoints[testResultDialog.type]);
        // Parse response as JSON
        const data = await result.json();
        
        // Normalize JSONB fields using utility (handles stringified JSON and keyed objects)
        const normalized = normalizeTestResult(data);
        
        return normalized;
      } catch (error: any) {
        // Return null for 404 (no results found) to show "no data" UI instead of error
        // Check multiple possible error shapes:
        // 1. Error object with message like "404: Not Found"
        // 2. Error object with status property
        // 3. Response object with status property
        const errorMessage = error?.message || String(error);
        const errorStatus = error?.status || error?.response?.status;
        
        if (errorStatus === 404 || errorMessage.startsWith('404') || errorMessage.includes('404')) {
          return null;
        }
        
        // For other errors, rethrow the original error for better debugging
        throw error;
      }
    },
    enabled: testResultDialog.isOpen && !!testResultDialog.studentId && !!testResultDialog.type,
    retry: false,
  });

  const form = useForm<InsertStudent>({
    resolver: zodResolver(insertStudentSchema),
    defaultValues: {
      name: "",
      studentNumber: "",
      className: "",
    },
  });

  const editForm = useForm<InsertStudent>({
    resolver: zodResolver(insertStudentSchema),
  });

  // Filtered and sorted students with useMemo for performance
  const filteredStudents = useMemo(() => {
    let result = students;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(
        (student) =>
          student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.studentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (student.className?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Apply className filter
    if (filterClassName !== 'all') {
      result = result.filter(student => student.className === filterClassName);
    }
    
    // Apply animalType1 filter
    if (filterAnimalType1 !== 'all') {
      result = result.filter(student => student.animalType1 === filterAnimalType1);
    }
    
    // Apply animalType2 filter
    if (filterAnimalType2 !== 'all') {
      result = result.filter(student => student.animalType2 === filterAnimalType2);
    }
    
    // Apply learningStyle filter
    if (filterLearningStyle !== 'all') {
      result = result.filter(student => student.learningStyle === filterLearningStyle);
    }
    
    // Apply MBTI filter
    if (filterMbti !== 'all') {
      result = result.filter(student => student.mbti === filterMbti);
    }
    
    // Apply sorting
    result = [...result].sort((a, b) => {
      let aValue = a[sortBy] || '';
      let bValue = b[sortBy] || '';
      
      // Convert to string for comparison
      aValue = String(aValue).toLowerCase();
      bValue = String(bValue).toLowerCase();
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
    
    return result;
  }, [students, searchTerm, filterClassName, filterAnimalType1, filterAnimalType2, filterLearningStyle, filterMbti, sortBy, sortOrder]);

  // Get unique values for filters
  const uniqueClassNames = useMemo(() => {
    const classes = students.map(s => s.className).filter(Boolean) as string[];
    return Array.from(new Set(classes)).sort();
  }, [students]);
  
  const uniqueAnimalTypes1 = useMemo(() => {
    const types = students.map(s => s.animalType1).filter(Boolean) as string[];
    return Array.from(new Set(types)).sort();
  }, [students]);
  
  const uniqueAnimalTypes2 = useMemo(() => {
    const types = students.map(s => s.animalType2).filter(Boolean) as string[];
    return Array.from(new Set(types)).sort();
  }, [students]);
  
  const uniqueLearningStyles = useMemo(() => {
    const styles = students.map(s => s.learningStyle).filter(Boolean) as string[];
    return Array.from(new Set(styles)).sort();
  }, [students]);
  
  const uniqueMbtiTypes = useMemo(() => {
    const types = students.map(s => s.mbti).filter(Boolean) as string[];
    return Array.from(new Set(types)).sort();
  }, [students]);
  
  // Check if any filter is active
  const hasActiveFilters = filterClassName !== 'all' || filterAnimalType1 !== 'all' || filterAnimalType2 !== 'all' || filterLearningStyle !== 'all' || filterMbti !== 'all';
  
  // Clear all filters
  const clearAllFilters = () => {
    setFilterClassName('all');
    setFilterAnimalType1('all');
    setFilterAnimalType2('all');
    setFilterLearningStyle('all');
    setFilterMbti('all');
  };

  const handleEdit = (student: Student) => {
    setSelectedStudent(student);
    editForm.reset({
      name: student.name,
      studentNumber: student.studentNumber,
      className: student.className || "",
      animalType1: student.animalType1 || "",
      animalType2: student.animalType2 || "",
      learningStyle: student.learningStyle || "",
      mbti: student.mbti || "",
      animalType1Notes: student.animalType1Notes || "",
      animalType2Notes: student.animalType2Notes || "",
      learningStyleNotes: student.learningStyleNotes || "",
      mbtiNotes: student.mbtiNotes || "",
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

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" data-testid="button-generate-test-data">
                <AlertTriangle className="h-4 w-4 mr-2" />
                테스트 데이터 생성
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>테스트 데이터 생성</AlertDialogTitle>
                <AlertDialogDescription>
                  모든 학생에게 랜덤 테스트 결과를 생성하고 반을 할당합니다.
                  <br /><br />
                  ⚠️ 이 작업은 기존 테스트 결과가 없는 학생에게만 데이터를 생성합니다.
                  <br />
                  계속하시겠습니까?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-generate">취소</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => generateTestDataMutation.mutate()}
                  disabled={generateTestDataMutation.isPending}
                  data-testid="button-confirm-generate"
                >
                  {generateTestDataMutation.isPending ? "생성 중..." : "생성"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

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
                  <FormField
                    control={form.control}
                    name="className"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>반 (선택)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="1반"
                            {...field}
                            value={field.value ?? ""}
                            data-testid="input-student-class"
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
        
        {/* Sorting and Filtering Toolbar */}
        <div className="px-6 py-4 border-t space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Sort Controls */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">정렬:</span>
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-32" data-testid="select-sort-by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">이름</SelectItem>
                  <SelectItem value="studentNumber">학번</SelectItem>
                  <SelectItem value="className">반</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                data-testid="button-toggle-sort-order"
              >
                <ArrowUpDown className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Filter Controls */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">필터:</span>
            </div>
            
            {uniqueClassNames.length > 0 && (
              <Select value={filterClassName} onValueChange={setFilterClassName}>
                <SelectTrigger className="w-32" data-testid="select-filter-class">
                  <SelectValue placeholder="반" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 반</SelectItem>
                  {uniqueClassNames.map(className => (
                    <SelectItem key={className} value={className}>{className}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {uniqueAnimalTypes1.length > 0 && (
              <Select value={filterAnimalType1} onValueChange={setFilterAnimalType1}>
                <SelectTrigger className="w-40" data-testid="select-filter-animal1">
                  <SelectValue placeholder="동물유형1" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 유형1</SelectItem>
                  {uniqueAnimalTypes1.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {uniqueAnimalTypes2.length > 0 && (
              <Select value={filterAnimalType2} onValueChange={setFilterAnimalType2}>
                <SelectTrigger className="w-40" data-testid="select-filter-animal2">
                  <SelectValue placeholder="동물유형2" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 유형2</SelectItem>
                  {uniqueAnimalTypes2.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {uniqueLearningStyles.length > 0 && (
              <Select value={filterLearningStyle} onValueChange={setFilterLearningStyle}>
                <SelectTrigger className="w-36" data-testid="select-filter-learning">
                  <SelectValue placeholder="학습유형" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 학습유형</SelectItem>
                  {uniqueLearningStyles.map(style => (
                    <SelectItem key={style} value={style}>{style}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {uniqueMbtiTypes.length > 0 && (
              <Select value={filterMbti} onValueChange={setFilterMbti}>
                <SelectTrigger className="w-32" data-testid="select-filter-mbti">
                  <SelectValue placeholder="MBTI" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 MBTI</SelectItem>
                  {uniqueMbtiTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                data-testid="button-clear-filters"
              >
                <X className="h-4 w-4 mr-1" />
                필터 초기화
              </Button>
            )}
          </div>
          
          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2">
              {filterClassName !== 'all' && (
                <Badge variant="secondary" className="gap-1">
                  반: {filterClassName}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterClassName('all')} />
                </Badge>
              )}
              {filterAnimalType1 !== 'all' && (
                <Badge variant="secondary" className="gap-1">
                  동물1: {filterAnimalType1}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterAnimalType1('all')} />
                </Badge>
              )}
              {filterAnimalType2 !== 'all' && (
                <Badge variant="secondary" className="gap-1">
                  동물2: {filterAnimalType2}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterAnimalType2('all')} />
                </Badge>
              )}
              {filterLearningStyle !== 'all' && (
                <Badge variant="secondary" className="gap-1">
                  학습: {filterLearningStyle}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterLearningStyle('all')} />
                </Badge>
              )}
              {filterMbti !== 'all' && (
                <Badge variant="secondary" className="gap-1">
                  MBTI: {filterMbti}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterMbti('all')} />
                </Badge>
              )}
            </div>
          )}
        </div>
        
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
                    <TableHead>반</TableHead>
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
                        {student.className ? (
                          <Badge variant="outline">{student.className}</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.animalType1 ? (
                          <Button
                            variant="ghost"
                            className="h-auto p-0 hover-elevate"
                            onClick={() => setTestResultDialog({ isOpen: true, type: 'animal1', studentId: student.id })}
                            data-testid={`button-animal1-${student.id}`}
                          >
                            <Badge variant="secondary">
                              <Eye className="h-3 w-3 mr-1" />
                              {getAnimalEmoji(student.animalType1)} {student.animalType1}
                            </Badge>
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.animalType2 ? (
                          <Button
                            variant="ghost"
                            className="h-auto p-0 hover-elevate"
                            onClick={() => setTestResultDialog({ isOpen: true, type: 'animal2', studentId: student.id })}
                            data-testid={`button-animal2-${student.id}`}
                          >
                            <Badge variant="secondary">
                              <Eye className="h-3 w-3 mr-1" />
                              {getAnimalEmoji(student.animalType2)} {student.animalType2}
                            </Badge>
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.learningStyle ? (
                          <Button
                            variant="ghost"
                            className="h-auto p-0 hover-elevate"
                            onClick={() => setTestResultDialog({ isOpen: true, type: 'learning', studentId: student.id })}
                            data-testid={`button-learning-${student.id}`}
                          >
                            <Badge variant="secondary">
                              <Eye className="h-3 w-3 mr-1" />
                              {student.learningStyle}
                            </Badge>
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.mbti ? (
                          <Button
                            variant="ghost"
                            className="h-auto p-0 hover-elevate"
                            onClick={() => setTestResultDialog({ isOpen: true, type: 'mbti', studentId: student.id })}
                            data-testid={`button-mbti-${student.id}`}
                          >
                            <Badge variant="secondary">
                              <Eye className="h-3 w-3 mr-1" />
                              {student.mbti}
                            </Badge>
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">미완료</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.group1 ? (
                          <Button
                            variant="ghost"
                            className="h-auto p-0 hover-elevate"
                            onClick={() => setGroupDetailDialog({ isOpen: true, groupType: 'group1', groupNumber: student.group1 })}
                            data-testid={`button-group1-${student.id}`}
                          >
                            <Badge>
                              <UsersIcon className="h-3 w-3 mr-1" />
                              {student.group1}조
                            </Badge>
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {student.group2 ? (
                          <Button
                            variant="ghost"
                            className="h-auto p-0 hover-elevate"
                            onClick={() => setGroupDetailDialog({ isOpen: true, groupType: 'group2', groupNumber: student.group2 })}
                            data-testid={`button-group2-${student.id}`}
                          >
                            <Badge>
                              <UsersIcon className="h-3 w-3 mr-1" />
                              {student.group2}조
                            </Badge>
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            data-testid={`button-view-details-${student.id}`}
                          >
                            <Link href={`/students/${student.id}`}>
                              <FileText className="h-4 w-4" />
                            </Link>
                          </Button>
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
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>학생 정보 수정</DialogTitle>
            <DialogDescription>
              학생의 기본 정보와 성향 유형, 교사 메모를 수정하세요
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(90vh-12rem)] pr-4">
            <Form {...editForm}>
              <form
                onSubmit={editForm.handleSubmit((data) => {
                  if (selectedStudent) {
                    updateMutation.mutate({ id: selectedStudent.id, data });
                  }
                })}
                className="space-y-6"
              >
                {/* 기본 정보 */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted-foreground">기본 정보</h3>
                  <FormField
                    control={editForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>이름</FormLabel>
                        <FormControl>
                          <Input placeholder="홍길동" {...field} data-testid="input-edit-name" />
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
                          <Input placeholder="20240101" {...field} data-testid="input-edit-studentNumber" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="className"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>반 (선택)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="1반" 
                            {...field}
                            value={field.value ?? ""}
                            data-testid="input-edit-className"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 성향 유형 */}
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="text-sm font-semibold text-muted-foreground">성향 유형 (수동 입력/수정)</h3>
                  <FormField
                    control={editForm.control}
                    name="animalType1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>동물 유형 1</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-edit-animalType1">
                              <SelectValue placeholder="유형 선택 (선택 사항)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">선택 안 함</SelectItem>
                            <SelectItem value="lion">사자</SelectItem>
                            <SelectItem value="dolphin">돌고래</SelectItem>
                            <SelectItem value="owl">올빼미</SelectItem>
                            <SelectItem value="elephant">코끼리</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="animalType2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>동물 유형 2</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-edit-animalType2">
                              <SelectValue placeholder="유형 선택 (선택 사항)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">선택 안 함</SelectItem>
                            {animalTypes2.map((type) => (
                              <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="learningStyle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>학습 유형</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-edit-learningStyle">
                              <SelectValue placeholder="유형 선택 (선택 사항)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">선택 안 함</SelectItem>
                            <SelectItem value="visual">시각</SelectItem>
                            <SelectItem value="auditory">청각</SelectItem>
                            <SelectItem value="kinesthetic">운동감각</SelectItem>
                            <SelectItem value="reading">읽기/쓰기</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="mbti"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>MBTI</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-edit-mbti">
                              <SelectValue placeholder="유형 선택 (선택 사항)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">선택 안 함</SelectItem>
                            {mbtiTypes.map((type) => (
                              <SelectItem key={type.id} value={type.id}>{type.id}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 교사 메모 */}
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="text-sm font-semibold text-muted-foreground">교사 메모 및 관찰 내용</h3>
                  <FormField
                    control={editForm.control}
                    name="animalType1Notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>동물 유형 1 메모</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="동물 유형 1에 대한 관찰 내용이나 메모를 입력하세요..."
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            data-testid="textarea-edit-animalType1Notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="animalType2Notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>동물 유형 2 메모</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="동물 유형 2에 대한 관찰 내용이나 메모를 입력하세요..."
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            data-testid="textarea-edit-animalType2Notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="learningStyleNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>학습 유형 메모</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="학습 유형에 대한 관찰 내용이나 메모를 입력하세요..."
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            data-testid="textarea-edit-learningStyleNotes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="mbtiNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>MBTI 메모</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="MBTI에 대한 관찰 내용이나 메모를 입력하세요..."
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            data-testid="textarea-edit-mbtiNotes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <DialogFooter className="pt-4">
                  <Button type="submit" disabled={updateMutation.isPending} data-testid="button-submit-edit">
                    {updateMutation.isPending ? "수정 중..." : "수정 완료"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Test Result Dialog */}
      <Dialog open={testResultDialog.isOpen} onOpenChange={(open) => setTestResultDialog({ isOpen: open, type: null, studentId: null })}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>
              {testResultDialog.type === 'animal1' && '동물 유형 테스트 1 결과'}
              {testResultDialog.type === 'animal2' && '동물 유형 테스트 2 결과'}
              {testResultDialog.type === 'learning' && '학습 유형 테스트 결과'}
              {testResultDialog.type === 'mbti' && 'MBTI 테스트 결과'}
            </DialogTitle>
            <DialogDescription>
              각 질문에 대한 답변과 결과를 확인하세요
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {isTestResultLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                데이터를 불러오는 중...
              </div>
            ) : testResultError ? (
              <div className="text-center py-8 text-destructive">
                {testResultError instanceof Error ? testResultError.message : '오류가 발생했습니다'}
              </div>
            ) : !testResultData ? (
              <div className="text-center py-8 text-muted-foreground">
                테스트 결과가 없습니다
              </div>
            ) : (
              <div className="space-y-4">
                {testResultDialog.type === 'mbti' && isMbtiTestResult(testResultData) && (
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg">
                      <div className="text-lg font-semibold">결과: {testResultData.mbtiType || '알 수 없음'}</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {mbtiTypes.find(t => t.id === testResultData.mbtiType)?.name || ''}
                      </div>
                    </div>
                    {Array.isArray(testResultData.answers) && testResultData.answers.length > 0 ? (
                      <div className="space-y-3">
                        {mbtiQuestions.map((q, idx) => {
                          const answer = (testResultData.answers as any[])?.[idx];
                          if (answer === undefined || answer === null) {
                            return (
                              <Card key={q.id}>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm font-medium">
                                    질문 {q.id}. {q.question}
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="text-sm text-muted-foreground">답변 없음</div>
                                </CardContent>
                              </Card>
                            );
                          }
                          const selectedOption = q.options[answer];
                          return (
                            <Card key={q.id}>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium">
                                  질문 {q.id}. {q.question}
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="text-sm">
                                  선택: {selectedOption?.text || '알 수 없음'} ({selectedOption?.type || '-'})
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">질문별 답변 정보가 없습니다</div>
                    )}
                  </div>
                )}
                {testResultDialog.type === 'learning' && isLearningStyleResult(testResultData) && (
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg">
                      <div className="text-lg font-semibold flex items-center gap-2">
                        <span className="text-2xl">{learningStyles.find(s => s.id.toLowerCase() === testResultData.learningStyle.toLowerCase())?.emoji}</span>
                        <span>{testResultData.learningStyle}</span>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {learningStyles.find(s => s.id.toLowerCase() === testResultData.learningStyle.toLowerCase())?.name}
                      </div>
                    </div>
                    {typeof testResultData.answers === 'object' && testResultData.answers !== null ? (
                      <div className="space-y-3">
                        {learningStyleQuestions.map((q) => {
                          const answerValue = (testResultData.answers as Record<number, string>)?.[q.id - 1];
                          if (!answerValue) {
                            return (
                              <Card key={q.id}>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm font-medium">
                                    질문 {q.id}. {q.question}
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="text-sm text-muted-foreground">답변 없음</div>
                                </CardContent>
                              </Card>
                            );
                          }
                          const selectedOption = q.options.find(opt => opt.value === answerValue);
                          return (
                            <Card key={q.id}>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium">
                                  질문 {q.id}. {q.question}
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="text-sm">
                                  선택: {selectedOption?.label || '알 수 없음'}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">질문별 답변 정보가 없습니다</div>
                    )}
                  </div>
                )}
                {testResultDialog.type === 'animal1' && isAnimalTest1Result(testResultData) && (
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg">
                      <div className="text-lg font-semibold flex items-center gap-2">
                        {getAnimalEmoji(testResultData.animalType)} {testResultData.animalType}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {animalTypes.find(a => a.id === testResultData.animalType)?.description}
                      </div>
                    </div>
                    {typeof testResultData.answers === 'object' && testResultData.answers !== null ? (
                      <div className="space-y-3">
                        {animalTest1Questions.map((q) => {
                          const answerValue = (testResultData.answers as Record<number, string>)?.[q.id - 1];
                          if (!answerValue) {
                            return (
                              <Card key={q.id}>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm font-medium">
                                    질문 {q.id}. {q.question}
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="text-sm text-muted-foreground">답변 없음</div>
                                </CardContent>
                              </Card>
                            );
                          }
                          const selectedOption = q.options.find(opt => opt.value === answerValue);
                          const animalInfo = animalTypes.find(a => a.id === answerValue);
                          return (
                            <Card key={q.id}>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium">
                                  질문 {q.id}. {q.question}
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="flex items-center gap-2">
                                  <div className="text-xl">{animalInfo?.emoji}</div>
                                  <div className="text-sm">
                                    {selectedOption?.label || '알 수 없음'}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">질문별 답변 정보가 없습니다</div>
                    )}
                  </div>
                )}
                {testResultDialog.type === 'animal2' && isAnimalTest2Result(testResultData) && (
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg">
                      <div className="text-lg font-semibold flex items-center gap-2">
                        {animalTypes2.find(a => a.id === testResultData.animalType)?.emoji} {testResultData.animalType}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {animalTypes2.find(a => a.id === testResultData.animalType)?.type}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      9개 라인별 특성 점수가 저장되어 있습니다.
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Group Detail Dialog */}
      <Dialog open={groupDetailDialog.isOpen} onOpenChange={(open) => setGroupDetailDialog({ isOpen: open, groupType: null, groupNumber: null })}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>
              {groupDetailDialog.groupType === 'group1' && `모둠1 - ${groupDetailDialog.groupNumber}조`}
              {groupDetailDialog.groupType === 'group2' && `모둠2 - ${groupDetailDialog.groupNumber}조`}
            </DialogTitle>
            <DialogDescription>
              모둠원 정보와 궁합 분석을 확인하세요
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {(() => {
              const groupMembers = students.filter(s => 
                groupDetailDialog.groupType === 'group1' 
                  ? s.group1 === groupDetailDialog.groupNumber 
                  : s.group2 === groupDetailDialog.groupNumber
              );
              
              if (groupMembers.length === 0) {
                return <div className="text-center py-8 text-muted-foreground">모둠원이 없습니다</div>;
              }

              return (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">모둠원 목록 ({groupMembers.length}명)</h3>
                    <div className="space-y-2">
                      {groupMembers.map(member => (
                        <Card key={member.id} className="hover-elevate">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <Avatar>
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {member.name.substring(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="font-medium">{member.name}</div>
                                <div className="text-sm text-muted-foreground">{member.studentNumber}</div>
                              </div>
                              <div className="flex gap-2">
                                {groupDetailDialog.groupType === 'group2' && member.animalType2 && (
                                  <Badge variant="secondary">
                                    {animalTypes2.find(a => a.id === member.animalType2)?.emoji} {member.animalType2}
                                  </Badge>
                                )}
                                {groupDetailDialog.groupType === 'group1' && member.animalType1 && (
                                  <Badge variant="secondary">
                                    {getAnimalEmoji(member.animalType1)} {member.animalType1}
                                  </Badge>
                                )}
                                {member.mbti && (
                                  <Badge variant="outline">{member.mbti}</Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {groupDetailDialog.groupType === 'group2' && (
                    <div>
                      <h3 className="font-semibold mb-3">동물 유형별 모둠 활동 가이드</h3>
                      <div className="space-y-2">
                        {groupMembers.map((member) => {
                          if (!member.animalType2) return null;
                          
                          const animalInfo = animalTypes2.find(a => a.id === member.animalType2);
                          if (!animalInfo) return null;

                          return (
                            <Card key={member.id}>
                              <CardContent className="p-4">
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2 font-medium">
                                    <span className="text-2xl">{animalInfo.emoji}</span>
                                    <span>{member.name} ({animalInfo.type})</span>
                                  </div>
                                  
                                  {animalInfo.teamGuidelines && animalInfo.teamGuidelines.length > 0 && (
                                    <div>
                                      <div className="text-sm font-medium text-muted-foreground mb-1">모둠 활동 팁</div>
                                      <ul className="text-sm space-y-1">
                                        {animalInfo.teamGuidelines.map((tip, idx) => (
                                          <li key={idx} className="flex gap-2">
                                            <span>•</span>
                                            <span>{tip}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  
                                  {animalInfo.personalTips && animalInfo.personalTips.length > 0 && (
                                    <div>
                                      <div className="text-sm font-medium text-muted-foreground mb-1">개인 성장 팁</div>
                                      <ul className="text-sm space-y-1">
                                        {animalInfo.personalTips.map((tip, idx) => (
                                          <li key={idx} className="flex gap-2">
                                            <span>•</span>
                                            <span>{tip}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold mb-3">MBTI 궁합 분석 및 행동 가이드</h3>
                    <div className="space-y-2">
                      {groupMembers.map((member, idx) => {
                        if (!member.mbti) return null;
                        
                        const memberInfo = mbtiTypes.find(t => t.id === member.mbti);
                        const compatibleMembers = groupMembers.filter((other, otherIdx) => 
                          otherIdx !== idx && other.mbti && memberInfo?.goodWith && (memberInfo.goodWith as readonly string[]).includes(other.mbti)
                        );
                        const incompatibleMembers = groupMembers.filter((other, otherIdx) => 
                          otherIdx !== idx && other.mbti && memberInfo?.avoidWith && (memberInfo.avoidWith as readonly string[]).includes(other.mbti)
                        );

                        return (
                          <Card key={member.id}>
                            <CardContent className="p-4">
                              <div className="space-y-3">
                                <div>
                                  <div className="font-medium mb-2">{member.name} ({member.mbti})</div>
                                  {compatibleMembers.length > 0 && (
                                    <div className="flex items-start gap-2 text-sm mb-2">
                                      <Heart className="h-4 w-4 text-green-600 mt-0.5" />
                                      <div>
                                        <span className="text-green-600">잘 맞음:</span> {compatibleMembers.map(m => m.name).join(', ')}
                                      </div>
                                    </div>
                                  )}
                                  {incompatibleMembers.length > 0 && (
                                    <div className="flex items-start gap-2 text-sm">
                                      <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                                      <div>
                                        <span className="text-amber-600">주의 필요:</span> {incompatibleMembers.map(m => m.name).join(', ')}
                                      </div>
                                    </div>
                                  )}
                                  {compatibleMembers.length === 0 && incompatibleMembers.length === 0 && (
                                    <div className="text-sm text-muted-foreground">특별한 궁합 정보가 없습니다</div>
                                  )}
                                </div>

                                {memberInfo && (
                                  <div className="pt-2 border-t space-y-2">
                                    {memberInfo.teamGuidelines && memberInfo.teamGuidelines.length > 0 && (
                                      <div>
                                        <div className="text-sm font-medium text-muted-foreground mb-1">모둠 활동 가이드</div>
                                        <ul className="text-sm space-y-1">
                                          {memberInfo.teamGuidelines.map((tip, idx) => (
                                            <li key={idx} className="flex gap-2">
                                              <span>•</span>
                                              <span>{tip}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                    
                                    {memberInfo.personalTips && memberInfo.personalTips.length > 0 && (
                                      <div>
                                        <div className="text-sm font-medium text-muted-foreground mb-1">개인 성장 팁</div>
                                        <ul className="text-sm space-y-1">
                                          {memberInfo.personalTips.map((tip, idx) => (
                                            <li key={idx} className="flex gap-2">
                                              <span>•</span>
                                              <span>{tip}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
