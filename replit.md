# Memo Management Application

## Overview

This is a full-stack web application for organizing and managing memos within folders and documents. The application features a ChatGPT-style interface with a collapsible sidebar and Twitter-feed style memo layout. Users can create folders, add documents to those folders, and create rich memos with text content, tags, and images. The design emphasizes a modern, soft, and emotional aesthetic with deep navy dark mode colors, rounded corners, and spacious layouts. Built with modern React frontend and Express.js backend, it uses in-memory storage for development.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth UI transitions

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for CRUD operations
- **File Handling**: Multer middleware for image upload processing
- **Development**: Hot reload with Vite integration in development mode

### Data Storage Solutions
- **Database**: PostgreSQL (configured via Neon serverless)
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Validation**: Zod schemas for runtime type validation
- **Development Storage**: In-memory storage implementation for development/testing

## Key Components

### Database Schema
The application uses three main entities:
- **Folders**: Organize documents with name and color properties
- **Documents**: Belong to folders and contain memos
- **Memos**: Rich content with text, tags array, image URLs array, likes counter, and timestamps

### API Endpoints
- `/api/folders` - CRUD operations for folder management
- `/api/folders/:id/documents` - Document management within folders
- `/api/documents/:id/memos` - Memo management within documents
- `/api/memos/:id/likes` - Like/unlike functionality
- `/uploads` - Static file serving for uploaded images

### Frontend Components
- **Sidebar**: Collapsible navigation with folder/document tree
- **MemoFeed**: Main content area displaying memos for selected document
- **MemoForm**: Rich memo creation with image upload and tagging
- **ThemeProvider**: Dark/light mode toggle functionality

## Data Flow

1. **Navigation**: Users select folders and documents from the sidebar
2. **Memo Display**: Selected document's memos are fetched and displayed in the feed
3. **Memo Creation**: New memos are created with content, tags, and optional images
4. **File Upload**: Images are uploaded to server storage and URLs stored in database
5. **Real-time Updates**: TanStack Query handles cache invalidation for immediate UI updates

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe database operations and queries
- **multer**: File upload handling middleware
- **wouter**: Lightweight React routing solution

### UI Dependencies
- **@radix-ui/***: Accessible component primitives for complex UI elements
- **shadcn/ui**: Pre-built component library for consistent design
- **framer-motion**: Animation library for smooth user interactions
- **tailwindcss**: Utility-first CSS framework for styling

## Deployment Strategy

### Build Process
- **Frontend**: Vite builds React app to `dist/public` directory
- **Backend**: esbuild bundles server code to `dist/index.js`
- **Database**: Drizzle migrations applied via `db:push` command

### Environment Configuration
- **Development**: Vite dev server with Express API integration
- **Production**: Compiled Express server serves both API and static frontend
- **Database**: PostgreSQL connection via `DATABASE_URL` environment variable

### Development Features
- **Hot Reload**: Vite middleware integration for frontend development
- **Error Handling**: Runtime error overlay for debugging
- **Logging**: Structured request/response logging for API endpoints
- **File Serving**: Development file upload handling with persistent storage

The application follows a monorepo structure with shared TypeScript definitions, making it easy to maintain type safety across the full stack while providing a rich, interactive user experience for memo management.