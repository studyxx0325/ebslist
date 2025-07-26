import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Plus, Folder, File, ChevronRight, Moon, Sun, X, Trash2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useTheme } from "./theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useFolders, useAllDocuments } from "@/hooks/useFirestore";
import { createFolder, deleteFolder, createDocument, deleteDocument } from "@/lib/firestore";

interface SidebarFirestoreProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDocument: string | null;
  onDocumentSelect: (documentId: string, documentName: string, folderId: string) => void;
  onDocumentDeleted: () => void;
}

export function SidebarFirestore({ 
  isOpen, 
  onClose, 
  selectedDocument, 
  onDocumentSelect, 
  onDocumentDeleted 
}: SidebarFirestoreProps) {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [newFolderName, setNewFolderName] = useState("");
  const [newDocumentName, setNewDocumentName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [documentDialogOpen, setDocumentDialogOpen] = useState(false);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [isCreatingDocument, setIsCreatingDocument] = useState(false);
  const [isDeletingFolder, setIsDeletingFolder] = useState<string | null>(null);
  const [isDeletingDocument, setIsDeletingDocument] = useState<string | null>(null);

  const { folders, loading: foldersLoading } = useFolders();
  const { documentsMap, loading: documentsLoading } = useAllDocuments();

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    
    setIsCreatingFolder(true);
    try {
      await createFolder(newFolderName.trim());
      setNewFolderName("");
      toast({
        title: "폴더가 생성되었습니다",
        description: `"${newFolderName}" 폴더가 성공적으로 생성되었습니다.`,
      });
    } catch (error) {
      console.error("Error creating folder:", error);
      toast({
        title: "오류",
        description: "폴더 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const handleCreateDocument = async () => {
    if (!newDocumentName.trim() || !selectedFolderId) return;
    
    setIsCreatingDocument(true);
    try {
      await createDocument(selectedFolderId, newDocumentName.trim());
      
      // Reset form and close dialog
      setNewDocumentName("");
      setSelectedFolderId(null);
      setDocumentDialogOpen(false);
      
      toast({
        title: "문서가 생성되었습니다",
        description: `"${newDocumentName.trim()}" 문서가 성공적으로 생성되었습니다.`,
      });
    } catch (error) {
      console.error("Error creating document:", error);
      toast({
        title: "오류",
        description: "문서 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingDocument(false);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    setIsDeletingFolder(folderId);
    try {
      await deleteFolder(folderId);
      toast({
        title: "폴더가 삭제되었습니다",
        description: "폴더와 모든 하위 문서가 삭제되었습니다.",
      });
    } catch (error) {
      console.error("Error deleting folder:", error);
      toast({
        title: "오류",
        description: "폴더 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsDeletingFolder(null);
    }
  };

  const handleDeleteDocument = async (folderId: string, documentId: string) => {
    setIsDeletingDocument(documentId);
    try {
      await deleteDocument(folderId, documentId);
      onDocumentDeleted();
      toast({
        title: "문서가 삭제되었습니다",
        description: "문서와 모든 메모가 삭제되었습니다.",
      });
    } catch (error) {
      console.error("Error deleting document:", error);
      toast({
        title: "오류",
        description: "문서 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsDeletingDocument(null);
    }
  };

  const getColorForFolder = (folderId: string, index: number) => {
    const colors = [
      "bg-amber-500",
      "bg-blue-500", 
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500", 
      "bg-indigo-500"
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="fixed inset-0 z-40 flex lg:static lg:inset-auto lg:flex-none">
      {/* Mobile overlay */}
      <motion.div
        className="fixed inset-0 bg-black/50 lg:hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpen ? 1 : 0 }}
        style={{ 
          pointerEvents: "auto",
          touchAction: "manipulation",
          zIndex: 40,
          display: isOpen ? "block" : "none"
        }}
        onClick={onClose}
        onTouchStart={(e) => e.stopPropagation()}
      />

      {/* Sidebar */}
      <motion.aside
        className="fixed z-50 w-80 h-full bg-background border-r border-border sidebar-mobile touch-manipulation"
        initial={{ x: -320 }}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ 
          type: "spring", 
          damping: 30, 
          stiffness: 300,
          mass: 0.8
        }}
        style={{
          pointerEvents: "auto",
          touchAction: "manipulation"
        }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-8 border-b border-border">
            <Button
              variant="ghost"
              className="text-2xl font-bold flex items-center text-foreground p-0 h-auto hover:bg-transparent hover:text-primary transition-colors duration-200"
              onClick={() => {
                setLocation("/");
                onClose();
              }}
            >
              <BookOpen className="mr-3 text-primary" size={24} />
              EBS 연계
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="modern-button touch-manipulation"
              onClick={(e) => { e.preventDefault(); onClose(); }}
              onTouchStart={(e) => e.stopPropagation()}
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
                    onClick={handleCreateFolder}
                    disabled={!newFolderName.trim() || isCreatingFolder}
                    className="w-full"
                  >
                    {isCreatingFolder ? "생성 중..." : "폴더 생성"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Folder Tree */}
            <div className="space-y-3">
              {foldersLoading ? (
                <div className="text-center text-muted-foreground py-8">
                  폴더를 불러오는 중...
                </div>
              ) : folders.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  아직 폴더가 없습니다.<br />
                  새 폴더를 만들어보세요.
                </div>
              ) : (
                folders.map((folder, index) => (
                  <div key={folder.id} className="folder-item group">
                    <div className="flex items-center">
                      <Button
                        variant="ghost"
                        className="flex-1 justify-start p-4 h-auto text-base rounded-xl hover:bg-muted transition-all duration-200 touch-manipulation"
                        onClick={(e) => { e.preventDefault(); toggleFolder(folder.id); }}
                        onTouchStart={(e) => e.stopPropagation()}
                      >
                        <ChevronRight
                          size={18}
                          className={`mr-3 transition-transform duration-200 ${
                            expandedFolders.has(folder.id) ? "rotate-90" : ""
                          }`}
                        />
                        <div className={`w-4 h-4 rounded-full mr-3 ${getColorForFolder(folder.id, index)}`}></div>
                        <span className="font-medium text-foreground">{folder.name}</span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          {documentsMap[folder.id]?.length || 0}개
                        </span>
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
                              {documentsMap[folder.id] && documentsMap[folder.id].length > 0 && (
                                <span className="block mt-2 font-medium text-destructive">
                                  이 폴더 안의 모든 문서도 함께 삭제됩니다.
                                </span>
                              )}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>취소</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteFolder(folder.id)}
                              className="bg-destructive hover:bg-destructive/90"
                              disabled={isDeletingFolder === folder.id}
                            >
                              {isDeletingFolder === folder.id ? "삭제 중..." : "삭제"}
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
                        <Dialog open={documentDialogOpen && selectedFolderId === folder.id} onOpenChange={(open) => {
                          setDocumentDialogOpen(open);
                          if (!open) {
                            setSelectedFolderId(null);
                            setNewDocumentName("");
                          }
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full justify-start text-sm text-muted-foreground hover:text-primary py-2 px-3 rounded-lg"
                              onClick={() => {
                                setSelectedFolderId(folder.id);
                                setDocumentDialogOpen(true);
                              }}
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
                                onClick={handleCreateDocument}
                                disabled={!newDocumentName.trim() || isCreatingDocument}
                                className="w-full"
                              >
                                {isCreatingDocument ? "생성 중..." : "문서 생성"}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>

                        {/* Documents */}
                        {(documentsMap[folder.id] || []).map((document) => (
                          <div key={document.id} className="flex items-center group">
                            <Button
                              variant="ghost"
                              size="sm"
                              className={`flex-1 justify-start text-sm py-2.5 px-3 rounded-lg transition-all duration-200 touch-manipulation ${
                                selectedDocument === document.id
                                  ? "bg-primary/10 text-primary font-medium"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                setLocation(`/memos/${folder.id}/${document.id}`);
                                onDocumentSelect(document.id, document.name, folder.id);
                              }}
                              onTouchStart={(e) => e.stopPropagation()}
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
                                    onClick={() => handleDeleteDocument(folder.id, document.id)}
                                    className="bg-destructive hover:bg-destructive/90"
                                    disabled={isDeletingDocument === document.id}
                                  >
                                    {isDeletingDocument === document.id ? "삭제 중..." : "삭제"}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer with theme toggle */}
          <div className="p-6 border-t border-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-full justify-start text-sm"
            >
              {theme === "dark" ? <Sun size={16} className="mr-2" /> : <Moon size={16} className="mr-2" />}
              {theme === "dark" ? "라이트 모드" : "다크 모드"}
            </Button>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}