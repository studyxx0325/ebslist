import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Menu } from "lucide-react";
import { MemoFormToggle } from "@/components/memo-form-toggle";
import { MemoCardEditable } from "@/components/memo-card-editable";
import { SidebarFirestore } from "@/components/sidebar-firestore";
import { useMemos, useFolders, useDocuments } from "@/hooks/useFirestore";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocation } from "wouter";

interface MemoPageProps {
  folderId: string;
  documentId: string;
}

export default function MemoPage({ folderId, documentId }: MemoPageProps) {
  const [, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { memos, loading } = useMemos(folderId, documentId);
  const { folders } = useFolders();
  const { documents } = useDocuments(folderId);
  const [refreshKey, setRefreshKey] = useState(0);
  const [highlightedMemoId, setHighlightedMemoId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const memoRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Get folder and document names
  const folder = folders.find(f => f.id === folderId);
  const document = documents.find(d => d.id === documentId);
  const pageTitle = folder && document ? `${folder.name} - ${document.name}` : "문서";

  // Check for highlight parameter in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const highlightId = urlParams.get('highlight');
    
    if (highlightId && memos.length > 0) {
      const memo = memos.find(m => m.id === highlightId);
      if (memo) {
        setHighlightedMemoId(highlightId);
        
        // Scroll to memo after a short delay to ensure rendering
        setTimeout(() => {
          const element = memoRefs.current[highlightId];
          if (element) {
            element.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          }
        }, 300);

        // Remove highlight after animation
        setTimeout(() => {
          setHighlightedMemoId(null);
          // Clean URL without reloading
          const newUrl = window.location.pathname;
          window.history.replaceState({}, '', newUrl);
        }, 1000);
      }
    }
  }, [memos]);

  const handleMemoCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleMemoUpdated = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleMemoDeleted = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="mobile-viewport-fix bg-background">
      {/* Sidebar */}
      <SidebarFirestore 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        selectedDocument={documentId}
        onDocumentSelect={(docId, docName, folderId) => {
          setLocation(`/memos/${folderId}/${docId}`);
        }}
        onDocumentDeleted={() => {
          setLocation("/");
        }}
      />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${
        isMobile 
          ? "ml-0" 
          : sidebarOpen 
            ? "ml-80" 
            : "ml-0"
      }`}>
        {/* Mobile overlay */}
        {isMobile && sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Header */}
        <div className="border-b border-muted-foreground/20 bg-background sticky top-0 z-20">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
              {/* Toggle Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => { e.preventDefault(); setSidebarOpen(!sidebarOpen); }}
                onTouchStart={(e) => e.stopPropagation()}
                className="hover:bg-muted touch-manipulation"
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              <div>
                <h1 className="text-xl font-bold text-foreground flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-primary" />
                  {pageTitle}
                </h1>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 scroll-container">
          {/* Memo Form */}
          <MemoFormToggle
            folderId={folderId}
            documentId={documentId}
            onMemoCreated={handleMemoCreated}
          />

          {/* Memos List */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">메모를 불러오는 중...</p>
              </div>
            ) : memos.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">아직 메모가 없습니다</p>
                <p className="text-sm text-muted-foreground/60">위에서 첫 번째 메모를 작성해보세요</p>
              </div>
            ) : (
              // Sort memos by creation time (newest first, as requested: 위에서 아래로 정렬)
              [...memos]
                .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
                .map((memo, index) => (
                  <div
                    key={`${memo.id}-${index}`}
                    ref={(el) => (memoRefs.current[memo.id] = el)}
                    className={`transition-all duration-800 ${
                      highlightedMemoId === memo.id 
                        ? 'animate-pulse shadow-lg shadow-primary/50 border-2 border-primary/30 rounded-lg p-2' 
                        : ''
                    }`}
                    style={highlightedMemoId === memo.id ? {
                      boxShadow: '0 0 8px rgba(168, 85, 247, 0.6)',
                      animation: 'glow 0.8s ease-in-out'
                    } : {}}
                  >
                    <MemoCardEditable
                      memo={memo}
                      folderId={folderId}
                      documentId={documentId}
                      onMemoUpdated={handleMemoUpdated}
                      onMemoDeleted={handleMemoDeleted}
                    />
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}