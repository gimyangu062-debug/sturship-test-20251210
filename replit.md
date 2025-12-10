# 스더쉽 (Studyship) - 학습 관리 시스템

## Overview
스더쉽(Steady+Study+Ship)은 학생들의 학습 관리와 자기 개발을 돕는 종합 플랫폼입니다. 성격 유형 분석, 학습 스타일 파악, 플래너 관리, 메타인지 훈련 등의 기능을 통해 학생들이 효과적인 학습 전략을 세우고 실천할 수 있도록 지원합니다.

Key capabilities include:
- Student management with unique test links and bulk import/export.
- Two distinct animal personality type assessments, MBTI test, and a learning style analysis test (VARK).
- Comprehensive learning resources with video links for learning strategies and style-specific materials.
- Detailed animal type guides with personality traits, team collaboration tips, and personal growth advice.
- MBTI-based learning recommendations and personalized study strategies.
- Diversity-based automated group generation, including an advanced algorithm considering both animal type and learning style.
- Group activity tracking and student evaluation.
- A dashboard with statistical visualizations for insights into classroom dynamics.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18+ with TypeScript, utilizing Vite for building.
- **UI Framework**: Shadcn/ui components built on Radix UI primitives, following a Material Design aesthetic. Responsive design with light/dark mode support.
- **Styling**: Tailwind CSS with custom themes and Korean-first typography (Noto Sans KR, Inter).
- **Routing**: Wouter for client-side routing, including dynamic test routes.
- **State Management**: TanStack Query for server state, React Hook Form + Zod for form state, and React hooks for local component state.
- **Data Visualization**: Recharts library for dashboard statistics.

### Backend Architecture
- **Runtime**: Node.js with Express.js.
- **API Design**: RESTful API endpoints for student management, test submissions, group generation, and activity management.
- **Data Storage**: PostgreSQL database managed with Drizzle ORM, using Neon serverless PostgreSQL for cloud hosting.
- **Validation**: Zod schemas for runtime type checking, shared between client and server.

### Database Schema
- **Core Entities**: Students, Test Results (Animal Test 1, Animal Test 2, Learning Style), Group Activities, and Activity Evaluations.
- **Student Details**: Includes `id`, `name`, `studentNumber`, `className`, `animalType1`, `animalType2`, `learningStyle`, `group1`, `group2`, and unique test links.
- **Schema Management**: Drizzle ORM with PostgreSQL dialect, schema defined in `shared/schema.ts`, and migrations handled.

### Authentication & Authorization
- **Authentication System**: Google OAuth 2.0 based user authentication with session management.
- **Session Management**: Express session with PostgreSQL session store (connect-pg-simple) for persistent sessions.
- **Security Features**:
    - CSRF protection via cryptographically secure state parameter in OAuth flow
    - Session fixation prevention through session regeneration on login
    - Separate OAuth flows for Calendar API and user authentication
- **User Data**: Stored in users table with Google profile information (googleId, email, name, picture).
- **OAuth Endpoints**:
    - User login: `/auth/user-login/google` and `/auth/user-login/google/callback`
    - Calendar API: `/auth/google` and `/auth/google/callback`
- **API Endpoints**: `/api/user/me` (current user info), `/api/user/logout` (logout).

### Test Logic & Algorithms
- **Animal Type Tests**:
    - **Test 1**: 5-question multiple-choice, mapping to 4 animal types (Lion, Dolphin, Owl, Elephant).
    - **Test 2**: PDF-based trait rating system (9 lines x 6 traits, 1-5 slider scale), mapping to 9 animal types (Tiger, Elephant, Cow, Dog, Eagle, Peacock, Owl, Deer, Monkey) with career guidance and compatibility data.
- **MBTI Test**: 12-question assessment determining 4 personality dimensions (E/I, S/N, T/F, J/P) with 16 possible types.
- **Learning Style Test**: Scores based system for Visual, Auditory, Kinesthetic, Reading/Writing styles (VARK).
- **Group Generation Algorithms**:
    - **Basic**: Diversity-optimized distribution balancing animal types and group sizes.
    - **Advanced**: Multi-factor optimization considering both animal type and learning style for optimal group composition.

### Educational Resources
- **Learning Strategy Videos**: Curated resources for 5 evidence-based learning strategies (분산학습, 인출연습, 정교화, 교차학습, 구체적 예시) with YouTube search keywords and educational links.
- **Learning Style Resources**: Style-specific materials for Visual, Auditory, Kinesthetic, and Reading/Writing learners.
- **Animal Type Guide**: Comprehensive personality guide for all animal types with:
    - Detailed personality traits and characteristics
    - Compatible and conflicting personality types
    - Team collaboration guidelines
    - Personal growth tips and warnings
    - Career recommendations
- **MBTI Learning Strategies**: Type-specific study recommendations, strengths, challenges, and collaborative tips for all 16 MBTI types.

## External Dependencies

### Core Framework & Language
- **React**: Frontend UI.
- **Express**: Backend web server.
- **Vite**: Build tool.
- **TypeScript**: Type safety.

### UI & Styling
- **Radix UI**: Accessible component primitives.
- **Shadcn/ui**: Component system.
- **Lucide React**: Icons.
- **Tailwind CSS**: Utility-first CSS.

