import path from "path";
import { sha256Hex } from "@/lib/recruitment/crypto";

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
]);

export const ALLOWED_UPLOAD_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);

export interface FileSecurityScanResult {
  allowed: boolean;
  sanitizedName: string;
  detectedType: string;
  sha256: string;
  scanStatus: "clean" | "flagged" | "rejected";
  scanSummary: string;
}

const EICAR_SIGNATURE =
  "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*";

export function sanitizeFilename(rawName: string): string {
  const base = path.basename(rawName || "document").replace(/[^\w.\- ]+/g, "_");
  const collapsed = base.replace(/\s+/g, "_").replace(/_{2,}/g, "_");
  return collapsed.slice(0, 120) || "document";
}

function detectMagicType(buf: Buffer): string | null {
  if (buf.length < 4) return null;

  // PDF: %PDF-
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // DOCX (ZIP container): PK 03 04
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  // DOC (OLE2): D0 CF 11 E0 A1 B1 1A E1
  if (
    buf.length >= 8 &&
    buf[0] === 0xd0 &&
    buf[1] === 0xcf &&
    buf[2] === 0x11 &&
    buf[3] === 0xe0
  ) {
    return "application/msword";
  }

  return null;
}

export function scanAndValidateFile(
  buffer: Buffer,
  originalName: string,
  declaredMime: string
): FileSecurityScanResult {
  const sanitizedName = sanitizeFilename(originalName);
  const ext = path.extname(sanitizedName).toLowerCase();
  const sha256 = sha256Hex(buffer);

  if (buffer.length === 0) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: "empty",
      sha256,
      scanStatus: "rejected",
      scanSummary: "Uploaded file is empty.",
    };
  }

  if (buffer.length > MAX_ATTACHMENT_BYTES) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: declaredMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: "File exceeds maximum allowed size of 5 MB.",
    };
  }

  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: declaredMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: `Unsupported file extension (${ext || "none"}). Allowed: PDF, DOC, DOCX, PNG, JPG.`,
    };
  }

  const magicMime = detectMagicType(buffer);
  if (!magicMime) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: "unknown",
      sha256,
      scanStatus: "rejected",
      scanSummary: "File signature did not match an allowed document or image format.",
    };
  }

  // Ensure extension matches magic header
  const extMimeMatches =
    (ext === ".pdf" && magicMime === "application/pdf") ||
    (ext === ".png" && magicMime === "image/png") ||
    ((ext === ".jpg" || ext === ".jpeg") && magicMime === "image/jpeg") ||
    (ext === ".docx" &&
      magicMime ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document") ||
    (ext === ".doc" && magicMime === "application/msword");

  if (!extMimeMatches) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: magicMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: `File extension (${ext}) does not match file content signature (${magicMime}).`,
    };
  }

  // Malware & active-content heuristic checks
  // 1. Executable signatures inside payload
  if (
    (buffer[0] === 0x4d && buffer[1] === 0x5a) || // PE/MZ
    (buffer[0] === 0x7f && buffer.subarray(1, 4).toString("ascii") === "ELF")
  ) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: magicMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: "Executable binary detected and blocked.",
    };
  }

  const textInspect = buffer.subarray(0, Math.min(buffer.length, 512 * 1024)).toString("latin1");

  // 2. EICAR test signature
  if (textInspect.includes(EICAR_SIGNATURE)) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: magicMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: "Malware signature (EICAR) detected and quarantined.",
    };
  }

  // 3. Dangerous PDF active actions / scripts
  if (magicMime === "application/pdf") {
    const suspiciousPdf = /\/(?:JavaScript|JS|Launch|OpenAction|RichMedia|SubmitForm)\b/i;
    if (suspiciousPdf.test(textInspect)) {
      return {
        allowed: false,
        sanitizedName,
        detectedType: magicMime,
        sha256,
        scanStatus: "rejected",
        scanSummary: "PDF contains active JavaScript or launch actions and was rejected for security.",
      };
    }
  }

  // 4. Office macro detection (vbaProject.bin inside DOCX ZIP)
  if (
    magicMime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" &&
    textInspect.includes("vbaProject.bin")
  ) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: magicMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: "Macro-enabled Word document detected and rejected.",
    };
  }

  // 5. Embedded HTML/script polyglot check
  if (/<script[\s>]/i.test(textInspect)) {
    return {
      allowed: false,
      sanitizedName,
      detectedType: magicMime,
      sha256,
      scanStatus: "rejected",
      scanSummary: "Embedded script tag detected and rejected.",
    };
  }

  return {
    allowed: true,
    sanitizedName,
    detectedType: magicMime,
    sha256,
    scanStatus: "clean",
    scanSummary: "Passed magic-byte verification and heuristic malware scan.",
  };
}
