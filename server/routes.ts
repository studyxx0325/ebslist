import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { insertFolderSchema, insertDocumentSchema, insertMemoSchema, insertLiteraryWorkSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  // Literary Works routes
  app.get("/api/literary-works", async (req, res) => {
    try {
      const works = await storage.getLiteraryWorks();
      res.json(works);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch literary works" });
    }
  });

  app.get("/api/literary-works/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        res.status(400).json({ message: "Query parameter 'q' is required" });
        return;
      }
      const works = await storage.searchLiteraryWorks(query);
      res.json(works);
    } catch (error) {
      res.status(500).json({ message: "Failed to search literary works" });
    }
  });

  app.post("/api/literary-works", async (req, res) => {
    try {
      const workData = insertLiteraryWorkSchema.parse(req.body);
      const work = await storage.createLiteraryWork(workData);
      res.json(work);
    } catch (error) {
      res.status(400).json({ message: "Invalid literary work data" });
    }
  });

  app.delete("/api/literary-works/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteLiteraryWork(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete literary work" });
    }
  });

  // Folder routes
  app.get("/api/folders", async (req, res) => {
    try {
      const folders = await storage.getFolders();
      res.json(folders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch folders" });
    }
  });

  app.post("/api/folders", async (req, res) => {
    try {
      const folderData = insertFolderSchema.parse(req.body);
      const folder = await storage.createFolder(folderData);
      res.json(folder);
    } catch (error) {
      res.status(400).json({ message: "Invalid folder data" });
    }
  });

  app.delete("/api/folders/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteFolder(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete folder" });
    }
  });

  // Document routes
  app.get("/api/folders/:folderId/documents", async (req, res) => {
    try {
      const folderId = parseInt(req.params.folderId);
      const documents = await storage.getDocumentsByFolder(folderId);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const documentData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument(documentData);
      res.json(document);
    } catch (error) {
      res.status(400).json({ message: "Invalid document data" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDocument(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Memo routes
  app.get("/api/documents/:documentId/memos", async (req, res) => {
    try {
      const documentId = parseInt(req.params.documentId);
      const memos = await storage.getMemosByDocument(documentId);
      res.json(memos);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch memos" });
    }
  });

  app.post("/api/memos", upload.array('images', 5), async (req, res) => {
    try {
      const memoData = insertMemoSchema.parse({
        content: req.body.content,
        documentId: parseInt(req.body.documentId),
        tags: req.body.tags ? JSON.parse(req.body.tags) : [],
        imageUrls: req.files ? (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`) : []
      });
      
      const memo = await storage.createMemo(memoData);
      res.json(memo);
    } catch (error) {
      res.status(400).json({ message: "Invalid memo data" });
    }
  });

  app.patch("/api/memos/:id/likes", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { likes } = req.body;
      const memo = await storage.updateMemoLikes(id, likes);
      res.json(memo);
    } catch (error) {
      res.status(500).json({ message: "Failed to update memo likes" });
    }
  });

  app.delete("/api/memos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteMemo(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete memo" });
    }
  });

  // Get all documents across all folders
  app.get("/api/documents", async (req, res) => {
    try {
      const folders = await storage.getFolders();
      const allDocuments = [];
      for (const folder of folders) {
        const documents = await storage.getDocumentsByFolder(folder.id);
        allDocuments.push(...documents);
      }
      res.json(allDocuments);
    } catch (error) {
      console.error("Error fetching all documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  // Get all memos across all documents
  app.get("/api/memos", async (req, res) => {
    try {
      const folders = await storage.getFolders();
      const allMemos = [];
      for (const folder of folders) {
        const documents = await storage.getDocumentsByFolder(folder.id);
        for (const document of documents) {
          const memos = await storage.getMemosByDocument(document.id);
          allMemos.push(...memos);
        }
      }
      res.json(allMemos);
    } catch (error) {
      console.error("Error fetching all memos:", error);
      res.status(500).json({ error: "Failed to fetch memos" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
