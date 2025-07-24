import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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

export type Folder = typeof folders.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type Memo = typeof memos.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type InsertMemo = z.infer<typeof insertMemoSchema>;
