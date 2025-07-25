import { Button } from "@/components/ui/button";
import { createSampleData } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Plus } from "lucide-react";

export function CreateSampleDataButton() {
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const handleCreateSampleData = async () => {
    setIsCreating(true);
    try {
      await createSampleData();
      toast({
        title: "더미 데이터 생성 완료",
        description: "폴더, 문서, 메모가 성공적으로 생성되었습니다.",
      });
    } catch (error) {
      console.error("Error creating sample data:", error);
      toast({
        title: "오류",
        description: "더미 데이터 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Button
      onClick={handleCreateSampleData}
      disabled={isCreating}
      variant="outline"
      className="w-full mb-4"
    >
      <Plus className="mr-2 h-4 w-4" />
      {isCreating ? "더미 데이터 생성 중..." : "더미 데이터 생성"}
    </Button>
  );
}