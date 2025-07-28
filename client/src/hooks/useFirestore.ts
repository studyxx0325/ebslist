import { useState, useEffect } from "react";
import { 
  subscribeFolders, 
  subscribeDocuments, 
  subscribeMemos, 
  subscribeAllMemos,
  subscribeAllMemosWithPath,
  subscribeVideos,
  type FirestoreMemoWithPath
} from "@/lib/firestore";
import type { FirestoreFolder, FirestoreDocument, FirestoreMemo, FirestoreVideo } from "@shared/schema";

// Hook for folders
export const useFolders = () => {
  const [folders, setFolders] = useState<FirestoreFolder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeFolders((folders) => {
      setFolders(folders);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { folders, loading };
};

// Hook for documents in a folder
export const useDocuments = (folderId: string | null) => {
  const [documents, setDocuments] = useState<FirestoreDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!folderId) {
      setDocuments([]);
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeDocuments(folderId, (documents) => {
      setDocuments(documents);
      setLoading(false);
    });

    return unsubscribe;
  }, [folderId]);

  return { documents, loading };
};

// Hook for memos in a document
export const useMemos = (folderId: string | null, documentId: string | null, refreshKey?: number) => {
  const [memos, setMemos] = useState<FirestoreMemo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!folderId || !documentId) {
      setMemos([]);
      setLoading(false);
      return;
    }

    setLoading(true); // refreshKey가 변경될 때마다 로딩 상태 재설정
    
    const unsubscribe = subscribeMemos(folderId, documentId, (memos) => {
      setMemos(memos);
      setLoading(false);
    });

    return unsubscribe;
  }, [folderId, documentId, refreshKey]);

  return { memos, loading };
};

// Hook for all memos with path information (for dashboard analytics and search)
export const useAllMemos = () => {
  const [memos, setMemos] = useState<FirestoreMemoWithPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeAllMemosWithPath((memosWithPath) => {
      setMemos(memosWithPath);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { memos, loading };
};

// Hook for documents across all folders (for sidebar)
export const useAllDocuments = () => {
  const { folders } = useFolders();
  const [documentsMap, setDocumentsMap] = useState<Record<string, FirestoreDocument[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (folders.length === 0) {
      setDocumentsMap({});
      setLoading(false);
      return;
    }

    const unsubscribeFunctions: (() => void)[] = [];
    const newDocumentsMap: Record<string, FirestoreDocument[]> = {};

    let loadedFolders = 0;

    folders.forEach((folder) => {
      const unsubscribe = subscribeDocuments(folder.id, (documents) => {
        newDocumentsMap[folder.id] = documents;
        loadedFolders++;
        
        if (loadedFolders === folders.length) {
          setDocumentsMap({ ...newDocumentsMap });
          setLoading(false);
        }
      });
      unsubscribeFunctions.push(unsubscribe);
    });

    return () => {
      unsubscribeFunctions.forEach(fn => fn());
    };
  }, [folders]);

  return { documentsMap, loading };
};

// Hook for videos
export const useVideos = () => {
  const [videos, setVideos] = useState<FirestoreVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeVideos((videos) => {
      setVideos(videos);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { videos, loading };
};