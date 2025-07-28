import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Hash, X, ChevronDown, ChevronUp, Bold, Italic, Underline } from "lucide-react";
import { createMemo } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

interface MemoFormToggleProps {
  folderId: string;
  documentId: string;
  onMemoCreated: () => void;
}

export function MemoFormToggle({ folderId, documentId, onMemoCreated }: MemoFormToggleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [type, setType] = useState<"비문학" | "현대시" | "현대산문" | "고전시" | "고전산문">("비문학");
  const [author, setAuthor] = useState(""); // 작가명 필드 추가
  const [images, setImages] = useState<string[]>([]);
  const [newImage, setNewImage] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 문학 작품 여부 확인
  const isLiteraryWork = type !== "비문학";

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const addImage = () => {
    if (newImage.trim() && !images.includes(newImage.trim())) {
      setImages([...images, newImage.trim()]);
      setNewImage("");
    }
  };

  const removeImage = (imageToRemove: string) => {
    setImages(images.filter(image => image !== imageToRemove));
  };

  const addLink = () => {
    if (newLink.trim() && !links.includes(newLink.trim())) {
      setLinks([...links, newLink.trim()]);
      setNewLink("");
    }
  };

  const removeLink = (linkToRemove: string) => {
    setLinks(links.filter(link => link !== linkToRemove));
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast({
        title: "내용을 입력하세요",
        description: "메모 내용이 필요합니다.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const memoData: any = {
        title: title.trim(),
        content: content.trim(),
        tags: tags || [],
        type: type || "비문학",
        images: images || [],
        links: links || [],
      };
      
      // 문학 작품인 경우에만 작가 정보 포함 (빈 문자열이나 undefined 방지)
      if (isLiteraryWork && author.trim()) {
        memoData.author = author.trim();
      }
      
      console.log("Creating memo with data:", memoData);
      await createMemo(folderId, documentId, memoData);

      // Reset form
      setTitle("");
      setContent("");
      setTags([]);
      setType("비문학");
      setAuthor(""); // 작가 필드 초기화
      setImages([]);
      setLinks([]);
      setIsOpen(false);
      
      onMemoCreated();
      
      toast({
        title: "메모가 생성되었습니다",
        description: "새로운 메모가 성공적으로 추가되었습니다.",
      });
    } catch (error: any) {
      console.error("Error creating memo:", error);
      
      let errorMessage = "메모 생성 중 오류가 발생했습니다.";
      if (error.code === 'invalid-argument') {
        errorMessage = "입력 데이터에 문제가 있습니다. 다시 시도해주세요.";
      } else if (error.code === 'permission-denied') {
        errorMessage = "권한이 없습니다. Firebase 설정을 확인해주세요.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "오류",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleForm = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(prev => !prev);
  };

  return (
    <div className="mb-6">
      {/* Toggle Button */}
      <Button
        onClick={toggleForm}
        onTouchStart={(e) => e.stopPropagation()}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-4 rounded-lg flex items-center justify-center gap-2 text-base touch-manipulation"
        type="button"
      >
        🟣 게시하기
        {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </Button>

      {/* Expandable Form */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <Card className="mt-4 border-muted/40 shadow-sm">
              <CardContent className="p-6 space-y-4">
                {/* Title Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    제목
                  </label>
                  <Input
                    placeholder="작품명 또는 소제목을 입력하세요"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                {/* Author Input - Only show for literary works */}
                <AnimatePresence>
                  {isLiteraryWork && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          작가
                        </label>
                        <Input
                          placeholder="작가명을 입력하세요"
                          value={author}
                          onChange={(e) => setAuthor(e.target.value)}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Content Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    내용
                  </label>
                  
                  {/* Text Formatting Buttons */}
                  <div className="flex gap-2 mb-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (textareaRef.current) {
                          const textarea = textareaRef.current;
                          const start = textarea.selectionStart;
                          const end = textarea.selectionEnd;
                          const selectedText = content.substring(start, end);
                          const beforeText = content.substring(0, start);
                          const afterText = content.substring(end);
                          
                          if (selectedText) {
                            setContent(beforeText + `**${selectedText}**` + afterText);
                          } else {
                            setContent(beforeText + `****` + afterText);
                            setTimeout(() => {
                              textarea.focus();
                              textarea.setSelectionRange(start + 2, start + 2);
                            }, 0);
                          }
                        }
                      }}
                      className="px-3 py-1 h-8 touch-manipulation"
                      title="굵게 (Bold)"
                    >
                      <Bold className="w-3 h-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (textareaRef.current) {
                          const textarea = textareaRef.current;
                          const start = textarea.selectionStart;
                          const end = textarea.selectionEnd;
                          const selectedText = content.substring(start, end);
                          const beforeText = content.substring(0, start);
                          const afterText = content.substring(end);
                          
                          if (selectedText) {
                            setContent(beforeText + `*${selectedText}*` + afterText);
                          } else {
                            setContent(beforeText + `**` + afterText);
                            setTimeout(() => {
                              textarea.focus();
                              textarea.setSelectionRange(start + 1, start + 1);
                            }, 0);
                          }
                        }
                      }}
                      className="px-3 py-1 h-8 touch-manipulation"
                      title="기울임 (Italic)"
                    >
                      <Italic className="w-3 h-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (textareaRef.current) {
                          const textarea = textareaRef.current;
                          const start = textarea.selectionStart;
                          const end = textarea.selectionEnd;
                          const selectedText = content.substring(start, end);
                          const beforeText = content.substring(0, start);
                          const afterText = content.substring(end);
                          
                          if (selectedText) {
                            setContent(beforeText + `<u>${selectedText}</u>` + afterText);
                          } else {
                            setContent(beforeText + `<u></u>` + afterText);
                            setTimeout(() => {
                              textarea.focus();
                              textarea.setSelectionRange(start + 3, start + 3);
                            }, 0);
                          }
                        }
                      }}
                      className="px-3 py-1 h-8 touch-manipulation"
                      title="밑줄 (Underline)"
                    >
                      <Underline className="w-3 h-3" />
                    </Button>
                  </div>
                  
                  <Textarea
                    ref={textareaRef}
                    placeholder="메모 내용을 입력하세요..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[200px] resize-none text-base leading-relaxed"
                  />
                </div>

                {/* Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    분류 선택
                  </label>
                  <Select value={type} onValueChange={(value: any) => setType(value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="비문학">비문학</SelectItem>
                      <SelectItem value="현대시">현대시</SelectItem>
                      <SelectItem value="현대산문">현대산문</SelectItem>
                      <SelectItem value="고전시">고전시</SelectItem>
                      <SelectItem value="고전산문">고전산문</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Hashtag Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    해시태그 입력
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="태그를 입력하세요"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                      className="flex-1"
                    />
                    <Button 
                      size="sm" 
                      onClick={(e) => { e.preventDefault(); addTag(); }} 
                      onTouchStart={(e) => e.stopPropagation()}
                      disabled={!newTag.trim()}
                      type="button"
                      className="touch-manipulation"
                    >
                      추가
                    </Button>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                          <Hash className="w-3 h-3" />
                          {tag}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive touch-manipulation" 
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeTag(tag); }}
                            onTouchStart={(e) => e.stopPropagation()}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Image URL Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    이미지 URL 입력
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="이미지 URL을 입력하세요"
                      value={newImage}
                      onChange={(e) => setNewImage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
                      className="flex-1"
                    />
                    <Button 
                      size="sm" 
                      onClick={(e) => { e.preventDefault(); addImage(); }} 
                      onTouchStart={(e) => e.stopPropagation()}
                      disabled={!newImage.trim()}
                      type="button"
                      className="touch-manipulation"
                    >
                      추가
                    </Button>
                  </div>
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {images.map((image) => (
                        <Badge key={image} variant="outline" className="flex items-center gap-1">
                          🖼️ 이미지
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive touch-manipulation" 
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeImage(image); }}
                            onTouchStart={(e) => e.stopPropagation()}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Link URL Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    링크 URL 입력
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="링크 URL을 입력하세요"
                      value={newLink}
                      onChange={(e) => setNewLink(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
                      className="flex-1"
                    />
                    <Button 
                      size="sm" 
                      onClick={(e) => { e.preventDefault(); addLink(); }} 
                      onTouchStart={(e) => e.stopPropagation()}
                      disabled={!newLink.trim()}
                      type="button"
                      className="touch-manipulation"
                    >
                      추가
                    </Button>
                  </div>
                  {links.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {links.map((link) => (
                        <Badge key={link} variant="outline" className="flex items-center gap-1">
                          🔗 링크
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive touch-manipulation" 
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeLink(link); }}
                            onTouchStart={(e) => e.stopPropagation()}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-4 border-t border-muted/20">
                  <Button 
                    onClick={(e) => { e.preventDefault(); handleSubmit(); }} 
                    onTouchStart={(e) => e.stopPropagation()}
                    disabled={!content.trim() || isSubmitting}
                    type="button"
                    className="w-full bg-purple-600 hover:bg-purple-700 font-medium py-3 touch-manipulation"
                  >
                    {isSubmitting ? "게시 중..." : "🟣 게시하기"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}