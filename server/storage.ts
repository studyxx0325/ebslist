import { 
  folders, documents, memos, literaryWorks,
  type Folder, type Document, type Memo, type LiteraryWork,
  type InsertFolder, type InsertDocument, type InsertMemo, type InsertLiteraryWork 
} from "@shared/schema";

export interface IStorage {
  // Literary Works
  getLiteraryWorks(): Promise<LiteraryWork[]>;
  createLiteraryWork(work: InsertLiteraryWork): Promise<LiteraryWork>;
  deleteLiteraryWork(id: number): Promise<void>;
  searchLiteraryWorks(query: string): Promise<LiteraryWork[]>;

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
  private literaryWorks: Map<number, LiteraryWork> = new Map();
  private folders: Map<number, Folder> = new Map();
  private documents: Map<number, Document> = new Map();
  private memos: Map<number, Memo> = new Map();
  private literaryWorkIdCounter = 1;
  private folderIdCounter = 1;
  private documentIdCounter = 1;
  private memoIdCounter = 1;

  constructor() {
    // Initialize with sample literary works
    const sampleWorks: LiteraryWork[] = [
      { 
        id: 1, 
        title: "운수 좋은 날", 
        author: "현진건", 
        publisher: "이감", 
        year: 2024, 
        keywords: ["슬픔", "절망", "현실", "서민"], 
        description: "일제강점기 서민의 삶을 그린 단편소설",
        createdAt: new Date()
      },
      { 
        id: 2, 
        title: "메밀꽃 필 무렵", 
        author: "이효석", 
        publisher: "상상", 
        year: 2024, 
        keywords: ["서정", "자연", "향수", "동화"], 
        description: "달밤의 아름다운 풍경을 배경으로 한 서정소설",
        createdAt: new Date()
      },
      { 
        id: 3, 
        title: "춘향전", 
        author: "작자미상", 
        publisher: "바탕", 
        year: 2023, 
        keywords: ["사랑", "의리", "항거", "민중"], 
        description: "조선시대 고전 판소리계 소설",
        createdAt: new Date()
      },
      { 
        id: 4, 
        title: "상록수", 
        author: "심훈", 
        publisher: "이감", 
        year: 2024, 
        keywords: ["계몽", "교육", "희생", "농촌"], 
        description: "농촌 계몽 운동을 그린 장편소설",
        createdAt: new Date()
      },
      { 
        id: 5, 
        title: "무정", 
        author: "이광수", 
        publisher: "상상", 
        year: 2023, 
        keywords: ["근대", "연애", "계몽", "신문물"], 
        description: "한국 최초의 근대 장편소설",
        createdAt: new Date()
      },
      { 
        id: 6, 
        title: "감자", 
        author: "김동인", 
        publisher: "바탕", 
        year: 2024, 
        keywords: ["여성", "비극", "굶주림", "절망"], 
        description: "일제강점기 여성의 비극적 삶을 그린 작품",
        createdAt: new Date()
      },
      { 
        id: 7, 
        title: "소나기", 
        author: "황순원", 
        publisher: "이감", 
        year: 2023, 
        keywords: ["순수", "첫사랑", "죽음", "서정"], 
        description: "소년소녀의 순수한 사랑을 그린 서정소설",
        createdAt: new Date()
      },
      { 
        id: 8, 
        title: "태백산맥", 
        author: "조정래", 
        publisher: "상상", 
        year: 2024, 
        keywords: ["분단", "이데올로기", "역사", "민중"], 
        description: "해방 후 분단 현실을 그린 대하소설",
        createdAt: new Date()
      },
    ];

    sampleWorks.forEach(work => this.literaryWorks.set(work.id, work));
    this.literaryWorkIdCounter = 9;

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

  // Literary Works methods
  async getLiteraryWorks(): Promise<LiteraryWork[]> {
    return Array.from(this.literaryWorks.values());
  }

  async createLiteraryWork(work: InsertLiteraryWork): Promise<LiteraryWork> {
    const id = this.literaryWorkIdCounter++;
    const newWork: LiteraryWork = { 
      ...work, 
      id, 
      createdAt: new Date() 
    };
    this.literaryWorks.set(id, newWork);
    return newWork;
  }

  async deleteLiteraryWork(id: number): Promise<void> {
    this.literaryWorks.delete(id);
  }

  async searchLiteraryWorks(query: string): Promise<LiteraryWork[]> {
    const works = Array.from(this.literaryWorks.values());
    const searchTerm = query.toLowerCase();
    
    return works.filter(work => {
      // Search in title, author, keywords
      const matchesTitle = work.title.toLowerCase().includes(searchTerm);
      const matchesAuthor = work.author.toLowerCase().includes(searchTerm);
      const matchesKeywords = work.keywords?.some(keyword => 
        keyword.toLowerCase().includes(searchTerm)
      );
      
      // Handle hashtag search
      if (query.startsWith('#')) {
        const hashtagTerm = query.slice(1).toLowerCase();
        return work.keywords?.some(keyword => 
          keyword.toLowerCase().includes(hashtagTerm)
        );
      }
      
      return matchesTitle || matchesAuthor || matchesKeywords;
    });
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
