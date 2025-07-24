import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image, Hash, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface MemoFormProps {
  documentId: number;
  onCancel: () => void;
}

export function MemoForm({ documentId, onCancel }: MemoFormProps) {
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMemoMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("content", content);
      formData.append("documentId", documentId.toString());
      
      // Parse tags from input
      const parsedTags = tags
        .split(/[\s,]+/)
        .filter(tag => tag.startsWith("#"))
        .map(tag => tag.slice(1));
      
      formData.append("tags", JSON.stringify(parsedTags));
      
      selectedImages.forEach(image => {
        formData.append("images", image);
      });

      const response = await fetch("/api/memos", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to create memo");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", documentId, "memos"] });
      setContent("");
      setTags("");
      setSelectedImages([]);
      onCancel();
      toast({
        title: "메모가 저장되었습니다",
        description: "새로운 메모가 성공적으로 생성되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "오류 발생",
        description: "메모 저장 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedImages(prev => [...prev, ...files].slice(0, 5)); // Max 5 images
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!content.trim()) {
      toast({
        title: "내용을 입력해주세요",
        description: "메모 내용이 비어있습니다.",
        variant: "destructive",
      });
      return;
    }
    createMemoMutation.mutate();
  };

  return (
    <motion.div
      className="mb-8 modern-card p-8 fade-in"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="flex items-start space-x-6">
        <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg shadow-md">
          나
        </div>
        
        <div className="flex-1">
          <Textarea
            placeholder="무엇을 메모하고 싶으신가요?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full border-none outline-none resize-none bg-transparent text-lg min-h-[140px] focus-visible:ring-0 leading-relaxed"
          />

          {/* Image Upload Area */}
          <div className="mt-6">
            <input
              type="file"
              id="imageInput"
              className="hidden"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
            />
            <div
              className="p-6 border-2 border-dashed border-muted-foreground/25 rounded-2xl text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all duration-200"
              onClick={() => document.getElementById("imageInput")?.click()}
            >
              <Image className="mx-auto mb-3 text-muted-foreground" size={28} />
              <p className="text-muted-foreground text-base">이미지를 드래그하거나 클릭하여 업로드하세요</p>
            </div>

            {/* Selected Images Preview */}
            {selectedImages.length > 0 && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {selectedImages.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-28 object-cover rounded-xl shadow-sm transition-all duration-200 group-hover:shadow-md"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      onClick={() => removeImage(index)}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tags Input */}
          <div className="mt-6">
            <Input
              placeholder="태그를 입력하세요 (예: #아이디어 #중요)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="modern-input text-base"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-primary hover:bg-primary/10 rounded-xl p-2"
                onClick={() => document.getElementById("imageInput")?.click()}
              >
                <Image size={20} />
              </Button>
              <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/10 rounded-xl p-2">
                <Hash size={20} />
              </Button>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onCancel} className="text-base px-6 py-2 rounded-xl">
                취소
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMemoMutation.isPending}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-base px-8 py-2 rounded-xl shadow-lg transition-all duration-200"
              >
                {createMemoMutation.isPending ? "저장 중..." : "메모 저장"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
