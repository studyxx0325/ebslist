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
        className="sidebar-slide fixed lg:relative z-50 lg:z-auto w-80 h-full neumorphic-card border-r border-border"
        initial={{ x: -320 }}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h1 className="text-xl font-semibold flex items-center">
              <File className="mr-2 text-primary" size={20} />
              메모정리
            </h1>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden neumorphic-button"
              onClick={onClose}
            >
              <X size={16} />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Create Folder Button */}
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full mb-4 neumorphic-button justify-center" variant="outline">
                  <Plus size={16} className="mr-2" />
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
            <div className="space-y-2">
              {folders.map((folder) => (
                <div key={folder.id} className="folder-item">
                  <Button
                    variant="ghost"
                    className="w-full justify-start p-3 h-auto"
                    onClick={() => toggleFolder(folder.id)}
                  >
                    <ChevronRight
                      size={16}
                      className={`mr-2 transition-transform ${
                        expandedFolders.has(folder.id) ? "rotate-90" : ""
                      }`}
                    />
                    <Folder size={16} className={`mr-2 ${getFolderColor(folder.color)}`} />
                    <span>{folder.name}</span>
                  </Button>

                  {expandedFolders.has(folder.id) && (
                    <motion.div
                      className="ml-6 mt-2 space-y-1"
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
                            className="w-full justify-start text-xs text-muted-foreground hover:text-primary"
                            onClick={() => setSelectedFolderId(folder.id)}
                          >
                            <Plus size={12} className="mr-2" />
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
                          className={`w-full justify-start text-sm ${
                            selectedDocument === document.id
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground"
                          }`}
                          onClick={() => onDocumentSelect(document.id, document.name)}
                        >
                          <File size={12} className="mr-2" />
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
          <div className="p-4 border-t border-border">
            <Button
              variant="outline"
              className="w-full neumorphic-button justify-center"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <>
                  <Sun size={16} className="mr-2" />
                  라이트 모드
                </>
              ) : (
                <>
                  <Moon size={16} className="mr-2" />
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
