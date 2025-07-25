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
import type { LiteraryWork } from "@shared/schema";

// 더미 데이터 (향후 Firebase DB로 교체)
const dummyWorks = [
  { id: 1, title: "운수 좋은 날", author: "현진건", publisher: "이감", year: 2024, keywords: ["슬픔", "절망", "현실", "서민"], description: "일제강점기 서민의 삶을 그린 단편소설" },
  { id: 2, title: "메밀꽃 필 무렵", author: "이효석", publisher: "상상", year: 2024, keywords: ["서정", "자연", "향수", "동화"], description: "달밤의 아름다운 풍경을 배경으로 한 서정소설" },
  { id: 3, title: "춘향전", author: "작자미상", publisher: "바탕", year: 2023, keywords: ["사랑", "의리", "항거", "민중"], description: "조선시대 고전 판소리계 소설" },
  { id: 4, title: "상록수", author: "심훈", publisher: "이감", year: 2024, keywords: ["계몽", "교육", "희생", "농촌"], description: "농촌 계몽 운동을 그린 장편소설" },
  { id: 5, title: "무정", author: "이광수", publisher: "상상", year: 2023, keywords: ["근대", "연애", "계몽", "신문물"], description: "한국 최초의 근대 장편소설" },
  { id: 6, title: "감자", author: "김동인", publisher: "바탕", year: 2024, keywords: ["여성", "비극", "굶주림", "절망"], description: "일제강점기 여성의 비극적 삶을 그린 작품" },
  { id: 7, title: "소나기", author: "황순원", publisher: "이감", year: 2023, keywords: ["순수", "첫사랑", "죽음", "서정"], description: "소년소�녀의 순수한 사랑을 그린 서정소설" },
  { id: 8, title: "태백산맥", author: "조정래", publisher: "상상", year: 2024, keywords: ["분단", "이데올로기", "역사", "민중"], description: "해방 후 분단 현실을 그린 대하소설" },
];

const publisherStats = [
  { name: "이감", count: 3, color: "bg-blue-500" },
  { name: "상상", count: 3, color: "bg-green-500" },
  { name: "바탕", count: 2, color: "bg-purple-500" },
];

const topKeywords = ["서정", "현실", "사랑", "절망", "민중", "계몽", "자연", "교육", "비극", "순수"];

