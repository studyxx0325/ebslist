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
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{documentName}</h2>
          <Button
            onClick={() => setShowNewMemoForm(true)}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus size={16} className="mr-2" />
            새 메모 작성
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {showNewMemoForm && (
          <MemoForm
            documentId={documentId}
            onCancel={() => setShowNewMemoForm(false)}
          />
        )}

        {/* Memo Cards */}
        <div className="space-y-6">
          {memos.length === 0 && !showNewMemoForm ? (
            <div className="text-center py-12">
              <div className="w-32 h-32 mx-auto mb-6 neumorphic-card rounded-full flex items-center justify-center">
                <Plus className="text-4xl text-primary" size={48} />
              </div>
              <h3 className="text-xl font-semibold mb-4">첫 번째 메모를 작성해보세요!</h3>
              <p className="text-muted-foreground mb-6">
                이 문서에는 아직 메모가 없습니다. 새로운 메모를 작성하여 시작해보세요.
              </p>
              <Button
                onClick={() => setShowNewMemoForm(true)}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus size={16} className="mr-2" />
                새 메모 작성
              </Button>
            </div>
          ) : (
            memos.map((memo, index) => (
              <motion.div
                key={memo.id}
                className="memo-card neumorphic-card rounded-2xl p-6 transition-all duration-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                    나
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-3">
                      <span className="font-semibold">나</span>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(memo.createdAt)}
                      </span>
                    </div>
                    
                    <p className="mb-4 leading-relaxed whitespace-pre-wrap">
                      {memo.content}
                    </p>

                    {/* Images */}
                    {memo.imageUrls && memo.imageUrls.length > 0 && (
                      <div className="mb-4 grid grid-cols-2 gap-2">
                        {memo.imageUrls.map((url, imgIndex) => (
                          <img
                            key={imgIndex}
                            src={url}
                            alt={`Memo image ${imgIndex + 1}`}
                            className="rounded-xl w-full h-48 object-cover"
                          />
                        ))}
                      </div>
                    )}

                    {/* Tags */}
                    {memo.tags && memo.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {memo.tags.map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className={`px-3 py-1 rounded-full text-sm font-medium ${getTagColor(tagIndex)}`}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center space-x-6 text-muted-foreground">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-2 hover:text-red-500 transition-colors"
                        onClick={() =>
                          likeMemoMutation.mutate({
                            memoId: memo.id,
                            likes: (memo.likes || 0) + 1,
                          })
                        }
                      >
                        <Heart size={16} />
                        <span>{memo.likes || 0}</span>
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-2 hover:text-primary transition-colors"
                      >
                        <Bookmark size={16} />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-2 hover:text-destructive transition-colors ml-auto"
                        onClick={() => deleteMemoMutation.mutate(memo.id)}
                        disabled={deleteMemoMutation.isPending}
                      >
                        <Trash2 size={16} />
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
