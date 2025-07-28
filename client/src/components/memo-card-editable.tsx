import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Hash, X, Edit, Trash2, ExternalLink, Image as ImageIcon, Bold, Italic, Underline } from "lucide-react";
import { updateMemo, deleteMemo } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import type { FirestoreMemo } from "@shared/schema";

interface MemoCardEditableProps {
  memo: FirestoreMemo;
  folderId: string;
  documentId: string;
  onMemoUpdated: () => void;
  onMemoDeleted: () => void;
}

export function MemoCardEditable({ memo, folderId, documentId, onMemoUpdated, onMemoDeleted }: MemoCardEditableProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(memo.title);
  const [editContent, setEditContent] = useState(memo.content);
  const [editTags, setEditTags] = useState<string[]>(memo.tags);
  const [newTag, setNewTag] = useState("");
  const [editType, setEditType] = useState<"비문학" | "현대시" | "현대산문" | "고전시" | "고전산문">(memo.type);
  const [editAuthor, setEditAuthor] = useState(memo.author || ""); // 작가 편집 필드 추가
  const [editImages, setEditImages] = useState<string[]>(memo.images);
  const [newImage, setNewImage] = useState("");
  const [editLinks, setEditLinks] = useState<string[]>(memo.links);
  const [newLink, setNewLink] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();
  
  // contentEditable ref 추가
  const editorRef = useRef<HTMLDivElement>(null);
  
  // contentEditable 내용을 동기화
  useEffect(() => {
    if (editorRef.current && isEditing) {
      // 편집 모드 진입 시 기존 메모 내용을 HTML로 정리하여 표시
      const cleanContent = (() => {
        // HTML 태그가 포함된 content를 텍스트만 추출하여 표시
        if (editContent.includes('<') && editContent.includes('>')) {
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = editContent;
          return tempDiv.textContent || tempDiv.innerText || editContent;
        }
        return editContent;
      })();
      
      if (editorRef.current.textContent !== cleanContent) {
        editorRef.current.textContent = cleanContent;
      }
    }
  }, [editContent, isEditing]);

  // 문학 작품 여부 확인
  const isLiteraryWork = editType !== "비문학";

  const startEditing = () => {
    setIsEditing(true);
    setEditTitle(memo.title);
    setEditContent(memo.content);
    setEditTags([...memo.tags]);
    setEditType(memo.type);
    setEditAuthor(memo.author || ""); // 작가 정보 초기화
    setEditImages([...memo.images]);
    setEditLinks([...memo.links]);
    
    // contentEditable div에 내용을 설정하기 위해 다음 렌더링 사이클에서 실행
    setTimeout(() => {
      if (editorRef.current) {
        // HTML 태그가 포함된 경우 텍스트만 추출
        const cleanContent = (() => {
          if (memo.content.includes('<') && memo.content.includes('>')) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = memo.content;
            return tempDiv.textContent || tempDiv.innerText || memo.content;
          }
          return memo.content;
        })();
        
        editorRef.current.textContent = cleanContent;
        editorRef.current.focus();
      }
    }, 100); // 약간 더 긴 지연시간으로 DOM 렌더링 완료 보장
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setNewTag("");
    setNewImage("");
    setNewLink("");
  };

  const addTag = () => {
    if (newTag.trim() && !editTags.includes(newTag.trim())) {
      setEditTags([...editTags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEditTags(editTags.filter(tag => tag !== tagToRemove));
  };

  const addImage = () => {
    if (newImage.trim() && !editImages.includes(newImage.trim())) {
      setEditImages([...editImages, newImage.trim()]);
      setNewImage("");
    }
  };

  const removeImage = (imageToRemove: string) => {
    setEditImages(editImages.filter(image => image !== imageToRemove));
  };

  const addLink = () => {
    if (newLink.trim() && !editLinks.includes(newLink.trim())) {
      setEditLinks([...editLinks, newLink.trim()]);
      setNewLink("");
    }
  };

  const removeLink = (linkToRemove: string) => {
    setEditLinks(editLinks.filter(link => link !== linkToRemove));
  };

  const handleUpdate = async () => {
    if (!editContent.trim()) {
      toast({
        title: "내용을 입력하세요",
        description: "메모 내용이 필요합니다.",
        variant: "destructive",
      });
      return;
    }

    setIsUpdating(true);
    try {
      // HTML 태그를 제거하고 텍스트만 저장
      const cleanContent = editorRef.current?.textContent || editorRef.current?.innerText || editContent;
      
      await updateMemo(folderId, documentId, memo.id, {
        title: editTitle.trim(),
        content: cleanContent.trim(),
        tags: editTags,
        type: editType,
        author: isLiteraryWork ? editAuthor.trim() : undefined, // 문학 작품인 경우에만 작가 정보 포함
        images: editImages,
        links: editLinks,
      });

      setIsEditing(false);
      
      onMemoUpdated();
      
      // 강제 리렌더링을 위해 컴포넌트 상태를 업데이트
      setEditTitle(editTitle);
      setEditContent(cleanContent.trim());
      setEditTags([...editTags]);
      setEditType(editType);
      setEditAuthor(isLiteraryWork ? editAuthor.trim() : "");
      setEditImages([...editImages]);
      setEditLinks([...editLinks]);
      
      toast({
        title: "메모가 수정되었습니다",
        description: "메모가 성공적으로 업데이트되었습니다.",
      });
    } catch (error) {
      console.error("Error updating memo:", error);
      toast({
        title: "오류",
        description: "메모 수정 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMemo(folderId, documentId, memo.id);
      onMemoDeleted();
      
      toast({
        title: "메모가 삭제되었습니다",
        description: "메모가 성공적으로 삭제되었습니다.",
      });
    } catch (error) {
      console.error("Error deleting memo:", error);
      toast({
        title: "오류",
        description: "메모 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <Card className="border-muted/40 shadow-sm">
        <CardContent className="p-6 space-y-4">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              제목
            </label>
            <Input
              placeholder="작품명 또는 소제목을 입력하세요"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="text-base"
            />
          </div>

          {/* Content Input with Rich Text Editor */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              내용
            </label>
            
            {/* Formatting Buttons */}
            <div className="flex items-center gap-1 mb-2 p-2 border border-input rounded-md bg-muted/30">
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
                        
                        // content state 업데이트
                        setEditContent(editorRef.current.textContent || editorRef.current.innerText || "");
                        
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
                        
                        setEditContent(editorRef.current.textContent || editorRef.current.innerText || "");
                        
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
                        
                        setEditContent(editorRef.current.textContent || editorRef.current.innerText || "");
                        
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
                // 텍스트만 상태로 저장
                setEditContent(target.textContent || target.innerText || "");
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
                // 블러 시 내용 동기화 (텍스트만)
                const target = e.target as HTMLDivElement;
                setEditContent(target.textContent || target.innerText || "");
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
            <Select value={editType} onValueChange={(value: any) => setEditType(value)}>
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

          {/* Author Input - Only show for literary works */}
          {isLiteraryWork && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                작가
              </label>
              <Input
                placeholder="작가명을 입력하세요"
                value={editAuthor}
                onChange={(e) => setEditAuthor(e.target.value)}
                className="text-base"
              />
            </div>
          )}

          {/* Hashtag Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              해시태그
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="태그를 입력하세요"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                className="flex-1"
              />
              <Button size="sm" onClick={addTag} disabled={!newTag.trim()}>
                추가
              </Button>
            </div>
            {editTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {editTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    {tag}
                    <X 
                      className="w-3 h-3 cursor-pointer hover:text-destructive" 
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Image Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              이미지 URL
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="이미지 URL을 입력하세요"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
                className="flex-1"
              />
              <Button size="sm" onClick={addImage} disabled={!newImage.trim()}>
                추가
              </Button>
            </div>
            {editImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {editImages.map((image) => (
                  <Badge key={image} variant="outline" className="flex items-center gap-1">
                    🖼️ 이미지
                    <X 
                      className="w-3 h-3 cursor-pointer hover:text-destructive" 
                      onClick={() => removeImage(image)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Link Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              링크 URL
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="링크 URL을 입력하세요"
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
                className="flex-1"
              />
              <Button size="sm" onClick={addLink} disabled={!newLink.trim()}>
                추가
              </Button>
            </div>
            {editLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {editLinks.map((link) => (
                  <Badge key={link} variant="outline" className="flex items-center gap-1">
                    🔗 링크
                    <X 
                      className="w-3 h-3 cursor-pointer hover:text-destructive" 
                      onClick={() => removeLink(link)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t border-muted/20">
            <Button 
              onClick={handleUpdate} 
              disabled={!editContent.trim() || isUpdating}
              className="flex-1"
            >
              {isUpdating ? "저장 중..." : "저장"}
            </Button>
            <Button 
              variant="outline" 
              onClick={cancelEditing}
              disabled={isUpdating}
            >
              취소
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-muted/40 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Header with Action Buttons */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                {memo.type}
              </Badge>
            </div>
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={startEditing}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
                    <AlertDialogDescription>
                      이 작업은 되돌릴 수 없습니다. 메모가 영구적으로 삭제됩니다.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      className="bg-destructive hover:bg-destructive/90"
                      disabled={isDeleting}
                    >
                      {isDeleting ? "삭제 중..." : "삭제"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Title and Author */}
          {memo.title && (
            <div>
              <h3 className="text-lg font-bold text-foreground leading-relaxed">
                {memo.title}
              </h3>
              {memo.author && (
                <p className="text-sm text-muted-foreground mt-1">{memo.author}</p>
              )}
            </div>
          )}

          {/* Content */}
          <div className="prose prose-sm max-w-none">
            <p className="text-foreground whitespace-pre-wrap leading-relaxed">
              {/* HTML 태그가 포함된 content를 텍스트로만 표시 */}
              {(() => {
                // HTML 태그가 포함되어 있다면 텍스트만 추출
                if (memo.content.includes('<') && memo.content.includes('>')) {
                  const tempDiv = document.createElement('div');
                  tempDiv.innerHTML = memo.content;
                  return tempDiv.textContent || tempDiv.innerText || memo.content;
                }
                return memo.content;
              })()}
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
                <ImageIcon className="w-4 h-4 mr-1" />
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
                      <ImageIcon className="w-8 h-8 text-muted-foreground" />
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
                <ExternalLink className="w-4 h-4 mr-1" />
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
      </CardContent>
    </Card>
  );
}