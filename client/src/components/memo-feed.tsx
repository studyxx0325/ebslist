import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Heart, Bookmark, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MemoForm } from "./memo-form";
import { useToast } from "@/hooks/use-toast";
import type { Memo } from "@shared/schema";

interface MemoFeedProps {
  documentId: number;
  documentName: string;
}

export function MemoFeed({ documentId, documentName }: MemoFeedProps) {
  const [showNewMemoForm, setShowNewMemoForm] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: memos = [], isLoading } = useQuery<Memo[]>({
    queryKey: ["/api/documents", documentId, "memos"],
  });

  const deleteMemoMutation = useMutation({
    mutationFn: async (memoId: number) => {
      const response = await fetch(`/api/memos/${memoId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete memo");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", documentId, "memos"] });
      toast({
        title: "메모가 삭제되었습니다",
        description: "메모가 성공적으로 삭제되었습니다.",
      });
    },
  });

  const likeMemoMutation = useMutation({
    mutationFn: async ({ memoId, likes }: { memoId: number; likes: number }) => {
      const response = await fetch(`/api/memos/${memoId}/likes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ likes }),
      });
      if (!response.ok) throw new Error("Failed to update likes");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", documentId, "memos"] });
    },
  });

  const formatDate = (date: Date | string | null) => {
    if (!date) return "방금 전";
    const now = new Date();
    const memoDate = new Date(date);
    const diffInMinutes = Math.floor((now.getTime() - memoDate.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return "방금 전";
    if (diffInMinutes < 60) return `${diffInMinutes}분 전`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}시간 전`;
    return memoDate.toLocaleDateString("ko-KR");
  };

  const getTagColor = (index: number) => {
    const colors = [
      "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300",
      "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300",
      "bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300",
      "bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300",
      "bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300",
      "bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300",
    ];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">메모를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-8 py-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-foreground">{documentName}</h2>
          <Button
            onClick={() => setShowNewMemoForm(true)}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-base px-6 py-3 rounded-xl shadow-lg transition-all duration-200"
          >
            <Plus size={18} className="mr-3" />
            새 메모 작성
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        {showNewMemoForm && (
          <MemoForm
            documentId={documentId}
            onCancel={() => setShowNewMemoForm(false)}
          />
        )}

        {/* Memo Cards */}
        <div className="space-y-8">
          {memos.length === 0 && !showNewMemoForm ? (
            <div className="text-center py-16">
              <div className="w-40 h-40 mx-auto mb-8 modern-card rounded-full flex items-center justify-center">
                <Plus className="text-primary" size={64} />
              </div>
              <h3 className="text-2xl font-bold mb-6 text-foreground">첫 번째 메모를 작성해보세요!</h3>
              <p className="text-muted-foreground mb-8 text-lg max-w-md mx-auto leading-relaxed">
                이 문서에는 아직 메모가 없습니다. 새로운 메모를 작성하여 시작해보세요.
              </p>
              <Button
                onClick={() => setShowNewMemoForm(true)}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-base px-8 py-3 rounded-xl shadow-lg transition-all duration-200"
              >
                <Plus size={18} className="mr-3" />
                새 메모 작성
              </Button>
            </div>
          ) : (
            memos.map((memo, index) => (
              <motion.div
                key={memo.id}
                className="memo-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-start space-x-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg shadow-md">
                    나
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-4">
                      <span className="font-bold text-lg">나</span>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(memo.createdAt)}
                      </span>
                    </div>
                    
                    <p className="mb-6 leading-relaxed whitespace-pre-wrap text-lg">
                      {memo.content}
                    </p>

                    {/* Images */}
                    {memo.imageUrls && memo.imageUrls.length > 0 && (
                      <div className="mb-6 grid grid-cols-2 gap-3">
                        {memo.imageUrls.map((url, imgIndex) => (
                          <img
                            key={imgIndex}
                            src={url}
                            alt={`Memo image ${imgIndex + 1}`}
                            className="rounded-2xl w-full h-52 object-cover shadow-sm hover:shadow-md transition-all duration-200"
                          />
                        ))}
                      </div>
                    )}

                    {/* Tags */}
                    {memo.tags && memo.tags.length > 0 && (
                      <div className="flex flex-wrap gap-3 mb-6">
                        {memo.tags.map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className={`px-4 py-2 rounded-full text-sm font-semibold ${getTagColor(tagIndex)}`}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center space-x-8 text-muted-foreground pt-4 border-t border-border">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-3 hover:text-red-500 transition-all duration-200 rounded-xl p-3"
                        onClick={() =>
                          likeMemoMutation.mutate({
                            memoId: memo.id,
                            likes: (memo.likes || 0) + 1,
                          })
                        }
                      >
                        <Heart size={18} />
                        <span className="font-medium">{memo.likes || 0}</span>
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-3 hover:text-primary transition-all duration-200 rounded-xl p-3"
                      >
                        <Bookmark size={18} />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-3 hover:text-destructive transition-all duration-200 ml-auto rounded-xl p-3"
                        onClick={() => deleteMemoMutation.mutate(memo.id)}
                        disabled={deleteMemoMutation.isPending}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
