import { useState, useMemo } from "react";
import { Search, BookOpen, TrendingUp, Hash, Play, BarChart3, FileText, Menu, Plus } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SidebarFirestore } from "@/components/sidebar-firestore";
import { VideoCard } from "@/components/video-card";
import { VideoForm } from "@/components/video-form";
import { VideosModal } from "@/components/videos-modal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAllMemos, useFolders, useAllDocuments, useVideos } from "@/hooks/useFirestore";
import type { LiteraryWork, FirestoreFolder, FirestoreDocument, FirestoreMemo } from "@shared/schema";
import type { FirestoreMemoWithPath } from "@/lib/firestore";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FirestoreMemoWithPath[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [videoFormOpen, setVideoFormOpen] = useState(false);
  const [videosModalOpen, setVideosModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{ id: string; name: string; folderId: string } | null>(null);
  const isMobile = useIsMobile();

  // Helper function to clean HTML tags from text
  const cleanText = (text: string): string => {
    if (!text) return '';
    
    // Create a temporary DOM element to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = text;
    
    // Get clean text content
    const cleanedText = tempDiv.textContent || tempDiv.innerText || '';
    
    // Clean up whitespace
    return cleanedText.replace(/\s+/g, ' ').trim();
  };

  // Fetch data from Firestore
  const { folders, loading: foldersLoading } = useFolders();
  const { documentsMap, loading: documentsLoading } = useAllDocuments();
  const { memos: allMemos, loading: memosLoading } = useAllMemos();
  const { videos, loading: videosLoading } = useVideos();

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
      // Count memos in this folder by checking documents in documentsMap
      const documentsInFolder = documentsMap[folder.id] || [];
      const memoCount = documentsInFolder.length; // Simplified: use document count as memo indicator
      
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

    return Object.entries(keywordCounts)
      .filter(([, count]) => count >= 1) // 1회 이상으로 완화
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([keyword, count]) => ({ keyword, count }));
  }, [filteredMemos]);

  // 문학 중요 작품 (1회 이상) - 문학 유형만 필터링
  const importantWorks = useMemo(() => {
    if (!Array.isArray(filteredMemos)) return [];

    // 문학 유형만 필터링 ("현대시", "현대산문", "고전시", "고전산문")
    const literaryTypes = ["현대시", "현대산문", "고전시", "고전산문"];
    const literaryMemos = filteredMemos.filter(memo => 
      memo.type && literaryTypes.includes(memo.type)
    );

    // 작품별 집계 (제목 기준, 실제 작가 정보 사용)
    const workMap = new Map<string, { title: string; author: string; count: number }>();
    
    literaryMemos.forEach(memo => {
      const title = memo.title || "제목 없음";
      const author = memo.author || "작가미상"; // 실제 입력된 작가 정보 사용
      
      if (workMap.has(title)) {
        const existing = workMap.get(title)!;
        existing.count += 1;
        // 작가 정보가 있는 것으로 업데이트 (우선순위)
        if (author !== "작가미상" && existing.author === "작가미상") {
          existing.author = author;
        }
      } else {
        workMap.set(title, { title, author, count: 1 });
      }
    });

    return Array.from(workMap.values())
      .filter(work => work.count >= 1)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [filteredMemos]);

  // 작품 유형별 데이터 (토글용)
  const [selectedWorkType, setSelectedWorkType] = useState<string>("현대시");
  const workTypes = ["현대시", "현대산문", "고전시", "고전산문"];

  const worksByType = useMemo(() => {
    if (!Array.isArray(filteredMemos)) return [];
    
    // 간단한 키워드 기반 분류 (실제로는 더 정교한 분류 필요)
    const typeKeywords = {
      현대시: ["시", "현대시", "자유시", "서정시"],
      현대산문: ["소설", "수필", "현대소설", "단편"],
      고전시: ["고시", "한시", "향가", "고려가요"],
      고전산문: ["고전소설", "전", "기", "야담"]
    };

    const worksInType = filteredMemos.filter(memo => {
      // 먼저 type이 선택된 문학 유형과 일치하는지 확인
      if (memo.type === selectedWorkType) {
        return true;
      }
      
      // 그 다음 키워드 기반으로 분류 (보조적)
      const keywords = typeKeywords[selectedWorkType as keyof typeof typeKeywords] || [];
      return memo.tags?.some(tag => 
        keywords.some(keyword => tag.includes(keyword))
      ) || memo.content.toLowerCase().includes(selectedWorkType);
    });

    // 유형별 작품 집계 (실제 작가 정보 사용)
    const workMap = new Map<string, { title: string; author: string; count: number }>();
    
    worksInType.forEach(memo => {
      const title = memo.title || "제목 없음";
      const author = memo.author || "작가미상"; // 실제 입력된 작가 정보 사용
      
      if (workMap.has(title)) {
        const existing = workMap.get(title)!;
        existing.count += 1;
        // 작가 정보가 있는 것으로 업데이트
        if (author !== "작가미상" && existing.author === "작가미상") {
          existing.author = author;
        }
      } else {
        workMap.set(title, { title, author, count: 1 });
      }
    });

    return Array.from(workMap.values())
      .filter(work => work.count >= 2)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [filteredMemos, selectedWorkType]);



  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() && Array.isArray(allMemos)) {
      // Search in memos by content, title, tags, and author - with enhanced filtering
      const queryLower = query.toLowerCase();
      const isHashtagSearch = query.startsWith('#');
      const searchTerm = isHashtagSearch ? query.slice(1).toLowerCase() : queryLower;
      
      const filteredMemos = allMemos.filter(memo => {
        // Content search - use cleaned text for better matching
        const cleanedContent = cleanText(memo.content);
        const contentMatch = cleanedContent.toLowerCase().includes(queryLower);
        
        // Title search - also clean title if it contains HTML
        const cleanedTitle = cleanText(memo.title);
        const titleMatch = cleanedTitle.toLowerCase().includes(queryLower);
        
        // Author search (새로 추가된 기능)
        const authorMatch = memo.author && memo.author.toLowerCase().includes(queryLower);
        
        // Tags search
        const tagMatch = memo.tags?.some(tag => tag.toLowerCase().includes(queryLower));
        
        // Hashtag search (# prefix)
        const hashtagMatch = isHashtagSearch && memo.tags?.some(tag => 
          tag.toLowerCase().includes(searchTerm)
        );
        
        return contentMatch || titleMatch || authorMatch || tagMatch || hashtagMatch;
      });
      
      setSearchResults(filteredMemos as FirestoreMemoWithPath[]);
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
                <h1 className="text-xl font-bold text-foreground">EBS 연계</h1>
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
                    {searchResults.map((result) => {
                      // Get path information directly from memo metadata (now available with FirestoreMemoWithPath)
                      const memoWithPath = result as FirestoreMemoWithPath;
                      const folderId = memoWithPath._folderId;
                      const documentId = memoWithPath._documentId;
                      const documentName = memoWithPath._documentName;
                      const folderName = memoWithPath._folderName;
                      
                      return (
                        <div 
                          key={result.id} 
                          className="p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-all duration-200 cursor-pointer"
                          onClick={() => {
                            if (folderId && documentId) {
                              // Navigate to the correct memo page with highlight parameter
                              window.location.href = `/memos/${folderId}/${documentId}?highlight=${result.id}`;
                            } else {
                              console.warn('메모의 경로 정보를 찾을 수 없습니다:', result.id);
                            }
                          }}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground mb-1 line-clamp-1">
                                {result.title || (result.content && cleanText(result.content).split('\n')[0].slice(0, 50)) || "제목 없음"}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>{result.type}</span>
                                {result.author && (
                                  <>
                                    <span>•</span>
                                    <span className="text-xs">{result.author}</span>
                                  </>
                                )}
                              </div>
                              {folderName && documentName && (
                                <p className="text-xs text-muted-foreground/60">{folderName} → {documentName}</p>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {result.content ? cleanText(result.content).slice(0, 100) + "..." : "내용 없음"}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {result.tags?.slice(0, 3).map((tag, index) => (
                              <Badge key={`${result.id}-${tag}-${index}`} variant="secondary" className="text-xs px-2 py-1 rounded-full">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* New Top Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Left: Bottle-shaped Progress Chart */}
              <div className="lg:col-span-1">
                <Card className="border-muted-foreground/20 h-full">
                  <CardContent className="p-6 flex flex-col items-center justify-center min-h-[320px]">
                    <div className="text-center mb-6">
                      <h3 className="text-lg font-semibold text-foreground mb-2">메모 작성 진행률</h3>
                      <p className="text-sm text-muted-foreground">
                        {(() => {
                          const totalDocs = allDocuments.length;
                          const docsWithMemos = allDocuments.filter(doc => 
                            allMemos.some(memo => memo._documentId === doc.id)
                          ).length;
                          const percentage = totalDocs > 0 ? Math.round((docsWithMemos / totalDocs) * 100) : 0;
                          return `${docsWithMemos}/${totalDocs} 문서 (${percentage}%)`;
                        })()}
                      </p>
                    </div>
                    
                    {/* Bottle Shape */}
                    <div className="relative w-24 h-48 mx-auto">
                      {/* Bottle Outline */}
                      <svg
                        viewBox="0 0 120 240"
                        className="w-full h-full"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Bottle Shape Path */}
                        <path
                          d="M30 40 L30 20 C30 15 35 10 40 10 L80 10 C85 10 90 15 90 20 L90 40 C90 45 85 50 80 50 L75 50 L75 60 C75 65 80 70 85 75 L90 80 C95 85 100 90 100 100 L100 220 C100 225 95 230 90 230 L30 230 C25 230 20 225 20 220 L20 100 C20 90 25 85 30 80 L35 75 C40 70 45 65 45 60 L45 50 L40 50 C35 50 30 45 30 40 Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          fill="rgba(var(--muted), 0.1)"
                          className="text-muted-foreground"
                        />
                        
                        {/* Progress Fill */}
                        <defs>
                          <clipPath id="bottleClip">
                            <path d="M30 40 L30 20 C30 15 35 10 40 10 L80 10 C85 10 90 15 90 20 L90 40 C90 45 85 50 80 50 L75 50 L75 60 C75 65 80 70 85 75 L90 80 C95 85 100 90 100 100 L100 220 C100 225 95 230 90 230 L30 230 C25 230 20 225 20 220 L20 100 C20 90 25 85 30 80 L35 75 C40 70 45 65 45 60 L45 50 L40 50 C35 50 30 45 30 40 Z" />
                          </clipPath>
                        </defs>
                        
                        <rect
                          x="20"
                          y={240 - ((() => {
                            const totalDocs = allDocuments.length;
                            const docsWithMemos = allDocuments.filter(doc => 
                              allMemos.some(memo => memo._documentId === doc.id)
                            ).length;
                            const percentage = totalDocs > 0 ? (docsWithMemos / totalDocs) * 100 : 0;
                            return (percentage / 100) * 180; // 180 is roughly the fill height
                          })())}
                          width="80"
                          height={(() => {
                            const totalDocs = allDocuments.length;
                            const docsWithMemos = allDocuments.filter(doc => 
                              allMemos.some(memo => memo._documentId === doc.id)
                            ).length;
                            const percentage = totalDocs > 0 ? (docsWithMemos / totalDocs) * 100 : 0;
                            return (percentage / 100) * 180;
                          })()}
                          fill="url(#bottleGradient)"
                          clipPath="url(#bottleClip)"
                        />
                        
                        {/* Gradient Definition */}
                        <defs>
                          <linearGradient id="bottleGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="rgb(147, 51, 234)" />
                            <stop offset="100%" stopColor="rgb(196, 181, 253)" />
                          </linearGradient>
                        </defs>
                      </svg>
                      
                      {/* Percentage Text */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-foreground bg-background/80 px-2 py-1 rounded">
                          {(() => {
                            const totalDocs = allDocuments.length;
                            const docsWithMemos = allDocuments.filter(doc => 
                              allMemos.some(memo => memo._documentId === doc.id)
                            ).length;
                            return totalDocs > 0 ? Math.round((docsWithMemos / totalDocs) * 100) : 0;
                          })()}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Center: CSAT D-Day Countdown */}
              <div className="lg:col-span-1">
                <Card className="border-muted-foreground/20 h-full">
                  <CardContent className="p-6 flex flex-col items-center justify-center min-h-[320px]">
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-foreground mb-2">2025학년도 대학수학능력시험</h3>
                      <p className="text-sm text-muted-foreground mb-6">2025년 11월 13일</p>
                      
                      {/* D-Day Display */}
                      <div className="relative">
                        <div className="text-6xl font-bold text-primary mb-4">
                          D-{(() => {
                            const today = new Date();
                            const csatDate = new Date(2025, 10, 13); // November 13, 2025 (month is 0-indexed)
                            const diffTime = csatDate.getTime() - today.getTime();
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                            return diffDays > 0 ? diffDays : 0;
                          })()}
                        </div>
                        
                        {/* Progress Ring */}
                        <div className="absolute -inset-4">
                          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                            <circle
                              cx="60"
                              cy="60"
                              r="54"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              className="text-muted/20"
                            />
                            <circle
                              cx="60"
                              cy="60"
                              r="54"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              className="text-primary"
                              strokeLinecap="round"
                              strokeDasharray={340}
                              strokeDashoffset={(() => {
                                const today = new Date();
                                const csatDate = new Date(2025, 10, 13);
                                const startDate = new Date(2025, 0, 1); // Start of 2025
                                const totalDays = (csatDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
                                const daysPassed = (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
                                const progress = Math.min(daysPassed / totalDays, 1);
                                return 340 * (1 - progress);
                              })()}
                            />
                          </svg>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">
                        {(() => {
                          const today = new Date();
                          const csatDate = new Date(2025, 10, 13);
                          const diffTime = csatDate.getTime() - today.getTime();
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          if (diffDays > 0) {
                            return `${diffDays}일 남았습니다`;
                          } else if (diffDays === 0) {
                            return "오늘이 수능일입니다!";
                          } else {
                            return "수능이 끝났습니다";
                          }
                        })()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right: Three Stacked Cards */}
              <div className="lg:col-span-1 space-y-4">
                {/* All Memos Card */}
                <Card className="border-muted-foreground/20">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">전체 메모</p>
                        <p className="text-2xl font-bold text-foreground">{Array.isArray(allMemos) ? allMemos.length : 0}</p>
                      </div>
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                {/* Folders Card */}
                <Card className="border-muted-foreground/20">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">폴더</p>
                        <p className="text-2xl font-bold text-foreground">{Array.isArray(folders) ? folders.length : 0}</p>
                      </div>
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                {/* Documents Card */}
                <Card className="border-muted-foreground/20">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">문서</p>
                        <p className="text-2xl font-bold text-foreground">{allDocuments.length}</p>
                      </div>
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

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
                      <p className="text-sm font-medium text-muted-foreground">폴더</p>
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
              {/* Top Keywords and Works - Horizontal Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. 비문학 중요 키워드 TOP 10 */}
                <Card className="border-muted-foreground/20 relative">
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
                          <Badge variant="outline" className="bg-primary/10 text-primary font-semibold flex items-center gap-0.5">
                            <span>★</span>{item.count}
                          </Badge>
                        </div>
                      )) : (
                        <p className="text-muted-foreground text-center py-8">
                          작품이 아직 충분히 등록되지 않아 통계가 표시되지 않습니다.<br />
                          메모에 태그를 추가하면 중요 키워드가 나타납니다.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 2. 문학 중요 작품 TOP 10 */}
                <Card className="border-muted-foreground/20 relative">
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
                          <Badge variant="outline" className="bg-primary/10 text-primary font-semibold flex items-center gap-0.5">
                            <span>★</span>{work.count}
                          </Badge>
                        </div>
                      )) : (
                        <p className="text-muted-foreground text-center py-8">
                          작품이 아직 충분히 등록되지 않아 통계가 표시되지 않습니다.<br />
                          작품명을 태그로 추가하면 중요 작품이 나타납니다.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Other Analytics - Below the main two */}
              <div className="space-y-8">
                {/* 3. 문학 유형별 중복 작품 분석 */}
                <Card className="border-muted-foreground/20 relative">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      문학 유형별 중복 작품 분석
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
                          <Badge variant="outline" className="bg-primary/10 text-primary font-semibold flex items-center gap-0.5">
                            <span>★</span>{work.count}
                          </Badge>
                        </div>
                      )) : (
                        <p className="text-muted-foreground text-center py-8">
                          {selectedWorkType} 분야의 작품이 아직 충분히 등록되지 않아 통계가 표시되지 않습니다.<br />
                          해당 유형의 작품을 태그로 추가해보세요.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 4. 관련 영상 */}
                <Card className="border-muted-foreground/20">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Play className="h-5 w-5" />
                        관련 영상
                      </CardTitle>
                      <div className="flex gap-2">
                        <Dialog open={videoFormOpen} onOpenChange={setVideoFormOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Plus size={16} className="mr-1" />
                              추가하기
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-md">
                            <DialogHeader>
                              <DialogTitle>새 영상 추가</DialogTitle>
                              <DialogDescription>
                                YouTube 영상 URL과 해시태그를 추가하세요.
                              </DialogDescription>
                            </DialogHeader>
                            <VideoForm 
                              onSubmit={() => setVideoFormOpen(false)}
                              onCancel={() => setVideoFormOpen(false)}
                            />
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {videosLoading ? (
                      <div className="text-center text-muted-foreground py-8">
                        영상을 불러오는 중...
                      </div>
                    ) : videos.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        등록된 관련 영상이 없습니다.<br />
                        새 영상을 추가해보세요.
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          {videos.slice(0, 4).map((video) => (
                            <VideoCard key={video.id} video={video} />
                          ))}
                        </div>
                        {videos.length > 4 && (
                          <div className="text-center">
                            <Button
                              variant="outline"
                              onClick={() => setVideosModalOpen(true)}
                              className="w-full"
                            >
                              <Plus size={16} className="mr-1" />
                              더보기 ({videos.length - 4}개 더)
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Videos Modal */}
                <VideosModal 
                  isOpen={videosModalOpen}
                  onClose={() => setVideosModalOpen(false)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}