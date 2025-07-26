# Literary Works Tracking and Analysis Application

## Overview

This is a full-stack web application for tracking and analyzing literary works with a modern dashboard-style interface. The application features a **ChatGPT-style sliding sidebar** with a prominent toggle button and **Twitter-style memo composition interface**. The dashboard dynamically displays real-time analytics based on actual folder/memo content, including keyword analysis, institutional statistics (이감/상상/바탕), and publication data. Users can create folders, documents, and write memos with tags, with all statistics generated from actual user content rather than dummy data. The design emphasizes a modern, soft, and emotional aesthetic with smooth animations and responsive mobile support.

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
- **Sidebar**: ChatGPT-style sliding sidebar with smooth animations and fixed overlay
- **Dashboard**: Real-time analytics dashboard with dynamic statistics or welcome message when empty
- **TwitterStyleMemoForm**: Twitter-inspired memo composition with profile icon, action buttons, and character counter
- **MemoFeed**: Main content area displaying memos for selected document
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

## Recent Changes (January 2025)

### 모바일 PWA 터치 이벤트 완전 수정 (Latest - 2025년 1월 25일)
- **전역 pointer-events 차단 해제**: 모든 요소에 `pointer-events: auto !important` 강제 적용
- **PWA 환경 최적화**: manifest.json 생성 및 standalone 모드에서 터치 이벤트 정상화
- **Viewport 메타태그 수정**: `maximum-scale=1` 제거로 터치 반응성 개선
- **Framer Motion 충돌 해결**: 애니메이션 라이브러리와 터치 이벤트 간 충돌 완전 해결
- **z-index 레이어 정리**: 모든 인터랙티브 요소의 z-index와 position 명시적 설정
- **Radix UI 터치 활성화**: Select, Dialog 등 UI 컴포넌트의 터치 이벤트 복구
- **사이드바 오버레이 수정**: pointer-events 조건부 설정에서 display 기반으로 변경
- **Replit 개발 배너 간섭 방지**: 개발 환경 배너가 터치 이벤트를 차단하지 않도록 설정
- **MutationObserver 활용**: DOM 변경 시 자동으로 터치 이벤트 재활성화하는 스크립트 추가
- **디버깅 로그 추가**: 터치 이벤트 감지 및 문제 요소 식별을 위한 콘솔 로그 구현
- **검색창 터치 최적화**: 16px 폰트 크기와 강제 포커스로 iOS 줌 방지 및 터치 반응성 개선
- **Replit Preview 특화 최적화**: 100ms 간격 지속적 터치 활성화 및 전역 CSS 최우선 적용
- **React 루트 레벨 터치 리스너**: App.tsx에서 MutationObserver와 터치 이벤트 강제 활성화

## Recent Changes (January 2025)

### Firebase/Firestore Integration (Latest)
- **Firebase SDK Integration**: Installed Firebase SDK and configured Firestore with provided firebaseConfig
- **Firestore Data Structure**: Implemented hierarchical structure: folders > documents > memos with real-time subscriptions
- **Real-time Data Sync**: Added onSnapshot subscriptions for live updates across all components
- **Firestore Services**: Created comprehensive service layer with CRUD operations for folders, documents, and memos
- **Firebase Types**: Added TypeScript interfaces for FirestoreFolder, FirestoreDocument, and FirestoreMemo
- **Memo Schema**: Implemented full memo structure with content, tags, type, images, links, and timestamps

### UI Structure Improvements
- **ChatGPT-style Toggle Button**: Implemented prominent toggle button (☰) in top-left corner with proper sizing and hover effects
- **Sliding Sidebar Animation**: Enhanced sidebar with smooth spring animations and full-screen mobile overlay
- **Twitter-style Memo Form**: Complete redesign of memo composition interface with profile icon, action buttons, and "게시하기" button
- **Firebase Sidebar**: Created SidebarFirestore component with real-time folder/document management
- **Memo Page**: Added dedicated memo viewing/editing page with routing support
- **Dynamic Dashboard**: Replaced all dummy data with real-time statistics from actual folder/memo structure
- **Welcome State**: Added informative welcome message when no data exists, guiding users to create content

### YouTube Video Integration System (Latest)
- **Video Section Replacement**: Replaced "최근 메모 추가 기록" section with "관련 영상" section featuring YouTube video management
- **YouTube Integration**: Implemented YouTube oEmbed API for fetching real video titles and thumbnails
- **Video Management**: Added full CRUD operations for videos with Firestore backend storage
- **Telegram-style Cards**: Created video preview cards with thumbnails, titles, and hashtag display (max 4 shown)
- **Hashtag System**: Implemented comprehensive hashtag input/display system with proper validation
- **Modal Interface**: Added popup modal for viewing all videos with "더보기" functionality
- **Click-to-Play**: Videos open in new tabs when clicked, with hover animations and external link icons
- **Delete Functionality**: Added video deletion with confirmation dialogs and toast notifications

### Memo Input/Output Layout Redesign
- **Toggle Input Form**: Implemented collapsible memo form with "🟣 게시하기" button that slides open/closed
- **Title Field Added**: Added title input field for memo titles (작품명/소제목)
- **Field Layout**: Organized input fields in requested order: [제목] - [내용] - [분류 선택] - [해시태그] - [이미지 URL] - [링크 URL]
- **Memo Card Redesign**: Created editable memo cards with title (bold), content, classification, hashtags, images, and links
- **Edit/Delete Functions**: Added ✏️ edit and 🗑️ delete buttons with confirmation dialogs and toast notifications
- **Chronological Sorting**: Memos display in creation order (위에서 아래로 정렬) as requested
- **No Timestamps**: Removed all timestamp displays from memo output as requested
- **Page Title Fix**: Changed memo page header to display actual document name instead of generic "메모" title
- **Responsive Design**: Maintained mobile/desktop compatibility for all new features

### Technical Updates
- Replaced in-memory storage with Firebase Firestore for production-ready data persistence
- Implemented custom React hooks (useFolders, useDocuments, useMemos, useAllMemos, useVideos) for Firestore data
- Added comprehensive error handling and loading states for all Firestore operations
- Enhanced mobile responsiveness with ChatGPT-style sidebar behavior
- Integrated real folder names (이감/상상/바탕) for institutional analytics
- Added memo form with support for title, content, tags, type selection, images, and links
- Implemented updateMemo and deleteMemo functions in Firestore service layer
- Added FirestoreVideo schema and complete video management system with real-time synchronization
- Integrated YouTube oEmbed API for authentic video title fetching
- Enhanced Dialog components with proper accessibility descriptions

The application follows a monorepo structure with shared TypeScript definitions, making it easy to maintain type safety across the full stack while providing a rich, interactive user experience for literary work analysis and memo management.