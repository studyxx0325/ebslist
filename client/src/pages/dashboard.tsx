import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, BookOpen, TrendingUp, Hash, Clock, BarChart3, FileText, Menu } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import type { LiteraryWork, Folder, Document, Memo } from "@shared/schema";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LiteraryWork[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  // Fetch data from actual folder/memo structure
  const { data: folders = [] } = useQuery<Folder[]>({
    queryKey: ["/api/folders"],
  });

  const { data: allDocuments = [] } = useQuery<Document[]>({
    queryKey: ["/api/documents"]
  });

  const { data: allMemos = [] } = useQuery<Memo[]>({
    queryKey: ["/api/memos"]
  });

  // Generate real statistics from folder/memo structure
  const publisherStats = useMemo(() => {
    if (!Array.isArray(folders) || !Array.isArray(allDocuments) || !Array.isArray(allMemos)) {
      return [];
    }

    const publisherCounts = folders.reduce((acc, folder) => {
      // Extract publisher from folder name (이감, 상상, 바탕)
      const publisher = folder.name;
      const documentsInFolder = allDocuments.filter(doc => doc.folderId === folder.id);
      const memoCount = documentsInFolder.reduce((count, doc) => {
        return count + allMemos.filter(memo => memo.documentId === doc.id).length;
      }, 0);
      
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

  const topWorks = useMemo(() => {
    if (!Array.isArray(allMemos)) {
      return [];
    }

    // Extract work titles from memo content/tags
    const workCounts = allMemos.reduce((acc, memo) => {
      // Look for work titles in content and tags
      memo.tags?.forEach(tag => {
        if (tag.length > 1) { // Filter out single character tags
          acc[tag] = (acc[tag] || 0) + 1;
        }
      });
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(workCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([title, count]) => ({
        title,
        author: "", // Will be populated when user adds more structured data
        count
      }));
  }, [allMemos]);

  const recentWorks = useMemo(() => {
    if (!Array.isArray(allMemos)) {
      return [];
    }

    return allMemos
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map(memo => ({
        id: memo.id,
        title: memo.content.split('\n')[0].slice(0, 50) + '...',
        author: memo.tags?.[0] || "",
        content: memo.content.slice(0, 100) + '...',
        createdAt: memo.createdAt
      }));
  }, [allMemos]);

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
        id: memo.id,
        title: memo.content.split('\n')[0].slice(0, 50),
        author: memo.tags?.[0] || "",
        publisher: "",
        year: new Date(memo.createdAt).getFullYear(),
        keywords: memo.tags || [],
        description: memo.content.slice(0, 100)
      }));
      
      setSearchResults(results as LiteraryWork[]);
    } else {
      setSearchResults([]);
    }
  };

  const handleKeywordClick = (keyword: string) => {
    setSearchQuery(`#${keyword}`);
    handleSearch(`#${keyword}`);
  };

  const handleDocumentSelect = () => {};
  const handleDocumentDeleted = () => {};

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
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

            {/* Welcome Message or Dashboard Stats */}
            {(Array.isArray(allMemos) && allMemos.length === 0) ? (
              <div className="text-center py-16">
                <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                  <BookOpen className="w-16 h-16 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-4">문학작품 분석을 시작해보세요!</h2>
                <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
                  사이드바에서 폴더를 만들고 문서를 추가한 후 메모를 작성하면<br />
                  여기에 실시간 통계가 표시됩니다.
                </p>
                <div className="mt-8 text-sm text-muted-foreground">
                  <p>💡 추천: 이감, 상상, 바탕 폴더를 만들어 기관별로 분류해보세요</p>
                </div>
              </div>
            ) : (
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
            )}

            {/* Analytics Charts */}
            {Array.isArray(allMemos) && allMemos.length > 0 && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Top Works */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    가장 자주 등장한 키워드 TOP 5
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {topWorks.length > 0 ? topWorks.map((work, index) => (
                      <div key={work.title} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{work.title}</p>
                            {work.author && <p className="text-xs text-muted-foreground">{work.author}</p>}
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-primary/10 text-primary font-semibold">
                          {work.count}회
                        </Badge>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        메모에 태그를 추가하면 통계가 표시됩니다
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Publisher Stats */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    기관별 메모 수
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {publisherStats.length > 0 ? publisherStats.map((stat) => (
                      <div key={stat.name} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full ${stat.color}`}></div>
                          <span className="font-medium text-foreground">{stat.name}</span>
                        </div>
                        <Badge variant="outline" className="bg-primary/10 text-primary font-semibold">
                          {stat.count}개
                        </Badge>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        폴더를 만들고 메모를 추가하면 통계가 표시됩니다
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Keywords and Recent Works */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Top Keywords */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Hash className="h-5 w-5" />
                    가장 많이 쓰인 키워드 TOP 10
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {topKeywords.length > 0 ? topKeywords.map((keyword) => (
                      <Badge 
                        key={keyword} 
                        variant="secondary" 
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors px-3 py-2 text-sm rounded-full"
                        onClick={() => handleKeywordClick(keyword)}
                      >
                        #{keyword}
                      </Badge>
                    )) : (
                      <p className="text-muted-foreground text-center py-8 w-full">
                        메모에 태그를 추가하면 키워드 통계가 표시됩니다
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Works */}
              <Card className="border-muted-foreground/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    최근 추가된 메모 10개
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentWorks.length > 0 ? recentWorks.map((work) => (
                      <div key={work.id} className="p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-all duration-200 cursor-pointer">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-medium text-foreground mb-1 line-clamp-1">{work.title}</h3>
                            {work.author && <p className="text-sm text-muted-foreground">{work.author}</p>}
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                            {new Date(work.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{work.content}</p>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-8">
                        메모를 추가하면 최근 활동이 표시됩니다
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}