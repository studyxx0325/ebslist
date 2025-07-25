import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/sidebar";
import { MemoFeed } from "@/components/memo-feed";
import { TwitterStyleMemoForm } from "@/components/memo-form-twitter";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const isMobile = useIsMobile();

  const handleDocumentSelect = (documentId: number, documentName: string) => {
    setSelectedDocument({ id: documentId, name: documentName });
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleDocumentDeleted = () => {
    setSelectedDocument(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        selectedDocument={selectedDocument?.id || null}
        onDocumentSelect={handleDocumentSelect}
        onDocumentDeleted={handleDocumentDeleted}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header with ChatGPT-style toggle button */}
        <div className="flex items-center p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-10 h-10 p-0 hover:bg-muted/70 transition-all duration-200 border border-muted-foreground/20 hover:border-muted-foreground/40"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        {/* Content Area */}
        {selectedDocument ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <TwitterStyleMemoForm documentId={selectedDocument.id} />
            <div className="flex-1 overflow-hidden">
              <MemoFeed
                documentId={selectedDocument.id}
                documentName={selectedDocument.name}
              />
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center p-12">
              <div className="w-40 h-40 mx-auto mb-8 modern-card rounded-full flex items-center justify-center">
                <svg
                  className="w-20 h-20 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-3xl font-bold mb-6 text-foreground">나만의 메모정리 공간</h3>
              <p className="text-muted-foreground max-w-lg text-lg leading-relaxed">
                왼쪽 사이드바에서 폴더를 만들고, 문서를 선택하여 메모를 작성해보세요.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
