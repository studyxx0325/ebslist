import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { VideoCard } from "./video-card";
import { VideoForm } from "./video-form";
import { useVideos } from "@/hooks/useFirestore";
import type { FirestoreVideo } from "@shared/schema";

interface VideosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VideosModal({ isOpen, onClose }: VideosModalProps) {
  const [showForm, setShowForm] = useState(false);
  const { videos, loading } = useVideos();

  const handleFormSubmit = () => {
    setShowForm(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-4xl max-h-[90vh] radix-dialog-content mobile-touch-fix"
        style={{
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'auto',
          overscrollBehavior: 'contain'
        }}
      >
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center justify-between pr-8">
            전체 관련 영상
            <Button
              onClick={() => setShowForm(!showForm)}
              size="sm"
              variant={showForm ? "outline" : "default"}
              className="mr-2"
            >
              <Plus size={16} className="mr-1" />
              {showForm ? "취소" : "추가하기"}
            </Button>
          </DialogTitle>
          <DialogDescription>
            등록된 모든 관련 영상을 확인하고 관리할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        <div 
          className="flex-1 overflow-y-auto mobile-touch-fix" 
          style={{ 
            WebkitOverflowScrolling: 'touch', 
            touchAction: 'pan-y',
            overscrollBehavior: 'contain',
            minHeight: '200px',
            maxHeight: 'calc(90vh - 120px)'
          }}
        >
          {showForm && (
            <div className="mb-6 p-4 bg-muted/30 rounded-lg">
              <VideoForm 
                onSubmit={handleFormSubmit}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}

          {loading ? (
            <div className="text-center text-muted-foreground py-8">
              영상을 불러오는 중...
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              등록된 관련 영상이 없습니다.<br />
              새 영상을 추가해보세요.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}