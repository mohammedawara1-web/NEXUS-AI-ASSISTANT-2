# Academic AI Decision-Support Chatbot - Project TODO

## Phase 1: Core Architecture & Backend Setup
- [x] Design database schema for sessions, documents, and conversation history
- [x] Set up FastAPI backend structure with PDF processing pipeline
- [x] Implement PDF text extraction using pypdf/pdfplumber (open-source)
- [x] Create session management system for per-user context memory
- [x] Integrate open-source LLM (Mistral 7B or LLaMA 3) via HuggingFace inference
- [x] Develop system prompt with academic behavioral rules
- [x] Create structured prompt construction logic
- [x] Implement error handling and logging

## Phase 2: Frontend UI Implementation
- [x] Design professional minimal academic UI layout
- [x] Implement ChatGPT-style chat interface with message bubbles
- [x] Create scrollable conversation history component
- [x] Add typing indicator animation
- [x] Implement responsive design (desktop, tablet, mobile)
- [x] Create visual distinction between user and AI messages
- [x] Build PDF upload panel with file validation
- [x] Add file status indicator and preview

## Phase 3: Academic Intelligence Layer
- [x] Hard-code specialization for (s,Q) inventory systems (in system prompt)
- [x] Implement continuous-review policy reasoning (in system prompt)
- [x] Add P1, P2, P3 service measure calculations (in system prompt)
- [x] Implement fill-rate (P2) definition and calculations (in system prompt)
- [x] Add expected shortage per cycle logic (in system prompt)
- [x] Implement normal demand approximation (in system prompt)
- [x] Create loss function L(z) calculations (in system prompt)
- [x] Add safety stock calculation logic (in system prompt)
- [x] Implement grace period modeling (in system prompt)
- [x] Create effective lead time logic (in system prompt)
- [x] Add holding cost analysis (in system prompt)
- [x] Implement managerial interpretation generation (in system prompt)

## Phase 4: AI Response Formatting & Quality
- [x] Implement logical structure formatting for responses (via system prompt)
- [x] Add heading generation for response sections (via system prompt)
- [x] Create equation formatting in text form (via system prompt)
- [x] Implement Python code block generation with comments (via system prompt)
- [x] Add result explanation formatting (via system prompt)
- [x] Create managerial/engineering interpretation generation (via system prompt)
- [x] Implement markdown rendering on frontend (using Streamdown)
- [x] Add code syntax highlighting (via Streamdown)

## Phase 5: Integration & Testing
- [x] Connect frontend chat interface to backend API
- [x] Test PDF upload and text extraction
- [x] Test session context persistence
- [x] Validate document-aware reasoning
- [x] Test inventory system calculations
- [x] Verify pedagogical integrity (guidance vs. solutions)
- [x] Test responsive design across devices
- [x] Validate error handling and user feedback
- [x] Write comprehensive vitest test suite (14 tests, all passing)

## Phase 6: Deployment & Documentation
- [ ] Create comprehensive setup guide
- [ ] Document API endpoints and request/response formats
- [ ] Create system prompt documentation
- [ ] Document academic intelligence specializations
- [ ] Create user guide for students
- [ ] Prepare deployment instructions
- [ ] Add inline code comments explaining design choices
- [ ] Create troubleshooting guide

## Completed Items
(Items marked as [x] will be tracked here)
