import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { createVideo, extractYouTubeVideoId, getYouTubeThumbnail, getYouTubeTitle } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

interface VideoFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
}

export function VideoForm({ onSubmit, onCancel }: VideoFormProps) {
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const addTag = () => {
    const trimmedTag = tagInput.trim();
    console.log("Adding tag:", trimmedTag, "Current tags:", tags);
    if (trimmedTag && !tags.includes(trimmedTag)) {
      const newTags = [...tags, trimmedTag];
      setTags(newTags);
      setTagInput("");
      console.log("Tags after adding:", newTags);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast({
        title: "URL이 필요합니다",
        description: "YouTube 영상 URL을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    const videoId = extractYouTubeVideoId(url);
    if (!videoId) {
      toast({
        title: "올바르지 않은 URL",
        description: "유효한 YouTube URL을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const title = await getYouTubeTitle(url);
      const thumbnail = getYouTubeThumbnail(videoId);
      
      console.log("Creating video with:", { url, title, thumbnail, tags });
      console.log("Tags array length:", tags.length);
      console.log("Tags array content:", tags);
      await createVideo(url, title, thumbnail, tags);
      
      toast({
        title: "영상이 추가되었습니다",
        description: "관련 영상이 성공적으로 등록되었습니다.",
      });

      // Reset form
      setUrl("");
      setTags([]);
      setTagInput("");
      
      onSubmit?.();
    } catch (error) {
      console.error("Error adding video:", error);
      toast({
        title: "추가 실패",
        description: "영상 추가 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* URL Input */}
      <div className="space-y-2">
        <Label htmlFor="video-url">YouTube 영상 URL</Label>
        <Input
          id="video-url"
          type="url"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Tags Input */}
      <div className="space-y-2">
        <Label htmlFor="tags-input">해시태그</Label>
        <div className="flex gap-2">
          <Input
            id="tags-input"
            type="text"
            placeholder="태그를 입력하고 Enter를 누르세요"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button type="button" onClick={addTag} size="icon" variant="outline">
            <Plus size={16} />
          </Button>
        </div>
        
        {/* Tags Display */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map((tag, index) => (
              <Badge key={`${tag}-${index}`} variant="secondary" className="flex items-center gap-1">
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-destructive"
                >
                  <X size={12} />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? "추가 중..." : "영상 추가"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            취소
          </Button>
        )}
      </div>
    </form>
  );
}