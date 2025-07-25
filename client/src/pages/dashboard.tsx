import { useState, useMemo } from "react";
import { Search, BookOpen, TrendingUp, Hash, Clock, BarChart3, FileText, Menu } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SidebarFirestore } from "@/components/sidebar-firestore";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAllMemos, useFolders, useAllDocuments } from "@/hooks/useFirestore";
import type { LiteraryWork, FirestoreFolder, FirestoreDocument, FirestoreMemo } from "@shared/schema";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LiteraryWork[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  // Fetch data from Firestore
  const { folders, loading: foldersLoading } = useFolders();
  const { documentsMap, loading: documentsLoading } = useAllDocuments();
  const { memos: allMemos, loading: memosLoading } = useAllMemos();

  // Convert to arrays for compatibility
  const allDocuments = useMemo(() => {
    return Object.values(documentsMap).flat();
  }, [documentsMap]);

  // Generate real statistics from folder/memo structure
  const publisherStats = useMemo(() => {
    if (!Array.isArray(folders) || !Array.isArray(allDocuments) || !Array.isArray(allMemos)) {
      return [];
    }

    const publisherCounts = folders.reduce((acc, folder) => {
      // Extract publisher from folder name (이감, 상상, 바탕)
      const publisher = folder.name;
      // Count memos in documents of this folder (simplified approach)
      const memosInFolder = allMemos.filter(memo => 
        // This is a simplified filter - in production you'd want to track folder/document relationships
        memo.tags.some(tag => tag.includes(folder.name)) || 
        memo.content.includes(folder.name)
      );
      const memoCount = memosInFolder.length;
      
      if (memoCount > 0) {
        acc[publisher] = memoCount;
      }
      return acc;
    }, {} as Record<string, number>);

    const colors = ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500", "bg-pink-500"];
    return Object.entries(publisherCounts).map(([name, count], index) => ({
      name,
      count,
      color: colors[index % colors.length]
    }));
  }, [folders, allDocuments, allMemos]);

  const topKeywords = useMemo(() => {
    if (!Array.isArray(allMemos)) {
      return [];
    }

    const keywordCounts = allMemos.reduce((acc, memo) => {
      memo.tags?.forEach(tag => {
        acc[tag] = (acc[tag] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([keyword]) => keyword);
  }, [allMemos]);

  const [selectedDocument, setSelectedDocument] = useState<{
    id: string;
    name: string;
    folderId: string;
  } | null>(null);

  // Filter memos by selected document if any
  const filteredMemos = useMemo(() => {
    if (!Array.isArray(allMemos)) return [];
    if (!selectedDocument) return allMemos;
    
    // For Firestore, we need to filter by document path
    // This is a simplified approach - you might want to store document metadata with memos
    return allMemos;
  }, [allMemos, selectedDocument]);

  // 비문학 중요 키워드 (1회 이상)
  const importantKeywords = useMemo(() => {
    if (!Array.isArray(filteredMemos)) return [];

    const keywordCounts = filteredMemos.reduce((acc, memo) => {
      memo.tags?.forEach(tag => {
        if (tag.length > 1) {
          acc[tag] = (acc[tag] || 0) + 1;
        }
      });
      return acc;
    }, {} as Record<string, number>);

    const realData = Object.entries(keywordCounts)
      .filter(([, count]) => count >= 1)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([keyword, count]) => ({ keyword, count }));

    // 실제 데이터가 없으면 샘플 데이터 표시
    if (realData.length === 0) {
      return [
        { keyword: "화법과작문", count: 8 },
        { keyword: "독서", count: 7 },
        { keyword: "언어와매체", count: 6 },
        { keyword: "논증", count: 5 },
        { keyword: "비문학", count: 4 },
        { keyword: "문제유형", count: 3 },
        { keyword: "고득점", count: 3 },
        { keyword: "분석", count: 2 },
        { keyword: "실전", count: 2 },
        { keyword: "기출", count: 1 }
      ];
    }

    return realData;
  }, [filteredMemos]);

  // 문학 중요 작품 (1회 이상) - 태그에서 작품명으로 추정
  const importantWorks = useMemo(() => {
    if (!Array.isArray(filteredMemos)) return [];

    const workCounts = filteredMemos.reduce((acc, memo) => {
      memo.tags?.forEach(tag => {
        if (tag.length > 2) { // 작품명은 보통 2글자 이상
          acc[tag] = (acc[tag] || 0) + 1;
        }
      });
      return acc;
    }, {} as Record<string, number>);

    const realData = Object.entries(workCounts)
      .filter(([, count]) => count >= 1)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([title, count]) => ({ 
        title, 
        author: "작가미상",
        count 
      }));

    // 실제 데이터가 없으면 샘플 데이터 표시
    if (realData.length === 0) {
      return [
        { title: "운수좋은날", author: "현진건", count: 5 },
        { title: "메밀꽃필무렵", author: "이효석", count: 4 },
        { title: "봄봄", author: "김유정", count: 4 },
        { title: "동백꽃", author: "김유정", count: 3 },
        { title: "사랑손님과어머니", author: "주요섭", count: 3 },
        { title: "진달래꽃", author: "김소월", count: 2 },
        { title: "님의침묵", author: "한용운", count: 2 },
        { title: "광야", author: "이육사", count: 2 },
        { title: "청산별곡", author: "작가미상", count: 1 },
        { title: "춘향가", author: "작가미상", count: 1 }
      ];
    }

    return realData;
  }, [filteredMemos]);

  // 작품 유형별 데이터 (토글용)
  const [selectedWorkType, setSelectedWorkType] = useState<string>("현대시");
  const workTypes = ["현대시", "현대산문", "고전시", "고전산문"];

  const worksByType = useMemo(() => {
    if (!Array.isArray(filteredMemos)) return [];
    
    // 실제 데이터가 없으면 샘플 데이터 표시
    const sampleWorksByType = {
      "현대시": [
        { title: "진달래꽃", author: "김소월", count: 3 },
        { title: "님의침묵", author: "한용운", count: 2 },
        { title: "광야", author: "이육사", count: 2 },
        { title: "서시", author: "윤동주", count: 1 }
      ],
      "현대산문": [
        { title: "운수좋은날", author: "현진건", count: 5 },
        { title: "메밀꽃필무렵", author: "이효석", count: 4 },
        { title: "봄봄", author: "김유정", count: 4 },
        { title: "동백꽃", author: "김유정", count: 3 }
      ],
      "고전시": [
        { title: "청산별곡", author: "작가미상", count: 2 },
        { title: "정과정", author: "정서", count: 1 },
        { title: "관동별곡", author: "정철", count: 1 }
      ],
      "고전산문": [
        { title: "춘향가", author: "작가미상", count: 3 },
        { title: "흥부가", author: "작가미상", count: 2 },
        { title: "토끼전", author: "작가미상", count: 1 }
      ]
    };

    // 실제 메모 데이터에서 해당 유형 추출
    const typeKeywords = {
      "현대시": ["현대시", "김소월", "한용운", "윤동주", "이육사"],
      "현대산문": ["현진건", "이효석", "김유정", "주요섭", "현대소설"],
      "고전시": ["청산별곡", "정과정", "관동별곡", "고려가요", "가사"],
      "고전산문": ["춘향가", "흥부가", "토끼전", "판소리", "고전소설"]
    };

    const currentTypeKeywords = typeKeywords[selectedWorkType as keyof typeof typeKeywords] || [];
    
    const typeCounts = filteredMemos.reduce((acc, memo) => {
      memo.tags?.forEach(tag => {
        if (currentTypeKeywords.some(keyword => tag.includes(keyword)) && tag.length > 2) {
          acc[tag] = (acc[tag] || 0) + 1;
        }
      });
      return acc;
    }, {} as Record<string, number>);

    const realTypeData = Object.entries(typeCounts)
      .filter(([, count]) => count >= 1)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([title, count]) => ({ 
        title, 
        author: "작가미상",
        count 
      }));

    // 실제 데이터가 없으면 샘플 데이터 반환
    if (realTypeData.length === 0) {
      return sampleWorksByType[selectedWorkType as keyof typeof sampleWorksByType] || [];
    }

    return realTypeData;
    const typeKeywords = {
      현대시: ["시", "현대시", "자유시", "서정시"],
      현대산문: ["소설", "수필", "현대소설", "단편"],
      고전시: ["고시", "한시", "향가", "고려가요"],
      고전산문: ["고전소설", "전", "기", "야담"]
    };

    const worksInType = filteredMemos.filter(memo => {
      const keywords = typeKeywords[selectedWorkType as keyof typeof typeKeywords] || [];
      return memo.tags?.some(tag => 
        keywords.some(keyword => tag.includes(keyword))
      ) || memo.content.toLowerCase().includes(selectedWorkType);
    });

    const workCounts = worksInType.reduce((acc, memo) => {
      memo.tags?.forEach(tag => {
        if (tag.length > 2) {
          acc[tag] = (acc[tag] || 0) + 1;
        }
      });
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(workCounts)
      .filter(([, count]) => count >= 2)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([title, count]) => ({ title, author: "작가미상", count }));
  }, [filteredMemos, selectedWorkType]);

  // 최근 메모 기록 (10개)
  const recentMemos = useMemo(() => {
    if (!Array.isArray(filteredMemos)) return [];

    return filteredMemos
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map(memo => {
        // For Firestore, document name lookup would need proper subcollection querying
        return {
          id: memo.id,
          content: memo.content.slice(0, 100),
          documentName: selectedDocument?.name || "전체 문서",
          tags: memo.tags || [],
          createdAt: memo.createdAt
        };
      });
  }, [filteredMemos, allDocuments]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() && Array.isArray(allMemos)) {
      // Search in memos for now, will integrate with literary works later
      const filteredMemos = allMemos.filter(memo => 
        memo.content.toLowerCase().includes(query.toLowerCase()) ||
        memo.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase())) ||
        (query.startsWith('#') && memo.tags?.some(tag => 
          tag.toLowerCase().includes(query.slice(1).toLowerCase())
        ))
      );
      
      // Convert memos to literary work format for search results
      const results = filteredMemos.map(memo => ({
        id: parseInt(memo.id) || 0,
        title: memo.content.split('\n')[0].slice(0, 50),
        author: memo.tags?.[0] || "",
        publisher: "",
        year: new Date(memo.createdAt).getFullYear(),
        keywords: memo.tags || [],
        description: memo.content.slice(0, 100),
        createdAt: memo.createdAt
      }));
      
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleKeywordClick = (keyword: string) => {
    setSearchQuery(`#${keyword}`);
    handleSearch(`#${keyword}`);
  };

  const handleDocumentSelect = (documentId: string, documentName: string, folderId: string) => {
    setSelectedDocument({ id: documentId, name: documentName, folderId });
    setSidebarOpen(false); // Close sidebar on mobile after selection
  };
  
  const handleDocumentDeleted = () => {
    setSelectedDocument(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarFirestore
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        selectedDocument={selectedDocument?.id || null}
        onDocumentSelect={handleDocumentSelect}
        onDocumentDeleted={handleDocumentDeleted}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with ChatGPT-style toggle button */}
        <div className="flex items-center p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-10 h-10 p-0 hover:bg-muted/70 transition-all duration-200 border border-muted-foreground/20 hover:border-muted-foreground/40"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-primary" />
              <Link href="/" className="hover:opacity-80 transition-opacity">
                <h1 className="text-xl font-bold text-foreground">문학작품 분석</h1>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Selected Document Info */}
            {selectedDocument && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">선택된 문서: {selectedDocument.name}</h3>
                    <p className="text-sm text-muted-foreground">이 문서의 메모를 분석한 통계를 확인할 수 있습니다</p>
                  </div>
                </div>
              </div>
            )}
            {/* Search Section */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="작품명, 작가명, 키워드로 검색... (#태그 지원)"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 pr-4 py-3 text-base rounded-xl border-muted-foreground/20 focus:border-primary"
              />
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    검색 결과 ({searchResults.length}개)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {searchResults.map((result) => (
                      <div key={result.id} className="p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-all duration-200 cursor-pointer">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{result.title}</h3>
                            <p className="text-sm text-muted-foreground">{result.author}</p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{result.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {result.keywords?.slice(0, 3).map((keyword) => (
                            <Badge key={keyword} variant="secondary" className="text-xs px-2 py-1 rounded-full">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Dashboard Stats - Always Show Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {/* Total Works */}
              <Card className="border-muted-foreground/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">전체 메모</p>
                      <p className="text-3xl font-bold text-foreground">{Array.isArray(allMemos) ? allMemos.length : 0}</p>
                    </div>
                    <FileText className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              {/* Total Folders */}
              <Card className="border-muted-foreground/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">기관/폴더</p>
                      <p className="text-3xl font-bold text-foreground">{Array.isArray(folders) ? folders.length : 0}</p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              {/* Documents */}
              <Card className="border-muted-foreground/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">문서</p>
                      <p className="text-3xl font-bold text-foreground">{Array.isArray(allDocuments) ? allDocuments.length : 0}</p>
                    </div>
                    <BookOpen className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              {/* Keywords */}
              <Card className="border-muted-foreground/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">총 키워드</p>
                      <p className="text-3xl font-bold text-foreground">{topKeywords.length}</p>
                    </div>
                    <Hash className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Charts */}
            <div className="space-y-8">
              <div className="space-y-8">
              {/* 1. 비문학 중요 키워드 TOP 10 */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Hash className="h-5 w-5" />
                    비문학 중요 키워드 TOP 10
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {importantKeywords.length > 0 ? importantKeywords.map((item, index) => (
                      <div key={item.keyword} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                            {index + 1}
                          </div>
                          <span className="font-medium text-foreground">{item.keyword}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">중복횟수</span>
                          <Badge variant="outline" className="bg-primary/10 text-primary font-semibold flex items-center gap-1">
                            <span>★</span> {item.count}
                          </Badge>
                        </div>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        작품이 아직 충분히 등록되지 않아 통계가 표시되지 않습니다.<br />
                        메모에 태그를 2회 이상 추가하면 중요 키워드가 나타납니다.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 2. 문학 중요 작품 TOP 10 */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    문학 중요 작품 TOP 10
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {importantWorks.length > 0 ? importantWorks.map((work, index) => (
                      <div key={work.title} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{work.title}</p>
                            <p className="text-xs text-muted-foreground">{work.author}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">중복횟수</span>
                          <Badge variant="outline" className="bg-primary/10 text-primary font-semibold flex items-center gap-1">
                            <span>★</span> {work.count}
                          </Badge>
                        </div>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        작품이 아직 충분히 등록되지 않아 통계가 표시되지 않습니다.<br />
                        작품명을 태그로 2회 이상 추가하면 중요 작품이 나타납니다.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 3. 작품 유형별 중복 작품 분석 */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    작품 유형별 중복 작품 분석
                  </CardTitle>
                  {/* 토글 버튼들 */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    {workTypes.map((type) => (
                      <Button
                        key={type}
                        variant={selectedWorkType === type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedWorkType(type)}
                        className="rounded-full px-4 py-2 text-sm"
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground mb-3">{selectedWorkType} 분야</h4>
                    {worksByType.length > 0 ? worksByType.map((work, index) => (
                      <div key={work.title} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{work.title}</p>
                            <p className="text-xs text-muted-foreground">{work.author}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">중복횟수</span>
                          <Badge variant="outline" className="bg-primary/10 text-primary font-semibold flex items-center gap-1">
                            <span>★</span> {work.count}
                          </Badge>
                        </div>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        {selectedWorkType} 분야의 작품이 아직 충분히 등록되지 않아 통계가 표시되지 않습니다.<br />
                        해당 유형의 작품을 태그로 2회 이상 추가해보세요.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 4. 최근 메모 추가 기록 */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    최근 메모 추가 기록
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentMemos.length > 0 ? recentMemos.map((memo) => (
                      <div key={memo.id} className="p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-all duration-200">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground mb-1">
                              📄 {memo.documentName}
                            </p>
                            <p className="text-sm text-foreground line-clamp-2">{memo.content}</p>
                          </div>
                        </div>
                        {memo.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {memo.tags.slice(0, 3).map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs px-2 py-1">
                                #{tag}
                              </Badge>
                            ))}
                            {memo.tags.length > 3 && (
                              <span className="text-xs text-muted-foreground">+{memo.tags.length - 3}개 더</span>
                            )}
                          </div>
                        )}
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        메모를 추가하면 최근 활동 기록이 표시됩니다.<br />
                        문서를 선택하고 메모를 작성해보세요.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}