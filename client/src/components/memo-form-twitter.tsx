import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImageIcon, Hash, Link, Smile, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface TwitterStyleMemoFormProps {
  documentId: number;
}

export function TwitterStyleMemoForm({ documentId }: TwitterStyleMemoFormProps) {
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createMemoMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return apiRequest("POST", "/api/memos", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", documentId, "memos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/memos"] });
      setContent("");
      setTags([]);
      setSelectedImages([]);
      setCurrentTag("");
      setShowTagInput(false);
      
      toast({
        title: "메모가 저장되었습니다",
        description: "새로운 메모가 성공적으로 추가되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "저장 실패",
        description: "메모 저장 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const formData = new FormData();
    formData.append("content", content);
    formData.append("documentId", documentId.toString());
    formData.append("tags", JSON.stringify(tags));
    
    selectedImages.forEach((image) => {
      formData.append("images", image);
    });

    createMemoMutation.mutate(formData);
  };

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim()]);
      setCurrentTag("");
      setShowTagInput(false);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedImages(prev => [...prev, ...filesArray].slice(0, 5));
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="border-b border-muted-foreground/10 p-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-3">
          {/* Profile Avatar */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-primary/20 flex items-center justify-center">
              <span className="text-primary font-semibold text-lg">📝</span>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 space-y-3">
            {/* Text Input */}
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="무슨 일이 일어나고 있나요?"
              className="min-h-[80px] resize-none border-none shadow-none focus-visible:ring-0 text-lg placeholder:text-muted-foreground/60 bg-transparent p-0"
              maxLength={2000}
            />

            {/* Tags Display */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="px-2 py-1 rounded-full cursor-pointer hover:bg-muted/70 transition-colors"
                    onClick={() => removeTag(tag)}
                  >
                    #{tag} ×
                  </Badge>
                ))}
              </div>
            )}

            {/* Tag Input */}
            {showTagInput && (
              <div className="flex gap-2">
                <Input
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  placeholder="태그 입력..."
                  className="flex-1 h-8 text-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  autoFocus
                />
                <Button type="button" onClick={addTag} size="sm" className="h-8 px-3">
                  추가
                </Button>
              </div>
            )}

            {/* Selected Images Preview */}
            {selectedImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedImages.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(image)}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded-lg border border-muted-foreground/20"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full text-xs flex items-center justify-center hover:bg-destructive/80 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-2">
              {/* Left Actions */}
              <div className="flex items-center gap-1">
                {/* Image Upload */}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    disabled={selectedImages.length >= 5}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-primary hover:bg-primary/10 transition-colors"
                    disabled={selectedImages.length >= 5}
                  >
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                </label>

                {/* Tag Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTagInput(!showTagInput)}
                  className="h-8 w-8 p-0 text-primary hover:bg-primary/10 transition-colors"
                >
                  <Hash className="h-4 w-4" />
                </Button>

                {/* Link Button (placeholder) */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted/50 transition-colors"
                  disabled
                >
                  <Link className="h-4 w-4" />
                </Button>

                {/* Emoji Button (placeholder) */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted/50 transition-colors"
                  disabled
                >
                  <Smile className="h-4 w-4" />
                </Button>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-3">
                {/* Character Count */}
                <span className={`text-sm ${
                  content.length > 1800 ? 'text-destructive' : 
                  content.length > 1500 ? 'text-orange-500' : 
                  'text-muted-foreground'
                }`}>
                  {content.length}/2000
                </span>

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="sm"
                  disabled={!content.trim() || createMemoMutation.isPending}
                  className="rounded-full px-6 font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 disabled:opacity-50"
                >
                  {createMemoMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                      게시 중...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Send className="h-3 w-3" />
                      게시하기
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}