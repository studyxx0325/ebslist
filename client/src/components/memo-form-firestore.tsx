import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { User, Image, Calendar, Link, Hash, X } from "lucide-react";
import { createMemo } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

interface MemoFormFirestoreProps {
  folderId: string;
  documentId: string;
  onMemoCreated: () => void;
}

export function MemoFormFirestore({ folderId, documentId, onMemoCreated }: MemoFormFirestoreProps) {
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [type, setType] = useState<"비문학" | "현대시" | "현대산문" | "고전시" | "고전산문">("비문학");
  const [images, setImages] = useState<string[]>([]);
  const [newImage, setNewImage] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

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
      await createMemo(folderId, documentId, {
        title: "",
        content: content.trim(),
        tags,
        type,
        images,
        links,
      });

      // Reset form
      setContent("");
      setTags([]);
      setType("비문학");
      setImages([]);
      setLinks([]);
      
      onMemoCreated();
      
      toast({
        title: "메모가 생성되었습니다",
        description: "새로운 메모가 성공적으로 추가되었습니다.",
      });
    } catch (error) {
      console.error("Error creating memo:", error);
      toast({
        title: "오류",
        description: "메모 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <Card className="mb-6 border-muted/40 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          {/* Profile Icon */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
          </div>

          <div className="flex-1 space-y-4">
            {/* Content Input */}
            <Textarea
              placeholder="메모를 작성하세요..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyPress}
              className="min-h-[120px] text-base border-none shadow-none resize-none focus:ring-0 placeholder:text-muted-foreground/60"
              style={{ outline: "none", boxShadow: "none" }}
            />

            {/* Type Selection */}
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Select value={type} onValueChange={(value: any) => setType(value)}>
                <SelectTrigger className="w-48">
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

            {/* Tags Section */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Hash className="w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="태그/키워드 추가"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  className="flex-1"
                />
                <Button size="sm" onClick={addTag} disabled={!newTag.trim()}>
                  추가
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      #{tag}
                      <X 
                        className="w-3 h-3 cursor-pointer hover:text-destructive" 
                        onClick={() => removeTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Images Section */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Image className="w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="이미지 URL 추가"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
                  className="flex-1"
                />
                <Button size="sm" onClick={addImage} disabled={!newImage.trim()}>
                  추가
                </Button>
              </div>
              {images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {images.map((image) => (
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

            {/* Links Section */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Link className="w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="링크 URL 추가"
                  value={newLink}
                  onChange={(e) => setNewLink(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
                  className="flex-1"
                />
                <Button size="sm" onClick={addLink} disabled={!newLink.trim()}>
                  추가
                </Button>
              </div>
              {links.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {links.map((link) => (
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
            <div className="flex justify-between items-center pt-4 border-t border-muted/20">
              <div className="text-sm text-muted-foreground">
                {content.length > 0 && `${content.length}자`}
              </div>
              <Button 
                onClick={handleSubmit} 
                disabled={!content.trim() || isSubmitting}
                className="bg-primary hover:bg-primary/90 font-medium px-6"
              >
                {isSubmitting ? "게시 중..." : "게시하기"}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}