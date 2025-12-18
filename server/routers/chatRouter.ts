/**
 * Chat Router - tRPC procedures for chatbot functionality
 * 
 * Handles:
 * - Session creation and management
 * - PDF upload and text extraction
 * - Message history retrieval
 * - AI response generation with document context
 */

import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createSession,
  getSessionById,
  getUserSessions,
  uploadDocument,
  getSessionDocuments,
  addMessage,
  getSessionMessages,
} from "../db";
import { processPdfFile, validatePdfFile } from "../pdfExtractor";
import { constructAcademicPrompt } from "../systemPrompt";
import { invokeLLM } from "../_core/llm";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

/**
 * Chat router with all session and message procedures
 */
export const chatRouter = router({
  /**
   * Create a new chat session
   */
  createSession: protectedProcedure
    .input(
      z.object({
        title: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await createSession(ctx.user.id, input.title);
      const sessions = await getUserSessions(ctx.user.id);
      return sessions[sessions.length - 1] || null;
    }),

  /**
   * Get all sessions for the current user
   */
  listSessions: protectedProcedure.query(async ({ ctx }) => {
    const sessions = await getUserSessions(ctx.user.id);
    return sessions;
  }),

  /**
   * Get a specific session with its documents and messages
   */
  getSession: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await getSessionById(input.sessionId);
      
      if (!session || session.userId !== ctx.user.id) {
        throw new Error("Session not found or unauthorized");
      }

      const documents = await getSessionDocuments(input.sessionId);
      const messages = await getSessionMessages(input.sessionId);

      return {
        session,
        documents,
        messages,
      };
    }),

  /**
   * Upload a PDF file to a session
   * 
   * Validates file, extracts text, and stores in database
   */
  uploadPdf: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        fileName: z.string(),
        fileData: z.string(), // Base64 encoded file data
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify session ownership
      const session = await getSessionById(input.sessionId);
      if (!session || session.userId !== ctx.user.id) {
        throw new Error("Session not found or unauthorized");
      }

      // Create temporary file from base64 data
      const tempDir = os.tmpdir();
      const tempFilePath = path.join(tempDir, `upload-${Date.now()}.pdf`);

      try {
        // Write file from base64
        const buffer = Buffer.from(input.fileData, "base64");
        fs.writeFileSync(tempFilePath, buffer);

        // Validate and process PDF
        const pdfData = await processPdfFile(tempFilePath, input.fileName);

        // Store in database
        const result = await uploadDocument(
          input.sessionId,
          pdfData.fileName,
          pdfData.fileSize,
          pdfData.text
        );

        return {
          success: true,
          fileName: pdfData.fileName,
          fileSize: pdfData.fileSize,
          textLength: pdfData.text.length,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`PDF upload failed: ${errorMessage}`);
      } finally {
        // Clean up temporary file
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      }
    }),

  /**
   * Get documents for a session
   */
  getDocuments: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await getSessionById(input.sessionId);
      if (!session || session.userId !== ctx.user.id) {
        throw new Error("Session not found or unauthorized");
      }

      return await getSessionDocuments(input.sessionId);
    }),

  /**
   * Get message history for a session
   */
  getMessages: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await getSessionById(input.sessionId);
      if (!session || session.userId !== ctx.user.id) {
        throw new Error("Session not found or unauthorized");
      }

      return await getSessionMessages(input.sessionId);
    }),

  /**
   * Send a message and get AI response
   * 
   * This is the core chat functionality:
   * 1. Store user message
   * 2. Retrieve document context
   * 3. Get conversation history
   * 4. Call LLM with academic system prompt
   * 5. Store and return AI response
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        message: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify session ownership
      const session = await getSessionById(input.sessionId);
      if (!session || session.userId !== ctx.user.id) {
        throw new Error("Session not found or unauthorized");
      }

      // Store user message
      await addMessage(input.sessionId, "user", input.message);

      // Get conversation history and documents
      const messages = await getSessionMessages(input.sessionId);
      const documents = await getSessionDocuments(input.sessionId);

      // Prepare document context (combine all uploaded documents)
      let documentContext = "";
      if (documents && documents.length > 0) {
        documentContext = documents
          .map(
            (doc) =>
              `## Document: ${doc.fileName}\n\n${doc.extractedText || ""}`
          )
          .join("\n\n---\n\n");
      }

      // Convert message history to LLM format (exclude current user message)
      const conversationHistory = messages
        .slice(0, -1) // Exclude the message we just added
        .map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

      // Construct academic prompt
      const llmMessages = constructAcademicPrompt(
        input.message,
        documentContext,
        conversationHistory
      );

      // Call LLM
      let aiResponse = "";
      try {
        const result = await invokeLLM({
          messages: llmMessages as any,
        });

        const content = result.choices[0]?.message?.content;
        aiResponse = typeof content === "string" ? content : "Unable to generate response";
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        aiResponse = `Error generating response: ${errorMessage}`;
      }

      // Store AI response
      await addMessage(input.sessionId, "assistant", aiResponse);

      return {
        message: aiResponse,
        timestamp: new Date(),
      };
    }),
});
