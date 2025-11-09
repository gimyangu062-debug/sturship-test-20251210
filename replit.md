# Classmate Match - 학급 관리 시스템

## Overview

Classmate Match is a Korean classroom management web application designed for teachers to manage students, conduct personality and learning style assessments, and create balanced study groups. The application uses animal personality type tests (two variants) and learning style analysis to match students into compatible groups.

**Core Purpose**: Help teachers organize their classrooms by understanding student personalities and learning preferences, then using this data to form effective study groups.

**Key Features**:
- Student management with unique test links
- **Bulk student import/export** (Excel & CSV)
  - Excel/CSV template download with Korean/English headers
  - Bulk import with duplicate detection and validation
  - Export student data in Excel/CSV format
  - BOM (Byte Order Mark) support for Korean characters
  - Row-level error reporting with details
- Two animal personality type assessments
- Learning style analysis test
- Basic and advanced automated group generation
  - Basic: Group generation based on single assessment results
  - Advanced: Group generation considering both animal type and learning style for balanced diversity
- Group activity tracking and student evaluation system
  - Activity creation with title, description, and date
  - Student-level scoring (0-100) and comments
  - Local state buffering for stable input editing
  - Blur-save persistence for better UX
- Dashboard with statistical visualizations
- PostgreSQL database for persistent data storage

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool

**UI Framework**: Shadcn/ui components built on Radix UI primitives
- Material Design-inspired interface for professional classroom management
- Responsive layout with sidebar navigation (desktop) and drawer navigation (mobile)
- Component library stored in `client/src/components/ui/`

**Styling**: 
- Tailwind CSS with custom theme configuration
- Custom CSS variables for light/dark mode support
- Korean-first typography using Noto Sans KR and Inter fonts
- Design system documented in `design_guidelines.md`

**Routing**: Wouter for client-side routing
- Main routes: Home, Students, Tests, Groups, Activities, Dashboard
- Dynamic test routes with link-based access (`/test1/:linkId`, `/test2/:linkId`, `/learning-test/:linkId`)

**State Management**:
- TanStack Query (React Query) for server state management
- Form state managed with React Hook Form + Zod validation
- Local component state with React hooks

**Data Visualization**: Recharts library for dashboard charts and statistics

### Backend Architecture

**Runtime**: Node.js with Express.js

**Server Structure**:
- Express server with middleware for JSON parsing and logging
- Vite development server integration for HMR in development
- Static file serving in production

**API Design**: RESTful API endpoints
- `/api/students` - CRUD operations for student management
- `/api/students/import` - Bulk student import from Excel/CSV files
- `/api/students/export` - Export student data to Excel/CSV
- `/api/students/template` - Download Excel/CSV template files
- `/api/test1/:linkId`, `/api/test2/:linkId`, `/api/learning-test/:linkId` - Test submission endpoints
- `/api/groups/generate1`, `/api/groups/generate2` - Basic group generation endpoints
- `/api/groups/generate-advanced` - Advanced group generation considering both animal type and learning style
- `/api/activities` - CRUD operations for group activity management
- `/api/evaluations` - CRUD operations for student activity evaluations

**Data Storage**: PostgreSQL database with Drizzle ORM
- DbStorage class implementing IStorage interface
- Neon serverless PostgreSQL for cloud-hosted data persistence
- All student, test result, and group data stored permanently
- Database connection via Drizzle ORM with neon-http adapter

**Validation**: Zod schemas for runtime type checking and validation
- Shared schemas between client and server (`shared/schema.ts`)
- Drizzle-zod integration for database schema validation

### Database Schema (Prepared for PostgreSQL)

**Students Table**:
- id (UUID primary key)
- name, studentNumber (unique)
- animalType1, animalType2, learningStyle (nullable - filled after tests)
- group1, group2 (nullable integers - assigned group numbers)
- testLink1, testLink2, learningTestLink (unique URLs for each student)

**Test Results Tables**:
- animalTest1Results: stores animal type 1 test answers and results
- animalTest2Results: stores animal type 2 test answers and results  
- learningStyleResults: stores learning style test answers, scores, and determined style

**Group Activity Tables**:
- groupActivities: stores group activity records (title, description, date, groupType, groupNumber)
- activityEvaluations: stores student evaluations for activities (score 0-100, comments)

**Schema Configuration**:
- Drizzle ORM with PostgreSQL dialect
- Schema files in `shared/schema.ts`
- Migration folder configured as `./migrations`
- Database connection via `DATABASE_URL` environment variable

### Authentication & Authorization

**Current Implementation**: No authentication system
- Tests are accessed via unique, unguessable link IDs
- Security through obscurity for test links
- Teacher features not protected (single-user assumption)

**Future Consideration**: Session-based authentication for multi-teacher support

### Test Logic & Algorithms

**Animal Type Tests**:
- Multiple-choice questions mapping to four animal types: Lion, Dolphin, Owl, Elephant
- Each answer contributes to one animal type
- Most frequent answer determines student's animal type
- Two separate tests provide different perspectives on personality

**Learning Style Test**:
- Questions map to four learning styles: Visual, Auditory, Kinesthetic, Reading/Writing
- Score-based system to determine dominant learning style
- Results stored with full score breakdown

**Group Generation Algorithm**:
- Distributes students evenly across groups
- Balances animal types within each group to ensure diversity
- Separate algorithms for group1 (based on test1) and group2 (based on test2)

## Recent Changes

**November 9, 2025** - Bulk Import/Export Feature
- Added Excel/CSV bulk student import with duplicate detection
- Implemented student data export in Excel/CSV formats
- Created template download functionality with sample data
- Added support for both Korean ('이름', '학번') and English ('name', 'studentNumber') headers
- Implemented BOM handling for Korean character encoding
- Added row-level error reporting in UI with detailed feedback
- Fixed Express route ordering to prevent path parameter conflicts

## External Dependencies

### Core Framework Dependencies

- **React** (v18+): Frontend UI library
- **Express**: Backend web server framework
- **Vite**: Build tool and development server
- **TypeScript**: Type-safe JavaScript for both client and server

### UI Component Libraries

- **Radix UI**: Unstyled, accessible component primitives (@radix-ui/react-*)
- **Shadcn/ui**: Pre-built component system built on Radix UI
- **Lucide React**: Icon library
- **Tailwind CSS**: Utility-first CSS framework

### Database & ORM

- **Drizzle ORM**: TypeScript ORM for database operations
- **@neondatabase/serverless**: PostgreSQL serverless driver
- **Drizzle-zod**: Integration between Drizzle and Zod for schema validation

### Form & Validation

- **React Hook Form**: Form state management
- **Zod**: Schema validation library
- **@hookform/resolvers**: Zod resolver for React Hook Form

### Data Fetching & Visualization

- **TanStack Query** (@tanstack/react-query): Server state management
- **Recharts**: Chart library for dashboard visualizations

### Routing & Navigation

- **Wouter**: Lightweight React router

### Utilities

- **QRCode.react**: QR code generation for test links
- **date-fns**: Date manipulation library
- **clsx** & **tailwind-merge**: Utility for conditional CSS class merging
- **class-variance-authority**: Utility for component variant styling
- **nanoid**: Unique ID generation

### Development Tools

- **@replit/vite-plugin-***: Replit-specific development plugins
- **esbuild**: Server-side bundling in production
- **tsx**: TypeScript execution for Node.js

### Session Management (Configured but not actively used)

- **connect-pg-simple**: PostgreSQL session store for Express