### Database & ORM
- **Drizzle ORM**: Database operations.
- **@neondatabase/serverless**: PostgreSQL driver.
- **Drizzle-zod**: Drizzle/Zod integration.

### Form & Validation
- **React Hook Form**: Form state.
- **Zod**: Schema validation.
- **@hookform/resolvers**: Zod resolver for React Hook Form.

### Data Fetching & Visualization
- **TanStack Query**: Server state management.
- **Recharts**: Charting library.

### Routing
- **Wouter**: Lightweight React router.

### Utilities
- **QRCode.react**: QR code generation.
- **date-fns**: Date manipulation.
- **clsx**, **tailwind-merge**, **class-variance-authority**: CSS class utilities.
- **nanoid**: Unique ID generation.

## Integration Notes
- **Google Calendar Integration**: User declined to use Replit's built-in Google Calendar connector. Manual OAuth2 integration with googleapis package will be implemented instead using user-provided credentials stored as secrets.

### Metacognition Planner System
- **Purpose**: Help students develop metacognitive skills by tracking their understanding predictions vs. actual performance
- **Database Schema**: `metacognitionChecks` table with fields for subject, chapter, conceptName, checkType, studyMethod, predictedScore, actualScore, isVerified, verifiedAt, questions (jsonb), questionCount, correctCount
- **Verification Questions**: Each concept can have associated verification questions with:
    - Difficulty levels: 상 (hard), 중 (medium), 하 (easy)
    - Formats: multiple-choice or short-answer
    - Answer keys and optional explanations
- **Features**:
    - Self-assessment confidence prediction (1-5 scale)
    - Verification questions with automatic scoring
    - Calibration accuracy tracking (predicted vs. actual performance)
    - Study method recommendations based on learning strategies
- **Seed Data**: Comprehensive curriculum concepts from Korean, Math, English, and Korean History with verification questions

## Recent Changes (December 10, 2025)
- Added comprehensive VARK learning style guide page (`/learning-style-guide`) with detailed breakdowns for Visual, Auditory, Reading/Writing, and Kinesthetic learners
- Implemented planner notification system with:
    - Browser notifications (Notification API) with permission management
    - In-app toast notifications as fallback
    - Notification sound alerts
    - Configurable lead times (5, 10, 15, 30 minutes before)
    - Settings page UI for notification preferences
- Added notification settings fields to userSettings schema: `notificationEnabled`, `notificationLeadTime`, `notificationSound`
- Created `useNotification` hook for client-side notification scheduling and management
- Added notification tab to settings page with enable/disable toggles and lead time selection

## Recent Changes (December 1, 2025)
- Implemented "플래너 자동 생성" (Planner Auto-generation) feature replacing sample data generation
- Added subject selection UI with checkboxes for choosing which subjects to include in auto-generated planner
- Created `/api/generate-planner-data` endpoint with strict validation, duplicate prevention, and personalization
- Duplicate prevention using helper functions (timetableExists, todoExists, recordExists, calendarTaskExists) to prevent data accumulation on repeated runs
- Learning-style personalization: Templates vary by 시각형, 청각형, 읽기/쓰기형, 운동형 styles
- MBTI personalization: Additional todos based on E/I and J/P preferences
- Counter-based todo generation: 3 distinct personalized todos per subject walking entire template list

### School-Level Timetable Templates
- Created `server/data/timetableTemplates.ts` with templates for elementary (40min, 6 periods), middle (45min, 7 periods), and high school (50min, 9 periods including 0교시)
- Templates include proper Korean school time structure with lunch breaks
- Planner auto-generation now uses school-level specific timetable templates
- Added `/api/timetable/add-subject` endpoint to add subjects to timetable or replace existing subjects
- Implemented UI dialog in settings page that asks if user wants to add new subject to timetable after creation
- Subject replacement feature allows users to swap one subject's timetable slots with another

## Recent Changes (November 25, 2025)
- Added metacognition planner with verification questions feature
- Created questions jsonb field in metacognitionChecks schema for storing verification problems
- Implemented QuestionsPanel component for interactive question-answering experience
- Added seed data with 30+ curriculum concepts covering all major subjects
- Created difficulty-based question display (상/중/하) with color-coded badges
- Implemented automatic score calculation based on question results
- Connected questions completion to verification flow for seamless tracking

## Recent Changes (November 15, 2025)
- Added learning resources section to learning test results page with accordion-based organization
- Created comprehensive animal type guide page with both test types (4 types and 9 types)
- Integrated educational video resources for learning strategies and styles
- Added MBTI learning recommendations page with personalized study strategies
- Enhanced navigation with new sidebar menu items for educational resources
- Implemented proper data-testid coverage for all interactive elements for testing support
- Implemented calendar functionality with month/year selection, task display in grid, and popup dialogs
- Fixed backend month filtering with proper range queries and input validation
- Resolved timezone issues in date filtering using deterministic string-based ranges
- Implemented Google OAuth 2.0 user authentication system with session management
- Added users table to database with Google profile information
- Implemented secure OAuth flow with CSRF protection and session fixation prevention
- Added login/logout UI to home page and header with user profile display
- Separated OAuth flows for Calendar API and user authentication for better security