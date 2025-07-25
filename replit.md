# Literary Works Tracking and Analysis Application

## Overview

This is a full-stack web application for tracking and analyzing literary works with a modern dashboard-style interface. The application features a ChatGPT-style collapsible sidebar for navigation and a comprehensive dashboard home screen that displays analytics about literary works including statistics, keyword analysis, and publication data. Users can search through literary works by title, author, and keywords (including hashtag syntax), view analytics about most frequent works and publishers, and access a separate memo organization system. The design emphasizes a modern, soft, and emotional aesthetic with deep navy dark mode colors, rounded corners, and spacious layouts.

## User Preferences

Preferred communication style: Simple, everyday language (Korean responses).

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
The application uses four main entities:
- **Literary Works**: Core content with title, author, publisher, year, keywords array, and description
- **Folders**: Organize documents with name and color properties (legacy memo system)
- **Documents**: Belong to folders and contain memos (legacy memo system)
- **Memos**: Rich content with text, tags array, image URLs array, likes counter, and timestamps (legacy memo system)

### API Endpoints
- `/api/literary-works` - CRUD operations for literary works management
- `/api/literary-works/search` - Search literary works by query with hashtag support
- `/api/folders` - CRUD operations for folder management (legacy memo system)
- `/api/folders/:id/documents` - Document management within folders (legacy memo system)  
- `/api/documents/:id/memos` - Memo management within documents (legacy memo system)
- `/api/memos/:id/likes` - Like/unlike functionality (legacy memo system)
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