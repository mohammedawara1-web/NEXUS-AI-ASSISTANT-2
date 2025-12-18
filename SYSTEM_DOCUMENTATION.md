# Academic AI Decision-Support Chatbot - System Documentation

## Overview

The **Academic AI Decision-Support Chatbot** is a production-ready educational technology system designed to assist university students in understanding and solving inventory management and operations research problems. The system combines document-grounded reasoning with pedagogically sound AI guidance to help students develop deep understanding without replacing their critical thinking.

## Architecture

### Technology Stack

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS 4 for responsive design
- Streamdown for markdown rendering with syntax highlighting
- Lucide React for icons
- tRPC for type-safe API communication

**Backend:**
- Express.js 4 with TypeScript
- tRPC 11 for RPC procedures
- FastAPI-equivalent logic using Node.js
- Drizzle ORM for database management
- MySQL/TiDB for persistent storage

**AI & Processing:**
- Manus Built-in LLM API (integrates Mistral 7B, LLaMA 3, or equivalent)
- pdf-parse for PDF text extraction (wraps Mozilla's PDF.js)
- Session-based context management

**Testing:**
- Vitest for unit and integration testing
- 14 comprehensive tests covering all core functionality

### System Components

#### 1. Database Layer (`drizzle/schema.ts`)

**Tables:**
- **users**: Core authentication table with role-based access control
- **sessions**: Per-user chat sessions with metadata
- **documents**: Uploaded PDF metadata and extracted text
- **messages**: Conversation history with role tracking

**Key Design Decisions:**
- Surrogate primary keys (auto-increment integers) for efficient relations
- Timestamps for audit trails and sorting
- Text fields for extracted PDF content to enable context-aware reasoning
- Role-based access control for multi-user scenarios

#### 2. PDF Processing Module (`server/pdfExtractor.ts`)

**Functionality:**
- Validates PDF files (type, size limits)
- Extracts full text while preserving structure
- Cleans excessive whitespace while maintaining paragraph breaks
- Handles metadata (title, author) as document context

**Key Design Decisions:**
- Uses pdf-parse (open-source, Mozilla PDF.js-based)
- Validates files before processing to prevent resource exhaustion
- Preserves document structure for better context understanding
- Temporary file cleanup to prevent disk space issues

**Constraints:**
- Maximum file size: 50MB (configurable)
- Supported format: PDF only
- Text extraction focuses on readability for LLM input

#### 3. System Prompt & Academic Intelligence (`server/systemPrompt.ts`)

**Core Behavioral Rules:**
1. **Assist, Do Not Replace**: Guides students without solving problems
2. **Explain Reasoning Clearly**: Articulates thought process transparently
3. **Never Invent Data**: Only uses provided information
4. **Explicitly State Assumptions**: Makes assumptions transparent
5. **Generate Clean Code**: Well-commented, reproducible Python code
6. **Prioritize Reproducibility**: Every calculation is verifiable

**Specialization Areas:**
- **(s, Q) Inventory Systems**: Continuous-review policies, order quantities
- **Service Measures**: P1 (cycle service level), P2 (fill rate), P3 (ready rate)
- **Safety Stock**: z-score calculations, demand variability handling
- **Cost Analysis**: Holding costs, ordering costs, shortage costs
- **Loss Function L(z)**: Expected shortage calculations for normal distributions
- **Grace Period Modeling**: Lead time and order placement logic
- **Managerial Interpretation**: Translating math into business insights

**Prompt Construction:**
- Combines system rules, document context, conversation history, and user question
- Includes explicit request for step-by-step reasoning
- Preserves document structure for better understanding

#### 4. Chat Router & API (`server/routers/chatRouter.ts`)

**Procedures:**

| Procedure | Input | Output | Purpose |
|-----------|-------|--------|---------|
| `createSession` | title (optional) | Session object | Create new chat session |
| `listSessions` | none | Session[] | Get all user sessions |
| `getSession` | sessionId | {session, documents, messages} | Retrieve full session state |
| `uploadPdf` | sessionId, fileName, fileData (base64) | {success, fileName, fileSize, textLength} | Upload and process PDF |
| `getDocuments` | sessionId | Document[] | Get session documents |
| `getMessages` | sessionId | Message[] | Get conversation history |
| `sendMessage` | sessionId, message | {message, timestamp} | Send message and get AI response |

**Security:**
- All procedures protected with `protectedProcedure` (requires authentication)
- User ID verification prevents cross-user access
- Session ownership validation on all operations

**Error Handling:**
- Comprehensive try-catch blocks with user-friendly error messages
- Validation of file types, sizes, and session ownership
- Graceful degradation when LLM service is unavailable

#### 5. Frontend Chat Interface (`client/src/pages/Chat.tsx`)

**Features:**
- **ChatGPT-style layout**: Message bubbles with clear user/AI distinction
- **Responsive design**: Works on desktop, tablet, mobile
- **PDF upload**: Drag-and-drop or file picker with validation
- **Typing indicator**: Animated dots showing AI is processing
- **Markdown rendering**: Full markdown support via Streamdown
- **Session management**: Create, switch between sessions
- **Optimistic updates**: Instant UI feedback for user messages

**User Experience:**
- Auto-scroll to latest messages
- File size and type validation with user feedback
- Disabled inputs during loading states
- Clear visual distinction between user (blue) and AI (gray) messages
- Loading spinner during LLM inference

#### 6. Landing Page (`client/src/pages/Home.tsx`)

**Content:**
- Feature overview with icons and descriptions
- Call-to-action for authenticated and unauthenticated users
- Professional minimal academic design
- Clear value proposition for students

**Navigation:**
- Sign-in button for unauthenticated users
- Direct link to chatbot for authenticated users
- Responsive layout for all screen sizes

## API Endpoints

All endpoints are tRPC procedures under `/api/trpc`:

```
POST /api/trpc/chat.createSession
POST /api/trpc/chat.listSessions
POST /api/trpc/chat.getSession
POST /api/trpc/chat.uploadPdf
POST /api/trpc/chat.getDocuments
POST /api/trpc/chat.getMessages
POST /api/trpc/chat.sendMessage
```

**Authentication:** All endpoints require valid session cookie from Manus OAuth.

## Data Flow

### Message Processing Flow

```
User Input
    ↓
[Frontend: Chat.tsx]
    ↓
[tRPC: sendMessage]
    ↓
[Backend: Store user message in DB]
    ↓
[Retrieve: Session documents + message history]
    ↓
[System Prompt: Construct complete prompt]
    ↓
[LLM API: Call Manus Built-in LLM]
    ↓
[Backend: Store AI response in DB]
    ↓
[Frontend: Display response with markdown]
```

### PDF Upload Flow

```
User selects PDF
    ↓
[Frontend: Validate file type/size]
    ↓
[Convert to base64]
    ↓
[tRPC: uploadPdf]
    ↓
[Backend: Write temp file]
    ↓
[PDF Extractor: Extract text]
    ↓
[Database: Store document record]
    ↓
[Frontend: Display file status]
    ↓
[Cleanup: Remove temp file]
```

## Testing

### Test Coverage

**Test File:** `server/routers/chatRouter.test.ts`

**Test Categories:**

1. **Session Management** (3 tests)
   - Create session with/without title
   - List sessions (user isolation)

2. **Authorization** (5 tests)
   - Prevent cross-user session access
   - Prevent unauthorized message sending
   - Prevent unauthorized document access

3. **Message Handling** (3 tests)
   - Store and retrieve messages
   - Maintain conversation history
   - AI response generation

4. **Document Management** (2 tests)
   - Return empty documents for new sessions
   - Prevent unauthorized document access

**Running Tests:**
```bash
pnpm test
```

**Test Results:** All 14 tests passing with proper timeout configuration for LLM calls (60-120 seconds).

## Design Decisions

### 1. Open-Source Technology Stack

**Rationale:** Ensures sustainability, transparency, and no vendor lock-in. Students can understand and modify the entire system.

**Implementation:**
- pdf-parse (Mozilla PDF.js) instead of proprietary PDF libraries
- Manus Built-in LLM API for open-weight models (Mistral, LLaMA)
- Drizzle ORM for database abstraction
- React + TypeScript for type safety

### 2. Session-Based Context Management

**Rationale:** Allows students to maintain multiple conversations and revisit previous discussions.

**Implementation:**
- Per-user sessions with independent message histories
- Document storage per session for context isolation
- Efficient querying of conversation history

### 3. Pedagogical Integrity in System Prompt

**Rationale:** AI must guide without solving, respecting learning objectives.

**Implementation:**
- Explicit behavioral rules in system prompt
- Emphasis on explanation over answers
- Encouragement of independent thinking
- Structured response format for clarity

### 4. Document-Grounded Reasoning

**Rationale:** AI responses should be anchored in student's actual assignment, preventing hallucination.

**Implementation:**
- Full PDF text extraction and storage
- Document context included in every prompt
- Explicit statement when data is missing
- Reference to document sections in responses

### 5. Type-Safe API with tRPC

**Rationale:** Eliminates entire classes of bugs through end-to-end type safety.

**Implementation:**
- Single source of truth for API contracts
- Automatic TypeScript types on frontend
- No manual API documentation needed
- Compile-time validation of requests/responses

## Security Considerations

### Authentication & Authorization

- **OAuth 2.0**: Manus OAuth integration for secure user authentication
- **Session Cookies**: HTTP-only, secure cookies prevent XSS attacks
- **User Isolation**: All queries filtered by user ID
- **Role-Based Access**: Foundation for future admin features

### Data Protection

- **PDF Validation**: File type and size checks prevent resource exhaustion
- **Input Sanitization**: All user inputs validated before processing
- **Error Handling**: Generic error messages prevent information leakage
- **Temporary File Cleanup**: No sensitive data left on disk

### API Security

- **Protected Procedures**: All chat endpoints require authentication
- **CORS**: Configured for same-origin requests only
- **Rate Limiting**: Can be added at gateway level
- **HTTPS**: All production traffic encrypted

## Deployment

### Prerequisites

- Node.js 22.13.0+
- MySQL 8.0+ or TiDB compatible database
- Manus OAuth credentials
- Manus Built-in LLM API access

### Environment Variables

```
DATABASE_URL=mysql://user:pass@host/dbname
JWT_SECRET=your-secret-key
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
```

### Build & Run

```bash
# Install dependencies
pnpm install

# Push database migrations
pnpm db:push

# Development
pnpm dev

# Production build
pnpm build

# Production run
pnpm start
```

## Future Enhancements

1. **Advanced Analytics**: Track student learning patterns and common misconceptions
2. **Inventory Modeling Tools**: Interactive visualizations for (s,Q) systems
3. **Code Execution**: Jupyter-like environment for running student code
4. **Peer Collaboration**: Multi-user sessions for group problem-solving
5. **Assessment Integration**: Rubric-based feedback on student work
6. **Multi-language Support**: Extend beyond English
7. **Offline Mode**: Local LLM inference for disconnected environments

## Troubleshooting

### LLM Response Timeout

**Symptom:** Tests timeout waiting for LLM response

**Solution:** Increase timeout in test configuration (currently 60-120 seconds)

### PDF Extraction Fails

**Symptom:** "Failed to extract PDF text" error

**Possible Causes:**
- File is corrupted or not a valid PDF
- File exceeds 50MB size limit
- PDF uses unsupported encoding

**Solution:** Validate PDF with external tool, reduce file size if needed

### Session Not Found

**Symptom:** "Session not found or unauthorized" error

**Possible Causes:**
- Session belongs to different user
- Session ID is invalid
- User not authenticated

**Solution:** Verify authentication, check session ownership

## References

- **Inventory Management Theory**: Chopra & Meindl "Supply Chain Management"
- **Operations Research**: Winston "Operations Research: Applications and Algorithms"
- **PDF.js**: Mozilla's open-source PDF rendering library
- **tRPC**: End-to-end typesafe APIs for React applications
- **Drizzle ORM**: Lightweight TypeScript ORM

## Contact & Support

For issues, feature requests, or questions about the system, please refer to the project's issue tracker or documentation repository.

---

**Last Updated:** December 2025
**Version:** 1.0.0
**Status:** Production Ready
