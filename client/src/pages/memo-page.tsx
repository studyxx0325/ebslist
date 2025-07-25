import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Hash, Image, Link, Calendar, ArrowLeft, FileText } from "lucide-react";
import { MemoFormFirestore } from "@/components/memo-form-firestore";
import { useMemos } from "@/hooks/useFirestore";
import { useLocation } from "wouter";
import type { FirestoreMemo } from "@shared/schema";

interface MemoPageProps {
  folderId: string;
  documentId: string;
  documentName: string;
}

export default function MemoPage({ folderId, documentId, documentName }: MemoPageProps) {
  const [, setLocation] = useLocation();
  const { memos, loading } = useMemos(folderId, documentId);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleMemoCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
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
                {documentName}
              </h1>
              <p className="text-muted-foreground">메모를 작성하고 관리하세요</p>
            </div>
          </div>
        </div>

        {/* Memo Form */}
        <MemoFormFirestore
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
            memos.map((memo) => (
              <Card key={memo.id} className="border-muted/40 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Profile Icon */}
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {memo.type}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            <Calendar className="w-3 h-3 inline mr-1" />
                            {formatDate(memo.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="prose prose-sm max-w-none">
                        <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                          {memo.content}
                        </p>
                      </div>

                      {/* Tags */}
                      {memo.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {memo.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              <Hash className="w-3 h-3 mr-1" />
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* Images */}
                      {memo.images.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground flex items-center">
                            <Image className="w-4 h-4 mr-1" />
                            첨부된 이미지 ({memo.images.length}개)
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {memo.images.map((imageUrl, index) => (
                              <div key={index} className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                                <img 
                                  src={imageUrl} 
                                  alt={`첨부 이미지 ${index + 1}`}
                                  className="max-w-full max-h-full object-cover rounded-lg"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    target.nextElementSibling?.setAttribute('style', 'display: flex');
                                  }}
                                />
                                <div className="hidden items-center justify-center w-full h-full bg-muted rounded-lg">
                                  <Image className="w-8 h-8 text-muted-foreground" />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Links */}
                      {memo.links.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground flex items-center">
                            <Link className="w-4 h-4 mr-1" />
                            참고 링크 ({memo.links.length}개)
                          </p>
                          <div className="space-y-1">
                            {memo.links.map((linkUrl, index) => (
                              <a
                                key={index}
                                href={linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-sm text-primary hover:underline truncate"
                              >
                                🔗 {linkUrl}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}