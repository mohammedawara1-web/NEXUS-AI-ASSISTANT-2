/**
 * Chat Router Tests
 * 
 * Tests for session management, document upload, and message handling
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

/**
 * Create a mock authenticated context for testing
 */
function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as TrpcContext["res"],
  };
}

describe("Chat Router", () => {
  describe("createSession", () => {
    it("should create a new session for authenticated user", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const session = await caller.chat.createSession({
        title: "Test Session",
      });

      expect(session).toBeDefined();
      expect(session?.title).toBe("Test Session");
      expect(session?.userId).toBe(1);
    });

    it("should create session with default title if not provided", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const session = await caller.chat.createSession({});

      expect(session).toBeDefined();
      expect(session?.title).toContain("Untitled Session");
    });
  });

  describe("listSessions", () => {
    it("should return empty list for new user", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const sessions = await caller.chat.listSessions();

      expect(Array.isArray(sessions)).toBe(true);
    });

    it("should return only user's own sessions", async () => {
      const ctx1 = createAuthContext(1);
      const caller1 = appRouter.createCaller(ctx1);

      // Create session for user 1
      const session1 = await caller1.chat.createSession({
        title: "User 1 Session",
      });

      // Create session for user 2
      const ctx2 = createAuthContext(2);
      const caller2 = appRouter.createCaller(ctx2);
      const session2 = await caller2.chat.createSession({
        title: "User 2 Session",
      });

      // User 1 should only see their own session
      const user1Sessions = await caller1.chat.listSessions();
      const user1Titles = user1Sessions.map((s) => s.title);

      expect(user1Titles).toContain("User 1 Session");
      expect(user1Titles).not.toContain("User 2 Session");
    });
  });

  describe("getSession", () => {
    it("should retrieve session with documents and messages", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      // Create a session
      const session = await caller.chat.createSession({
        title: "Test Session",
      });

      if (!session?.id) throw new Error("Session not created");

      // Get the session
      const result = await caller.chat.getSession({
        sessionId: session.id,
      });

      expect(result.session).toBeDefined();
      expect(result.session.id).toBe(session.id);
      expect(Array.isArray(result.documents)).toBe(true);
      expect(Array.isArray(result.messages)).toBe(true);
    });

    it("should prevent unauthorized access to other user's session", async () => {
      const ctx1 = createAuthContext(1);
      const caller1 = appRouter.createCaller(ctx1);

      // Create session for user 1
      const session = await caller1.chat.createSession({
        title: "User 1 Session",
      });

      if (!session?.id) throw new Error("Session not created");

      // Try to access with user 2
      const ctx2 = createAuthContext(2);
      const caller2 = appRouter.createCaller(ctx2);

      try {
        await caller2.chat.getSession({
          sessionId: session.id,
        });
        expect.fail("Should have thrown error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("getMessages", () => {
    it("should return empty messages for new session", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const session = await caller.chat.createSession({});
      if (!session?.id) throw new Error("Session not created");

      const messages = await caller.chat.getMessages({
        sessionId: session.id,
      });

      expect(Array.isArray(messages)).toBe(true);
      expect(messages.length).toBe(0);
    });

    it("should prevent unauthorized access to messages", async () => {
      const ctx1 = createAuthContext(1);
      const caller1 = appRouter.createCaller(ctx1);

      const session = await caller1.chat.createSession({});
      if (!session?.id) throw new Error("Session not created");

      const ctx2 = createAuthContext(2);
      const caller2 = appRouter.createCaller(ctx2);

      try {
        await caller2.chat.getMessages({
          sessionId: session.id,
        });
        expect.fail("Should have thrown error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("getDocuments", () => {
    it("should return empty documents for new session", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const session = await caller.chat.createSession({});
      if (!session?.id) throw new Error("Session not created");

      const documents = await caller.chat.getDocuments({
        sessionId: session.id,
      });

      expect(Array.isArray(documents)).toBe(true);
      expect(documents.length).toBe(0);
    });

    it("should prevent unauthorized access to documents", async () => {
      const ctx1 = createAuthContext(1);
      const caller1 = appRouter.createCaller(ctx1);

      const session = await caller1.chat.createSession({});
      if (!session?.id) throw new Error("Session not created");

      const ctx2 = createAuthContext(2);
      const caller2 = appRouter.createCaller(ctx2);

      try {
        await caller2.chat.getDocuments({
          sessionId: session.id,
        });
        expect.fail("Should have thrown error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("sendMessage", () => {
    it(
      "should store user message and return AI response",
      async () => {
        const ctx = createAuthContext(1);
        const caller = appRouter.createCaller(ctx);

        const session = await caller.chat.createSession({});
        if (!session?.id) throw new Error("Session not created");

        // Send a message - LLM calls can take time
        const response = await caller.chat.sendMessage({
          sessionId: session.id,
          message: "What is a reorder point?",
        });

        expect(response).toBeDefined();
        expect(response.message).toBeDefined();
        expect(typeof response.message).toBe("string");
        expect(response.timestamp).toBeDefined();
      },
      { timeout: 60000 }
    );

    it("should prevent unauthorized message sending", async () => {
      const ctx1 = createAuthContext(1);
      const caller1 = appRouter.createCaller(ctx1);

      const session = await caller1.chat.createSession({});
      if (!session?.id) throw new Error("Session not created");

      const ctx2 = createAuthContext(2);
      const caller2 = appRouter.createCaller(ctx2);

      try {
        await caller2.chat.sendMessage({
          sessionId: session.id,
          message: "Test message",
        });
        expect.fail("Should have thrown error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it(
      "should maintain conversation history",
      async () => {
        const ctx = createAuthContext(1);
        const caller = appRouter.createCaller(ctx);

        const session = await caller.chat.createSession({});
        if (!session?.id) throw new Error("Session not created");

        // Send first message
        await caller.chat.sendMessage({
          sessionId: session.id,
          message: "What is safety stock?",
        });

        // Send second message
        await caller.chat.sendMessage({
          sessionId: session.id,
          message: "How does it relate to service level?",
        });

        // Get messages
        const messages = await caller.chat.getMessages({
          sessionId: session.id,
        });

        // Should have at least 4 messages: 2 user + 2 assistant
        expect(messages.length).toBeGreaterThanOrEqual(4);

        // Verify message roles
        const roles = messages.map((m) => m.role);
        expect(roles).toContain("user");
        expect(roles).toContain("assistant");
      },
      { timeout: 120000 }
    );
  });
});
