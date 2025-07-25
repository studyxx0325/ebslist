import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Folder, File, ChevronRight, Moon, Sun, X, Trash2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useTheme } from "./theme-provider";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Folder as FolderType, Document as DocumentType } from "@shared/schema";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDocument: number | null;
  onDocumentSelect: (documentId: number, documentName: string) => void;
  onDocumentDeleted: () => void;
}

export function Sidebar({ isOpen, onClose, selectedDocument, onDocumentSelect, onDocumentDeleted }: SidebarProps) {
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());
  const [newFolderName, setNewFolderName] = useState("");
  const [newDocumentName, setNewDocumentName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null);

  const { data: folders = [] } = useQuery<FolderType[]>({
    queryKey: ["/api/folders"],
  });

  const { data: documents = {} } = useQuery<Record<number, DocumentType[]>>({
    queryKey: ["/api/documents"],
    queryFn: async () => {
      const result: Record<number, DocumentType[]> = {};
      for (const folder of folders) {
        const response = await fetch(`/api/folders/${folder.id}/documents`);
        const docs = await response.json();
        result[folder.id] = Array.isArray(docs) ? docs : [];
      }
      return result;
    },
    enabled: folders.length > 0,
  });

  const createFolderMutation = useMutation({
    mutationFn: async (name: string) => {
      const colors = ["amber", "blue", "green", "purple", "pink", "indigo"];
      const color = colors[Math.floor(Math.random() * colors.length)];
      return apiRequest("POST", "/api/folders", { name, color });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      setNewFolderName("");
    },
  });

  const createDocumentMutation = useMutation({
    mutationFn: async ({ name, folderId }: { name: string; folderId: number }) => {
      return apiRequest("POST", "/api/documents", { name, folderId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      setNewDocumentName("");
      setSelectedFolderId(null);
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async (folderId: number) => {
      return apiRequest("DELETE", `/api/folders/${folderId}`);
    },
    onSuccess: (_, folderId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      
      // Check if any documents in the deleted folder were selected
      const folderDocuments = documents[folderId] || [];
      const wasSelectedDocumentDeleted = folderDocuments.some(doc => doc.id === selectedDocument);
      
      if (wasSelectedDocumentDeleted) {
        onDocumentDeleted();
      }
      
      toast({
        title: "폴더가 삭제되었습니다",
        description: "폴더와 그 안의 모든 문서가 삭제되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "삭제 실패",
        description: "폴더 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: number) => {
      return apiRequest("DELETE", `/api/documents/${documentId}`);
    },
    onSuccess: (_, documentId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      
      if (selectedDocument === documentId) {
        onDocumentDeleted();
      }
      
      toast({
        title: "문서가 삭제되었습니다",
        description: "문서와 그 안의 모든 메모가 삭제되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "삭제 실패",
        description: "문서 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const toggleFolder = (folderId: number) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const getFolderColor = (color: string) => {
    const colors = {
      amber: "text-amber-500",
      blue: "text-blue-500",
      green: "text-green-500",
      purple: "text-purple-500",
      pink: "text-pink-500",
      indigo: "text-indigo-500",
    };
    return colors[color as keyof typeof colors] || "text-blue-500";
  };

  return (
    <>
      {/* Overlay */}
      <motion.div
        className="fixed inset-0 bg-black/60 z-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpen ? 1 : 0 }}
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
        onClick={onClose}
      />

      {/* Sidebar */}
      <motion.aside
        className="fixed z-50 w-80 h-full bg-background border-r border-border"
        initial={{ x: -320 }}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ 
          type: "spring", 
          damping: 30, 
          stiffness: 300,
          mass: 0.8
        }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-8 border-b border-border">
            <h1 
              className="text-2xl font-bold flex items-center text-foreground cursor-pointer hover:opacity-80 transition-opacity duration-200"
              onClick={() => {
                setLocation("/");
                onDocumentDeleted(); // Reset selected document when going to dashboard
                onClose(); // Close sidebar on mobile
              }}
            >
              <BookOpen className="mr-3 text-primary" size={24} />
              문학작품 분석
            </h1>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden modern-button"
              onClick={onClose}
            >
              <X size={18} />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Create Folder Button */}
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full mb-6 modern-button justify-center text-base py-3" variant="outline">
                  <Plus size={18} className="mr-3" />
                  새 폴더 만들기
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>새 폴더 만들기</DialogTitle>
                  <DialogDescription>
                    새로운 폴더를 생성하여 문서를 정리하세요.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="폴더 이름을 입력하세요"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                  />
                  <Button
                    onClick={() => createFolderMutation.mutate(newFolderName)}
                    disabled={!newFolderName.trim() || createFolderMutation.isPending}
                    className="w-full"
                  >
                    {createFolderMutation.isPending ? "생성 중..." : "폴더 생성"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Folder Tree */}
            <div className="space-y-3">
              {folders.map((folder) => (
                <div key={folder.id} className="folder-item group">
                  <div className="flex items-center">
                    <Button
                      variant="ghost"
                      className="flex-1 justify-start p-4 h-auto text-base rounded-xl hover:bg-muted transition-all duration-200"
                      onClick={() => toggleFolder(folder.id)}
                    >
                      <ChevronRight
                        size={18}
                        className={`mr-3 transition-transform duration-200 ${
                          expandedFolders.has(folder.id) ? "rotate-90" : ""
                        }`}
                      />
                      <Folder size={18} className={`mr-3 ${getFolderColor(folder.color)}`} />
                      <span className="font-medium">{folder.name}</span>
                    </Button>
                    
                    {/* Delete Folder Button */}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-muted-foreground hover:text-destructive rounded-lg"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
                          <AlertDialogDescription>
                            이 작업은 되돌릴 수 없습니다.
                            {documents[folder.id] && documents[folder.id].length > 0 && (
                              <span className="block mt-2 font-medium text-destructive">
                                이 폴더 안의 모든 문서도 함께 삭제됩니다.
                              </span>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>취소</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteFolderMutation.mutate(folder.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            삭제
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>

                  {expandedFolders.has(folder.id) && (
                    <motion.div
                      className="ml-8 mt-3 space-y-2"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {/* Add Document Button */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-sm text-muted-foreground hover:text-primary py-2 px-3 rounded-lg"
                            onClick={() => setSelectedFolderId(folder.id)}
                          >
                            <Plus size={14} className="mr-2" />
                            새 문서 추가
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>새 문서 만들기</DialogTitle>
                            <DialogDescription>
                              새로운 문서를 생성하여 메모를 작성하세요.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Input
                              placeholder="문서 이름을 입력하세요"
                              value={newDocumentName}
                              onChange={(e) => setNewDocumentName(e.target.value)}
                            />
                            <Button
                              onClick={() =>
                                selectedFolderId &&
                                createDocumentMutation.mutate({
                                  name: newDocumentName,
                                  folderId: selectedFolderId,
                                })
                              }
                              disabled={!newDocumentName.trim() || createDocumentMutation.isPending}
                              className="w-full"
                            >
                              {createDocumentMutation.isPending ? "생성 중..." : "문서 생성"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* Documents */}
                      {(documents[folder.id] || []).map((document) => (
                        <div key={document.id} className="flex items-center group">
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`flex-1 justify-start text-sm py-2.5 px-3 rounded-lg transition-all duration-200 ${
                              selectedDocument === document.id
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                            }`}
                            onClick={() => onDocumentSelect(document.id, document.name)}
                          >
                            <File size={14} className="mr-2" />
                            {document.name}
                          </Button>
                          
                          {/* Delete Document Button */}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-muted-foreground hover:text-destructive rounded-lg"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Trash2 size={12} />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  이 작업은 되돌릴 수 없습니다.
                                  <span className="block mt-2 font-medium text-destructive">
                                    이 문서 안의 모든 메모도 함께 삭제됩니다.
                                  </span>
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>취소</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteDocumentMutation.mutate(document.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  삭제
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="p-6 border-t border-border">
            <Button
              variant="outline"
              className="w-full modern-button justify-center text-base py-3"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <>
                  <Sun size={18} className="mr-3" />
                  라이트 모드
                </>
              ) : (
                <>
                  <Moon size={18} className="mr-3" />
                  다크 모드
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
