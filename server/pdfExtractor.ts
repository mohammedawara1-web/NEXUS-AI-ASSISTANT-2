/**
 * PDF Text Extraction Module
 * 
 * This module handles PDF file processing using open-source libraries.
 * It extracts full text while attempting to preserve document structure
 * (headings, formulas, spacing).
 */

import * as fs from "fs";
import * as path from "path";

/**
 * Extract text from a PDF file
 * 
 * @param filePath - Path to the PDF file
 * @returns Extracted text content with preserved structure
 */
export async function extractPdfText(filePath: string): Promise<string> {
  try {
    // Validate file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`PDF file not found: ${filePath}`);
    }

    const extractedText = await extractWithPdfjs(filePath);
    return extractedText;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to extract PDF text: ${errorMessage}`);
  }
}

/**
 * Extract text using pdf-parse library (open-source)
 * 
 * This implementation uses pdf-parse which wraps PDF.js (Mozilla's open-source PDF library)
 */
async function extractWithPdfjs(filePath: string): Promise<string> {
  // Dynamically import pdf-parse
  const PdfParse = require("pdf-parse");
  const fileBuffer = fs.readFileSync(filePath);

  try {
    const data = await PdfParse(fileBuffer);
    
    // Extract text from all pages
    let fullText = "";
    
    // Add metadata as context
    if (data.info) {
      fullText += `[Document Title: ${data.info.Title || "Untitled"}]\n`;
      if (data.info.Author) {
        fullText += `[Author: ${data.info.Author}]\n`;
      }
      fullText += "\n";
    }

    // Add page content
    fullText += data.text || "";

    // Clean up excessive whitespace while preserving structure
    fullText = cleanExtractedText(fullText);

    return fullText;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`PDF extraction failed: ${errorMessage}`);
  }
}

/**
 * Clean extracted text while preserving structure
 * 
 * - Removes excessive blank lines
 * - Normalizes whitespace
 * - Preserves paragraph breaks
 * - Maintains formula spacing
 */
function cleanExtractedText(text: string): string {
  // Normalize line endings
  let cleaned = text.replace(/\r\n/g, "\n");

  // Remove excessive blank lines (more than 2 consecutive)
  cleaned = cleaned.replace(/\n\n\n+/g, "\n\n");

  // Remove leading/trailing whitespace from lines
  cleaned = cleaned
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");

  // Remove leading/trailing whitespace from the entire text
  cleaned = cleaned.trim();

  return cleaned;
}

/**
 * Validate PDF file before processing
 * 
 * @param filePath - Path to the file to validate
 * @param maxSizeMB - Maximum allowed file size in MB (default: 50)
 * @returns true if file is valid, throws error otherwise
 */
export function validatePdfFile(
  filePath: string,
  maxSizeMB: number = 50
): boolean {
  // Check file exists
  if (!fs.existsSync(filePath)) {
    throw new Error("File does not exist");
  }

  // Check file extension
  const ext = path.extname(filePath).toLowerCase();
  if (ext !== ".pdf") {
    throw new Error("File must be a PDF");
  }

  // Check file size
  const stats = fs.statSync(filePath);
  const sizeMB = stats.size / (1024 * 1024);
  if (sizeMB > maxSizeMB) {
    throw new Error(`File size (${sizeMB.toFixed(2)}MB) exceeds maximum (${maxSizeMB}MB)`);
  }

  return true;
}

/**
 * Extract text from PDF and return metadata
 * 
 * @param filePath - Path to PDF file
 * @param fileName - Original file name
 * @returns Object containing extracted text and metadata
 */
export async function processPdfFile(
  filePath: string,
  fileName: string
): Promise<{
  text: string;
  fileName: string;
  fileSize: number;
}> {
  // Validate file
  validatePdfFile(filePath);

  // Get file size
  const stats = fs.statSync(filePath);
  const fileSize = stats.size;

  // Extract text
  const text = await extractPdfText(filePath);

  return {
    text,
    fileName,
    fileSize,
  };
}
