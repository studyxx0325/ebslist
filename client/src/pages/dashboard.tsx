import { useState, useMemo } from "react";
import { Search, BookOpen, TrendingUp, Hash, Play, BarChart3, FileText, Menu, Plus, Building2 } from "lucide-react";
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
import { BottleProgressChart } from "@/components/bottle-progress-chart";
import { CSATCountdown } from "@/components/csat-countdown";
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

  // Calculate documents with memos for progress chart
  const documentsWithMemos = useMemo(() => {
    if (!allMemos || !allDocuments) return 0;
    
    const documentIds = new Set(allMemos.map(memo => memo._documentId));
    return documentIds.size;
  }, [allMemos, allDocuments]);

  // Calculate institutional statistics
  const institutionStats = useMemo(() => {
    if (!folders || folders.length === 0) {
      return { egam: 0, sangsang: 0, batang: 0 };
    }
    
    return {
      egam: folders.filter(f => f.name.includes('이감')).length,
      sangsang: folders.filter(f => f.name.includes('상상')).length,
      batang: folders.filter(f => f.name.includes('바탕')).length,
    };
  }, [folders]);

  // Search functionality
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query.trim() || !Array.isArray(allMemos)) {
      setSearchResults([]);
      return;
    }

    const filtered = allMemos.filter(memo => {
      const searchLower = query.toLowerCase();
      
      // Search in title
      if (memo.title && memo.title.toLowerCase().includes(searchLower)) {
        return true;
      }
      
      // Search in content (clean HTML first)
      if (memo.content) {
        const cleanContent = cleanText(memo.content).toLowerCase();
        if (cleanContent.includes(searchLower)) {
          return true;
        }
      }
      
      // Search in tags
      if (memo.tags?.some(tag => tag.toLowerCase().includes(searchLower))) {
        return true;
      }
      
      // Search in author
      if (memo.author && memo.author.toLowerCase().includes(searchLower)) {
        return true;
      }
      
      // Handle hashtag search
      if (query.startsWith('#')) {
        const hashtagQuery = query.slice(1).toLowerCase();
        return memo.tags?.some(tag => tag.toLowerCase().includes(hashtagQuery));
      }
      
      return false;
    });

    setSearchResults(filtered);
  };

  const handleDocumentSelect = (document: { id: string; name: string; folderId: string }) => {
    setSelectedDocument(document);
    setSidebarOpen(false);
  };

  const handleDocumentDeleted = (documentId: string) => {
    if (selectedDocument?.id === documentId) {
      setSelectedDocument(null);
    }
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

            {/* 새로운 3분할 레이아웃 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[600px]">
              {/* 왼쪽: 병 모양 진행률 차트 */}
              <div className="flex justify-center items-center">
                <BottleProgressChart 
                  totalDocuments={Array.isArray(allDocuments) ? allDocuments.length : 0}
                  documentsWithMemos={documentsWithMemos}
                />
              </div>

              {/* 중앙: 수능 D-Day 카운터 */}
              <div className="flex justify-center items-center">
                <CSATCountdown />
              </div>

              {/* 오른쪽: 세 개의 카드 세로 배치 */}
              <div className="space-y-6">
                {/* 전체 메모 */}
                <Card className="border-muted-foreground/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">전체 메모</p>
                        <p className="text-3xl font-bold text-foreground">{Array.isArray(allMemos) ? allMemos.length : 0}</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                {/* 폴더 수 */}
                <Card className="border-muted-foreground/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">폴더</p>
                        <p className="text-3xl font-bold text-foreground">{Array.isArray(folders) ? folders.length : 0}</p>
                        <div className="text-sm text-muted-foreground mt-1">
                          이감 {institutionStats.egam} | 상상 {institutionStats.sangsang} | 바탕 {institutionStats.batang}
                        </div>
                      </div>
                      <Building2 className="h-8 w-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                {/* 문서 수 */}
                <Card className="border-muted-foreground/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">문서</p>
                        <p className="text-3xl font-bold text-foreground">{Array.isArray(allDocuments) ? allDocuments.length : 0}</p>
                        <div className="text-sm text-muted-foreground mt-1">
                          메모 작성된 문서: {documentsWithMemos}개
                        </div>
                      </div>
                      <FileText className="h-8 w-8 text-primary" />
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