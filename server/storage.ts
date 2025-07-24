import { folders, documents, memos, type Folder, type Document, type Memo, type InsertFolder, type InsertDocument, type InsertMemo } from "@shared/schema";

export interface IStorage {
  // Folders
  getFolders(): Promise<Folder[]>;
  createFolder(folder: InsertFolder): Promise<Folder>;
  deleteFolder(id: number): Promise<void>;

  // Documents
  getDocumentsByFolder(folderId: number): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: number): Promise<void>;

  // Memos
  getMemosByDocument(documentId: number): Promise<Memo[]>;
  createMemo(memo: InsertMemo): Promise<Memo>;
  updateMemoLikes(id: number, likes: number): Promise<Memo>;
  deleteMemo(id: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private folders: Map<number, Folder> = new Map();
  private documents: Map<number, Document> = new Map();
  private memos: Map<number, Memo> = new Map();
  private folderIdCounter = 1;
  private documentIdCounter = 1;
  private memoIdCounter = 1;

  constructor() {
    // Initialize with some sample folders and documents
    const personalFolder: Folder = { id: 1, name: "개인 프로젝트", color: "amber" };
    const workFolder: Folder = { id: 2, name: "업무", color: "blue" };
    const studyFolder: Folder = { id: 3, name: "학습", color: "green" };
    
    this.folders.set(1, personalFolder);
    this.folders.set(2, workFolder);
    this.folders.set(3, studyFolder);
    this.folderIdCounter = 4;

    const docs: Document[] = [
      { id: 1, name: "웹사이트 아이디어", folderId: 1 },
      { id: 2, name: "디자인 레퍼런스", folderId: 1 },
      { id: 3, name: "회의록", folderId: 2 },
      { id: 4, name: "할일 목록", folderId: 2 },
      { id: 5, name: "React 학습노트", folderId: 3 },
    ];

    docs.forEach(doc => this.documents.set(doc.id, doc));
    this.documentIdCounter = 6;
  }

  async getFolders(): Promise<Folder[]> {
    return Array.from(this.folders.values());
  }

  async createFolder(folder: InsertFolder): Promise<Folder> {
    const id = this.folderIdCounter++;
    const newFolder: Folder = { ...folder, id };
    this.folders.set(id, newFolder);
    return newFolder;
  }

  async deleteFolder(id: number): Promise<void> {
    this.folders.delete(id);
    // Also delete associated documents and memos
    const docsToDelete = Array.from(this.documents.values()).filter(doc => doc.folderId === id);
    docsToDelete.forEach(doc => {
      this.documents.delete(doc.id);
      const memosToDelete = Array.from(this.memos.values()).filter(memo => memo.documentId === doc.id);
      memosToDelete.forEach(memo => this.memos.delete(memo.id));
    });
  }

  async getDocumentsByFolder(folderId: number): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(doc => doc.folderId === folderId);
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const id = this.documentIdCounter++;
    const newDocument: Document = { ...document, id };
    this.documents.set(id, newDocument);
    return newDocument;
  }

  async deleteDocument(id: number): Promise<void> {
    this.documents.delete(id);
    // Also delete associated memos
    const memosToDelete = Array.from(this.memos.values()).filter(memo => memo.documentId === id);
    memosToDelete.forEach(memo => this.memos.delete(memo.id));
  }

  async getMemosByDocument(documentId: number): Promise<Memo[]> {
    return Array.from(this.memos.values())
      .filter(memo => memo.documentId === documentId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createMemo(memo: InsertMemo): Promise<Memo> {
    const id = this.memoIdCounter++;
    const newMemo: Memo = { 
      ...memo, 
      id, 
      likes: 0, 
      createdAt: new Date()
    };
    this.memos.set(id, newMemo);
    return newMemo;
  }

  async updateMemoLikes(id: number, likes: number): Promise<Memo> {
    const memo = this.memos.get(id);
    if (!memo) throw new Error("Memo not found");
    
    const updatedMemo: Memo = { ...memo, likes };
    this.memos.set(id, updatedMemo);
    return updatedMemo;
  }

  async deleteMemo(id: number): Promise<void> {
    this.memos.delete(id);
  }
}

export const storage = new MemStorage();
