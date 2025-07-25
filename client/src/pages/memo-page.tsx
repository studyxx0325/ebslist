import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";
import { MemoFormToggle } from "@/components/memo-form-toggle";
import { MemoCardEditable } from "@/components/memo-card-editable";
import { useMemos, useFolders, useDocuments } from "@/hooks/useFirestore";
import { useLocation } from "wouter";

interface MemoPageProps {
  folderId: string;
  documentId: string;
}

export default function MemoPage({ folderId, documentId }: MemoPageProps) {
  const [, setLocation] = useLocation();
  const { memos, loading } = useMemos(folderId, documentId);
  const { folders } = useFolders();
  const { documents } = useDocuments(folderId);
  const [refreshKey, setRefreshKey] = useState(0);

  // Get folder and document names
  const folder = folders.find(f => f.id === folderId);
  const document = documents.find(d => d.id === documentId);
  const pageTitle = folder && document ? `${folder.name} - ${document.name}` : "문서";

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
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/")}
              className="hover:bg-muted"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center">
                <FileText className="w-6 h-6 mr-2 text-primary" />
                {pageTitle}
              </h1>
            </div>
          </div>
        </div>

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
                <MemoCardEditable
                  key={`${memo.id}-${index}`}
                  memo={memo}
                  folderId={folderId}
                  documentId={documentId}
                  onMemoUpdated={handleMemoUpdated}
                  onMemoDeleted={handleMemoDeleted}
                />
              ))
          )}
        </div>
      </div>
    </div>
  );
}