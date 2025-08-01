import { useState, useRef, useEffect } from "react";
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
  const editorRef = useRef<HTMLDivElement>(null);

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

  // contentEditable 초기화
  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = "";
    }
  }, []);

  const handleSubmit = async () => {
    const htmlContent = editorRef.current?.innerHTML?.trim() || "";
    if (!htmlContent && !content.trim()) {
      toast({
        title: "내용을 입력하세요",
        description: "메모 내용이 필요합니다.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // HTML 서식을 포함한 content를 그대로 저장
      const finalContent = htmlContent || content;
      
      const memoData: any = {
        title: title.trim(),
        content: finalContent.trim(),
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
      setNewTag("");
      setType("비문학");
      setAuthor("");
      setImages([]);
      setNewImage("");
      setLinks([]);
      setNewLink("");
      setIsOpen(false);
      
      // contentEditable 초기화
      if (editorRef.current) {
        editorRef.current.innerHTML = "";
      }
      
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
        게시하기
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
                        if (editorRef.current) {
                          const selection = window.getSelection();
                          if (selection && selection.rangeCount > 0) {
                            const range = selection.getRangeAt(0);
                            const selectedText = range.toString();
                            
                            if (selectedText) {
                              // 선택된 텍스트의 부모 요소들을 확인하여 Bold 태그가 있는지 검사
                              let currentNode = range.startContainer;
                              let hasBold = false;
                              let boldElement = null;
                              
                              // 텍스트 노드인 경우 부모 요소부터 시작
                              if (currentNode.nodeType === Node.TEXT_NODE) {
                                currentNode = currentNode.parentNode;
                              }
                              
                              // 상위 요소들을 탐색하여 STRONG 태그 찾기
                              while (currentNode && currentNode !== editorRef.current) {
                                if (currentNode.nodeName === 'STRONG') {
                                  hasBold = true;
                                  boldElement = currentNode as HTMLElement;
                                  break;
                                }
                                currentNode = currentNode.parentNode as Node | null;
                              }
                              
                              if (hasBold && boldElement) {
                                // Bold 해제 - 내용만 추출하여 대체
                                const fragment = document.createDocumentFragment();
                                while (boldElement.firstChild) {
                                  fragment.appendChild(boldElement.firstChild);
                                }
                                boldElement.parentNode?.replaceChild(fragment, boldElement);
                              } else {
                                // Bold 적용
                                const strongElement = document.createElement('strong');
                                try {
                                  range.surroundContents(strongElement);
                                } catch (e) {
                                  strongElement.textContent = selectedText;
                                  range.deleteContents();
                                  range.insertNode(strongElement);
                                }
                              }
                              
                              setContent(editorRef.current.innerHTML || "");
                              
                              // 포커스 복원
                              setTimeout(() => {
                                if (editorRef.current) {
                                  editorRef.current.focus();
                                }
                              }, 0);
                            }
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
                        if (editorRef.current) {
                          const selection = window.getSelection();
                          if (selection && selection.rangeCount > 0) {
                            const range = selection.getRangeAt(0);
                            const selectedText = range.toString();
                            
                            if (selectedText) {
                              // 선택된 텍스트의 부모 요소들을 확인하여 Italic 태그가 있는지 검사
                              let currentNode = range.startContainer;
                              let hasItalic = false;
                              let italicElement = null;
                              
                              // 텍스트 노드인 경우 부모 요소부터 시작
                              if (currentNode.nodeType === Node.TEXT_NODE) {
                                currentNode = currentNode.parentNode;
                              }
                              
                              // 상위 요소들을 탐색하여 EM 태그 찾기
                              while (currentNode && currentNode !== editorRef.current) {
                                if (currentNode.nodeName === 'EM') {
                                  hasItalic = true;
                                  italicElement = currentNode as HTMLElement;
                                  break;
                                }
                                currentNode = currentNode.parentNode as Node | null;
                              }
                              
                              if (hasItalic && italicElement) {
                                // Italic 해제 - 내용만 추출하여 대체
                                const fragment = document.createDocumentFragment();
                                while (italicElement.firstChild) {
                                  fragment.appendChild(italicElement.firstChild);
                                }
                                italicElement.parentNode?.replaceChild(fragment, italicElement);
                              } else {
                                // Italic 적용
                                const emElement = document.createElement('em');
                                try {
                                  range.surroundContents(emElement);
                                } catch (e) {
                                  emElement.textContent = selectedText;
                                  range.deleteContents();
                                  range.insertNode(emElement);
                                }
                              }
                              
                              setContent(editorRef.current.innerHTML || "");
                              
                              // 포커스 복원
                              setTimeout(() => {
                                if (editorRef.current) {
                                  editorRef.current.focus();
                                }
                              }, 0);
                            }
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
                        if (editorRef.current) {
                          const selection = window.getSelection();
                          if (selection && selection.rangeCount > 0) {
                            const range = selection.getRangeAt(0);
                            const selectedText = range.toString();
                            
                            if (selectedText) {
                              // 선택된 텍스트의 부모 요소들을 확인하여 Underline 태그가 있는지 검사
                              let currentNode = range.startContainer;
                              let hasUnderline = false;
                              let underlineElement = null;
                              
                              // 텍스트 노드인 경우 부모 요소부터 시작
                              if (currentNode.nodeType === Node.TEXT_NODE) {
                                currentNode = currentNode.parentNode;
                              }
                              
                              // 상위 요소들을 탐색하여 U 태그 찾기
                              while (currentNode && currentNode !== editorRef.current) {
                                if (currentNode.nodeName === 'U') {
                                  hasUnderline = true;
                                  underlineElement = currentNode as HTMLElement;
                                  break;
                                }
                                currentNode = currentNode.parentNode as Node | null;
                              }
                              
                              if (hasUnderline && underlineElement) {
                                // Underline 해제 - 내용만 추출하여 대체
                                const fragment = document.createDocumentFragment();
                                while (underlineElement.firstChild) {
                                  fragment.appendChild(underlineElement.firstChild);
                                }
                                underlineElement.parentNode?.replaceChild(fragment, underlineElement);
                              } else {
                                // Underline 적용
                                const uElement = document.createElement('u');
                                try {
                                  range.surroundContents(uElement);
                                } catch (e) {
                                  uElement.textContent = selectedText;
                                  range.deleteContents();
                                  range.insertNode(uElement);
                                }
                              }
                              
                              setContent(editorRef.current.innerHTML || "");
                              
                              // 포커스 복원
                              setTimeout(() => {
                                if (editorRef.current) {
                                  editorRef.current.focus();
                                }
                              }, 0);
                            }
                          }
                        }
                      }}
                      className="px-3 py-1 h-8 touch-manipulation"
                      title="밑줄 (Underline)"
                    >
                      <Underline className="w-3 h-3" />
                    </Button>
                  </div>
                  
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning={true}
                    onInput={(e) => {
                      const target = e.target as HTMLDivElement;
                      // 상태와 DOM을 분리하여 무한루프 방지
                      const newContent = target.innerHTML || "";
                      if (newContent !== content) {
                        setContent(newContent);
                      }
                    }}
                    onPaste={(e) => {
                      e.preventDefault();
                      // HTML 태그 제거하고 텍스트만 추출
                      const html = e.clipboardData.getData('text/html');
                      const plain = e.clipboardData.getData('text/plain');
                      
                      let cleanText = plain;
                      if (html && !plain) {
                        // HTML이 있고 plain text가 없는 경우, HTML에서 텍스트만 추출
                        const tempDiv = document.createElement('div');
                        tempDiv.innerHTML = html;
                        cleanText = tempDiv.textContent || tempDiv.innerText || '';
                      }
                      
                      // 순수 텍스트만 삽입
                      document.execCommand('insertText', false, cleanText);
                    }}
                    onKeyDown={(e) => {
                      // Enter 키 처리 - 줄바꿈 허용
                      if (e.key === 'Enter') {
                        // Shift+Enter는 줄바꿈, Enter만 누르면 기본 동작
                        if (!e.shiftKey) {
                          // 기본 줄바꿈 동작 허용
                          return;
                        }
                      }
                      
                      // 다른 키 이벤트는 정상 처리
                      e.stopPropagation();
                    }}
                    onFocus={(e) => {
                      // 포커스 시 이벤트 버블링 방지
                      e.stopPropagation();
                    }}
                    onBlur={(e) => {
                      // 블러 시 최종 동기화
                      const target = e.target as HTMLDivElement;
                      setContent(target.innerHTML || "");
                    }}
                    onClick={(e) => {
                      // 클릭 시 포커스 유지
                      e.stopPropagation();
                      if (editorRef.current) {
                        editorRef.current.focus();
                      }
                    }}
                    className="min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 touch-manipulation"
                    style={{
                      minHeight: '200px',
                      maxHeight: '400px',
                      overflowY: 'auto',
                      wordWrap: 'break-word',
                      whiteSpace: 'pre-wrap'
                    }}
                    data-placeholder="메모 내용을 입력하세요..."
                    tabIndex={0}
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
                    {isSubmitting ? "게시 중..." : "게시하기"}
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