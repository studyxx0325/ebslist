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
import type { FirestoreFolder, FirestoreDocument, FirestoreMemo } from "@shared/schema";

// Collection references
export const foldersCollection = collection(db, "folders");

export const documentsCollection = (folderId: string) => 
  collection(db, "folders", folderId, "documents");

export const memosCollection = (folderId: string, documentId: string) => 
  collection(db, "folders", folderId, "documents", documentId, "memos");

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
  const docRef = await addDoc(memosCollection(folderId, documentId), {
    ...memo,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const updateMemo = async (
  folderId: string, 
  documentId: string, 
  memoId: string,
  updates: Partial<Omit<FirestoreMemo, 'id' | 'createdAt'>>
): Promise<void> => {
  const memoRef = doc(db, "folders", folderId, "documents", documentId, "memos", memoId);
  await updateDoc(memoRef, updates);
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
          images: data.images || [],
          links: data.links || [],
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
    }
  }
  
  return allMemos.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Subscribe to all memos for real-time dashboard updates
export const subscribeAllMemos = (callback: (memos: FirestoreMemo[]) => void) => {
  // This is a simplified approach - in a production app, you might want to use 
  // Firestore's collection group queries for better performance
  let unsubscribeFunctions: (() => void)[] = [];
  
  const updateAllMemos = async () => {
    try {
      const allMemos = await getAllMemos();
      callback(allMemos);
    } catch (error) {
      console.error("Error fetching all memos:", error);
      callback([]);
    }
  };
  
  // Initial load
  updateAllMemos();
  
  // Set up real-time subscription to folders
  const unsubscribeFolders = subscribeFolders(() => {
    updateAllMemos();
  });
  
  return () => {
    unsubscribeFolders();
    unsubscribeFunctions.forEach(fn => fn());
  };
};