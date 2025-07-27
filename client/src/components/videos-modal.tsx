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
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden mobile-touch-fix">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            전체 관련 영상
            <Button
              onClick={() => setShowForm(!showForm)}
              size="sm"
              variant={showForm ? "outline" : "default"}
            >
              <Plus size={16} className="mr-1" />
              {showForm ? "취소" : "추가하기"}
            </Button>
          </DialogTitle>
          <DialogDescription>
            등록된 모든 관련 영상을 확인하고 관리할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto mobile-touch-fix" style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}>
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