const topWorks = [
  { title: "운수 좋은 날", author: "현진건", count: 15 },
  { title: "메밀꽃 필 무렵", author: "이효석", count: 12 },
  { title: "춘향전", author: "작자미상", count: 10 },
  { title: "상록수", author: "심훈", count: 8 },
  { title: "무정", author: "이광수", count: 7 },
];

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LiteraryWork[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  // Fetch all literary works
  const { data: allWorks = [] } = useQuery<LiteraryWork[]>({
    queryKey: ["/api/literary-works"],
  });

  // Generate dynamic statistics from data
  const publisherStats = useMemo(() => {
    const counts = allWorks.reduce((acc, work) => {
      acc[work.publisher] = (acc[work.publisher] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const colors = ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500", "bg-pink-500"];
    return Object.entries(counts).map(([name, count], index) => ({
      name,
      count,
      color: colors[index % colors.length]
    }));
  }, [allWorks]);

  const topKeywords = useMemo(() => {
    const keywordCounts = allWorks.reduce((acc, work) => {
      work.keywords?.forEach(keyword => {
        acc[keyword] = (acc[keyword] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([keyword]) => keyword);
  }, [allWorks]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = allWorks.filter(work => 
        work.title.toLowerCase().includes(query.toLowerCase()) ||
        work.author.toLowerCase().includes(query.toLowerCase()) ||
        work.keywords?.some(keyword => keyword.toLowerCase().includes(query.toLowerCase())) ||
        (query.startsWith('#') && work.keywords?.some(keyword => 
          keyword.toLowerCase().includes(query.slice(1).toLowerCase())
        ))
      );
      setSearchResults(results);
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
        isOpen={sidebarOpen || !isMobile}
        onClose={() => setSidebarOpen(false)}
        selectedDocument={null}
        onDocumentSelect={handleDocumentSelect}
        onDocumentDeleted={handleDocumentDeleted}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        {isMobile && (
          <header className="bg-card border-b border-border px-6 py-4 lg:hidden flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              className="modern-button"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </Button>
            <Link href="/memos">
              <Button variant="outline" size="sm" className="modern-button">
                <FileText size={16} className="mr-2" />
                메모장으로
              </Button>
            </Link>
          </header>
        )}

        <div className="flex-1 overflow-y-auto">
          {/* 검색창 */}
          <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
            <div className="max-w-7xl mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-foreground">문학작품 분석 대시보드</h1>
                <div className="flex items-center gap-4">
                  {!isMobile && (
                    <Link href="/memos">
                      <Button variant="outline" className="modern-button">
                        <FileText size={16} className="mr-2" />
                        메모장으로
                      </Button>
                    </Link>
                  )}
                  <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
                    <Input
                      placeholder="작품명, 작가, 키워드 검색... (#태그 가능)"
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="pl-10 rounded-xl border-2 focus:border-primary/50 w-80"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 검색 결과 */}
        {searchResults.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Search className="mr-3" size={24} />
              검색 결과 ({searchResults.length}개)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((work) => (
                <Card key={work.id} className="modern-card hover:shadow-lg transition-all duration-300 cursor-pointer">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">{work.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{work.author} · {work.publisher} · {work.year}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">{work.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {work.keywords.map((keyword) => (
                        <Badge key={keyword} variant="secondary" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* 대시보드 그리드 */}
        {searchResults.length === 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {/* TOP 5 작품 */}
            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <TrendingUp className="mr-3 text-primary" size={24} />
                  가장 자주 등장한 작품 TOP 5
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {topWorks.map((work, index) => (
                  <div key={work.title} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold mr-3">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{work.title}</p>
                        <p className="text-sm text-muted-foreground">{work.author}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="font-bold">
                      {work.count}회
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 기관별 통계 */}
            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <BarChart3 className="mr-3 text-primary" size={24} />
                  기관별 등장 작품 수
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {publisherStats.map((stat) => (
                  <div key={stat.name} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{stat.name}</span>
                      <span className="text-sm text-muted-foreground">{stat.count}개 작품</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                      <div 
                        className={`${stat.color} h-full rounded-full transition-all duration-500`}
                        style={{ width: `${(stat.count / Math.max(...publisherStats.map(s => s.count))) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 인기 키워드 */}
            <Card className="modern-card">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Hash className="mr-3 text-primary" size={24} />
                  가장 많이 쓰인 키워드 TOP 10
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {topKeywords.map((keyword, index) => (
                    <Button
                      key={keyword}
                      variant="outline"
                      size="sm"
                      className="justify-start h-auto p-3 hover:bg-primary/10 hover:border-primary/50 transition-all duration-200"
                      onClick={() => handleKeywordClick(keyword)}
                    >
                      <span className="w-6 h-6 bg-primary/20 text-primary rounded-full flex items-center justify-center text-xs font-bold mr-2">
                        {index + 1}
                      </span>
                      <span className="text-sm">{keyword}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 최근 추가된 작품 */}
            <Card className="modern-card lg:col-span-2 xl:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Clock className="mr-3 text-primary" size={24} />
                  최근 추가된 작품 10개
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {allWorks.slice(0, 10).map((work) => (
                    <div key={work.id} className="p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-all duration-200 cursor-pointer">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{work.title}</h3>
                          <p className="text-xs text-muted-foreground">{work.author}</p>
                        </div>
                        <Badge variant="outline" className="text-xs ml-2">
                          {work.publisher}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {work.keywords.slice(0, 3).map((keyword) => (
                          <Badge key={keyword} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                        {work.keywords.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{work.keywords.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}