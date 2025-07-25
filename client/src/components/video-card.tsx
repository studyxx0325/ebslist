import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, ExternalLink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteVideo } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import type { FirestoreVideo } from "@shared/schema";

interface VideoCardProps {
  video: FirestoreVideo;
  onDelete?: () => void;
}

export function VideoCard({ video, onDelete }: VideoCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteVideo(video.id);
      toast({
        title: "영상이 삭제되었습니다",
        description: "관련 영상이 성공적으로 제거되었습니다.",
      });
      onDelete?.();
    } catch (error) {
      console.error("Error deleting video:", error);
      toast({
        title: "삭제 실패",
        description: "영상 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleVideoClick = () => {
    window.open(video.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="group relative bg-muted/30 rounded-xl p-4 hover:bg-muted/50 transition-all duration-200">
      {/* Thumbnail */}
      <div 
        className="relative w-full h-32 bg-muted rounded-lg overflow-hidden cursor-pointer mb-3"
        onClick={handleVideoClick}
      >
        {!imageError ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            영상 로드 실패
          </div>
        )}
        
        {/* Play icon overlay */}
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <ExternalLink className="h-8 w-8 text-white" />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-2">
        <h3 
          className="font-medium text-foreground line-clamp-2 cursor-pointer hover:text-primary transition-colors"
          onClick={handleVideoClick}
        >
          {video.title}
        </h3>
        
        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {video.tags && video.tags.length > 0 ? (
            <>
              {video.tags.slice(0, 3).map((tag, index) => (
                <Badge key={`${tag}-${index}`} variant="secondary" className="text-xs px-2 py-1">
                  #{tag}
                </Badge>
              ))}
              {video.tags.length > 3 && (
                <span className="text-xs text-muted-foreground">+{video.tags.length - 3}개 더</span>
              )}
            </>
          ) : (
            <span className="text-xs text-muted-foreground">태그 없음</span>
          )}
        </div>
      </div>

      {/* Delete button */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-muted-foreground hover:text-destructive bg-background/80 hover:bg-background"
          >
            <Trash2 size={14} />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>영상을 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              이 작업은 되돌릴 수 없습니다. 관련 영상이 목록에서 영구적으로 제거됩니다.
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
  );
}