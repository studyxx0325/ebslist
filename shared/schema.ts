import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Firebase Firestore types
export interface FirestoreFolder {
  id: string;
  name: string;
  createdAt: Date;
}

export interface FirestoreDocument {
  id: string;
  name: string;
  createdAt: Date;
}

export interface FirestoreMemo {
  id: string;
  title: string;
  content: string;
  tags: string[];
  type: "비문학" | "현대시" | "현대산문" | "고전시" | "고전산문";
  author?: string; // 문학 작품인 경우 작가명
  images: string[];
  links: string[];
  createdAt: Date;
}

export interface FirestoreVideo {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  tags: string[];
  createdAt: Date;
}

// Literary works tracking schema
export const literaryWorks = pgTable("literary_works", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  publisher: text("publisher").notNull(), // 이감, 상상, 바탕 등
  year: integer("year"),
  keywords: text("keywords").array().default([]),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Keep existing schema for backward compatibility
export const folders = pgTable("folders", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").notNull().default("blue"),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  folderId: integer("folder_id").notNull(),
});

export const memos = pgTable("memos", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  documentId: integer("document_id").notNull(),
  tags: text("tags").array().default([]),
  imageUrls: text("image_urls").array().default([]),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLiteraryWorkSchema = createInsertSchema(literaryWorks).omit({
  id: true,
  createdAt: true,
});

export const insertFolderSchema = createInsertSchema(folders).omit({
  id: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
});

export const insertMemoSchema = createInsertSchema(memos).omit({
  id: true,
  likes: true,
  createdAt: true,
});

export type LiteraryWork = typeof literaryWorks.$inferSelect;
export type Folder = typeof folders.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type Memo = typeof memos.$inferSelect;
export type InsertLiteraryWork = z.infer<typeof insertLiteraryWorkSchema>;
export type InsertFolder = z.infer<typeof insertFolderSchema>;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type InsertMemo = z.infer<typeof insertMemoSchema>;
