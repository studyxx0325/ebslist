import { 
  collection, 
  doc, 
  addDoc, 
  deleteDoc, 
  updateDoc,
  onSnapshot, 
  query, 
  orderBy, 
  Timestamp,
  getDocs,
  CollectionReference,
  DocumentReference 
} from "firebase/firestore";
import { db } from "./firebase";
import type { FirestoreFolder, FirestoreDocument, FirestoreMemo, FirestoreVideo } from "@shared/schema";

// Collection references
export const foldersCollection = collection(db, "folders");

export const documentsCollection = (folderId: string) => 
  collection(db, "folders", folderId, "documents");

export const memosCollection = (folderId: string, documentId: string) => 
  collection(db, "folders", folderId, "documents", documentId, "memos");

export const videosCollection = collection(db, "videos");

// Folder operations
export const createFolder = async (name: string): Promise<string> => {
  const docRef = await addDoc(foldersCollection, {
    name,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const deleteFolder = async (folderId: string): Promise<void> => {
  await deleteDoc(doc(db, "folders", folderId));
};

export const subscribeFolders = (callback: (folders: FirestoreFolder[]) => void) => {
  const q = query(foldersCollection, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const folders: FirestoreFolder[] = [];
    snapshot.forEach((doc) => {
      folders.push({
        id: doc.id,
        name: doc.data().name,
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      });
    });
    callback(folders);
  });
};

// Document operations
export const createDocument = async (folderId: string, name: string): Promise<string> => {
  const docRef = await addDoc(documentsCollection(folderId), {
    name,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const deleteDocument = async (folderId: string, documentId: string): Promise<void> => {
  await deleteDoc(doc(db, "folders", folderId, "documents", documentId));
};

export const subscribeDocuments = (
  folderId: string, 
  callback: (documents: FirestoreDocument[]) => void
) => {
  const q = query(documentsCollection(folderId), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const documents: FirestoreDocument[] = [];
    snapshot.forEach((doc) => {
      documents.push({
        id: doc.id,
        name: doc.data().name,
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      });
    });
    callback(documents);
  });
};

// Memo operations
export const createMemo = async (
  folderId: string, 
  documentId: string, 
  memo: Omit<FirestoreMemo, 'id' | 'createdAt'>
): Promise<string> => {
  // Firestore에 안전한 데이터만 전송
  const memoData: any = {
    title: memo.title || "",
    content: memo.content || "",
    tags: Array.isArray(memo.tags) ? memo.tags : [],
    type: memo.type || "비문학",
    images: Array.isArray(memo.images) ? memo.images : [],
    links: Array.isArray(memo.links) ? memo.links : [],
    createdAt: Timestamp.now(),
  };
  
  // author 필드는 값이 있을 때만 추가 (undefined 방지)
  if (memo.author && typeof memo.author === 'string' && memo.author.trim()) {
    memoData.author = memo.author.trim();
  }
  
  console.log("Firestore creating memo:", memoData);
  
  try {
    const docRef = await addDoc(memosCollection(folderId, documentId), memoData);
    console.log("Memo created successfully:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Firestore error details:", error);
    throw error;
  }
};

export const updateMemo = async (
  folderId: string, 
  documentId: string, 
  memoId: string,
  updates: Partial<Omit<FirestoreMemo, 'id' | 'createdAt'>>
): Promise<void> => {
  // 업데이트 데이터 검증 및 정리
  const updateData: any = {};
  
  if (updates.title !== undefined) {
    updateData.title = updates.title;
  }
  
  if (updates.content !== undefined) {
    updateData.content = updates.content;
  }
  
  if (updates.tags !== undefined) {
    updateData.tags = updates.tags;
  }
  
  if (updates.type !== undefined) {
    updateData.type = updates.type;
  }
  
  if (updates.images !== undefined) {
    updateData.images = updates.images;
  }
  
  if (updates.links !== undefined) {
    updateData.links = updates.links;
  }
  
  // author 필드는 값이 있을 때만 추가 (undefined 방지)
  if (updates.author !== undefined) {
    if (updates.author && typeof updates.author === 'string' && updates.author.trim()) {
      updateData.author = updates.author.trim();
    } else {
      // author 필드를 제거하려면 null로 설정
      updateData.author = null;
    }
  }
  
  console.log("Firestore updating memo:", updateData);
  
  try {
    const memoRef = doc(db, "folders", folderId, "documents", documentId, "memos", memoId);
    await updateDoc(memoRef, updateData);
    console.log("Memo updated successfully:", memoId);
  } catch (error) {
    console.error("Firestore update error details:", error);
    throw error;
  }
};

export const deleteMemo = async (
  folderId: string, 
  documentId: string, 
  memoId: string
): Promise<void> => {
  await deleteDoc(doc(db, "folders", folderId, "documents", documentId, "memos", memoId));
};

export const subscribeMemos = (
  folderId: string,
  documentId: string,
  callback: (memos: FirestoreMemo[]) => void
) => {
  const q = query(memosCollection(folderId, documentId), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const memos: FirestoreMemo[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      memos.push({
        id: doc.id,
        title: data.title || "",
        content: data.content,
        tags: data.tags || [],
        type: data.type || "비문학",
        author: data.author || undefined, // 작가 정보 추가
        images: data.images || [],
        links: data.links || [],
        createdAt: data.createdAt?.toDate() || new Date(),
      });
    });
    callback(memos);
  });
};

// Get all memos for dashboard analytics
export const getAllMemos = async (): Promise<FirestoreMemo[]> => {
  const allMemos: FirestoreMemo[] = [];
  
  // Get all folders
  const foldersSnapshot = await getDocs(foldersCollection);
  
  for (const folderDoc of foldersSnapshot.docs) {
    const folderId = folderDoc.id;
    
    // Get documents in this folder
    const documentsSnapshot = await getDocs(documentsCollection(folderId));
    
    for (const documentDoc of documentsSnapshot.docs) {
      const documentId = documentDoc.id;
      
      // Get memos in this document
      const memosSnapshot = await getDocs(memosCollection(folderId, documentId));
      
      memosSnapshot.forEach((memoDoc) => {
        const data = memoDoc.data();
        allMemos.push({
          id: memoDoc.id,
          title: data.title || "",
          content: data.content,
          tags: data.tags || [],
          type: data.type || "비문학",
          author: data.author || undefined, // 작가 정보 추가
          images: data.images || [],
          links: data.links || [],
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
    }
  }
  
  return allMemos.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Extended memo type with path information
export interface FirestoreMemoWithPath extends FirestoreMemo {
  _folderId: string;
  _documentId: string;
  _documentName: string;
  _folderName: string;
}

// Subscribe to all memos with path information for real-time dashboard updates
export const subscribeAllMemosWithPath = (callback: (memos: FirestoreMemoWithPath[]) => void) => {
  let unsubscribeFunctions: (() => void)[] = [];
  
  const unsubscribeFolders = subscribeFolders(async (folders) => {
    // Clear existing subscriptions
    unsubscribeFunctions.forEach(fn => fn());
    unsubscribeFunctions = [];
    
    const allMemos: FirestoreMemoWithPath[] = [];
    let pendingDocuments = 0;
    let processedDocuments = 0;
    
    // Count total documents and subscribe to each
    for (const folder of folders) {
      const documentsSnapshot = await getDocs(documentsCollection(folder.id));
      
      documentsSnapshot.forEach((documentDoc) => {
        pendingDocuments++;
        const documentData = documentDoc.data();
        const documentId = documentDoc.id;
        
        const unsubscribe = subscribeMemos(folder.id, documentId, (memos) => {
          // Remove existing memos from this specific document
          const filteredMemos = allMemos.filter(memo => 
            !(memo._folderId === folder.id && memo._documentId === documentId)
          );
          
          // Add new memos with complete path metadata
          const memosWithPath: FirestoreMemoWithPath[] = memos.map(memo => ({
            ...memo,
            _folderId: folder.id,
            _documentId: documentId,
            _documentName: documentData.name || "알 수 없음",
            _folderName: folder.name
          }));
          
          // Update memo list
          allMemos.length = 0;
          allMemos.push(...filteredMemos, ...memosWithPath);
          
          processedDocuments++;
          if (processedDocuments === pendingDocuments) {
            callback([...allMemos]);
          }
        });
        
        unsubscribeFunctions.push(unsubscribe);
      });
    }
    
    // Handle case with no documents
    if (pendingDocuments === 0) {
      callback([]);
    }
  });
  
  return () => {
    unsubscribeFolders();
    unsubscribeFunctions.forEach(fn => fn());
  };
};

// Legacy function for compatibility
export const subscribeAllMemos = (callback: (memos: FirestoreMemo[]) => void) => {
  return subscribeAllMemosWithPath((memosWithPath) => {
    // Strip path information for backward compatibility
    const memos: FirestoreMemo[] = memosWithPath.map(({ _folderId, _documentId, _documentName, _folderName, ...memo }) => memo);
    callback(memos);
  });
};

// Create sample data for testing dashboard statistics
export const createSampleData = async (): Promise<void> => {
  try {
    // Create folders if they don't exist
    const folders = ["이감", "상상", "바탕"];
    const folderIds: Record<string, string> = {};
    
    for (const folderName of folders) {
      const folderId = await createFolder(folderName);
      folderIds[folderName] = folderId;
    }
    
    // Sample documents for each folder
    const sampleDocs = {
      "이감": ["현대시 분석", "고전산문 해석", "비문학 독해"],
      "상상": ["문학 이론", "작품 비교", "주제 의식"],
      "바탕": ["언어와 매체", "문법 정리", "화법과 작문"]
    };
    
    // Sample memos data
    const sampleMemos = [
      {
        title: "봄",
        content: "윤동주의 대표작으로 자연과 시간의 흐름을 다룬 작품이다.",
        tags: ["윤동주", "현대시", "자연", "시간", "봄"],
        type: "현대시" as const,
        images: [],
        links: []
      },
      {
        title: "운수 좋은 날",
        content: "현진건의 단편소설로 가난한 삶의 아이러니를 잘 보여준다.",
        tags: ["현진건", "현대산문", "리얼리즘", "운수좋은날", "아이러니"],
        type: "현대산문" as const,
        images: [],
        links: []
      },
      {
        title: "과학기술과 환경",
        content: "과학기술의 발달이 환경에 미치는 영향에 대한 글이다.",
        tags: ["과학기술", "환경", "비문학", "분석", "독해"],
        type: "비문학" as const,
        images: [],
        links: []
      },
      {
        title: "춘향가",
        content: "조선시대 판소리계 소설의 대표작이다.",
        tags: ["춘향전", "고전산문", "판소리", "사랑", "신분제"],
        type: "고전산문" as const,
        images: [],
        links: []
      },
      {
        title: "경제 원리",
        content: "시장경제의 기본 원리와 수요공급법칙을 다룬다.",
        tags: ["경제", "시장", "수요공급", "비문학", "원리"],
        type: "비문학" as const,
        images: [],
        links: []
      },
      {
        title: "정지용 시 분석",
        content: "정지용의 시어 선택과 이미지 형성 기법을 분석한다.",
        tags: ["정지용", "현대시", "이미지", "시어", "기법"],
        type: "현대시" as const,
        images: [],
        links: []
      }
    ];
    
    // Create documents and memos
    let memoIndex = 0;
    for (const [folderName, documentNames] of Object.entries(sampleDocs)) {
      const folderId = folderIds[folderName];
      
      for (const docName of documentNames) {
        const documentId = await createDocument(folderId, docName);
        
        // Add 2 memos per document
        for (let i = 0; i < 2 && memoIndex < sampleMemos.length; i++) {
          const memoData = sampleMemos[memoIndex];
          await createMemo(folderId, documentId, memoData);
          memoIndex++;
        }
      }
    }
    
    console.log("Sample data created successfully!");
  } catch (error) {
    console.error("Error creating sample data:", error);
  }
};

// Video operations
export const createVideo = async (
  url: string,
  title: string,
  thumbnail: string,
  tags: string[]
): Promise<string> => {
  const docRef = await addDoc(videosCollection, {
    url,
    title,
    thumbnail,
    tags,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const deleteVideo = async (videoId: string): Promise<void> => {
  await deleteDoc(doc(db, "videos", videoId));
};

export const subscribeVideos = (callback: (videos: FirestoreVideo[]) => void) => {
  const q = query(videosCollection, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const videos: FirestoreVideo[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      videos.push({
        id: doc.id,
        url: data.url,
        title: data.title,
        thumbnail: data.thumbnail,
        tags: data.tags || [],
        createdAt: data.createdAt?.toDate() || new Date(),
      });
    });
    callback(videos);
  });
};

// YouTube URL utilities
export const extractYouTubeVideoId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

export const getYouTubeThumbnail = (videoId: string): string => {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
};

export const getYouTubeTitle = async (url: string): Promise<string> => {
  const videoId = extractYouTubeVideoId(url);
  if (!videoId) return "YouTube 영상";
  
  try {
    // Try to fetch the title from YouTube's oEmbed API
    const oEmbedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    const response = await fetch(oEmbedUrl);
    
    if (response.ok) {
      const data = await response.json();
      return data.title || `YouTube 영상`;
    }
  } catch (error) {
    console.log("Failed to fetch YouTube title:", error);
  }
  
  // Fallback to generic title
  return `YouTube 영상`;
};