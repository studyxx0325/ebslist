import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Folder, File, ChevronRight, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTheme } from "./theme-provider";
import { apiRequest } from "@/lib/queryClient";
import type { Folder as FolderType, Document as DocumentType } from "@shared/schema";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDocument: number | null;
  onDocumentSelect: (documentId: number, documentName: string) => void;
}

export function Sidebar({ isOpen, onClose, selectedDocument, onDocumentSelect }: SidebarProps) {
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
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
        result[folder.id] = await response.json();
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
        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpen ? 1 : 0 }}
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
        onClick={onClose}
      />

      {/* Sidebar */}
      <motion.aside
        className="sidebar-slide fixed lg:relative z-50 lg:z-auto w-80 h-full modern-card border-r border-border rounded-none lg:rounded-r-3xl"
        initial={{ x: -320 }}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-8 border-b border-border">
            <h1 className="text-2xl font-bold flex items-center text-foreground">
              <File className="mr-3 text-primary" size={24} />
              메모정리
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
                <div key={folder.id} className="folder-item">
                  <Button
                    variant="ghost"
                    className="w-full justify-start p-4 h-auto text-base rounded-xl hover:bg-muted transition-all duration-200"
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
                      {documents[folder.id]?.map((document) => (
                        <Button
                          key={document.id}
                          variant="ghost"
                          size="sm"
                          className={`w-full justify-start text-sm py-2.5 px-3 rounded-lg transition-all duration-200 ${
                            selectedDocument === document.id
                              ? "bg-primary/10 text-primary font-medium"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                          }`}
                          onClick={() => onDocumentSelect(document.id, document.name)}
                        >
                          <File size={14} className="mr-2" />
                          {document.name}
                        </Button>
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
