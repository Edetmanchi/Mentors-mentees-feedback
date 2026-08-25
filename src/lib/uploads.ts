import type { MailAttachment } from "@/lib/mail";

/** Per-file ceiling. Gmail rejects messages above ~25 MB in total. */
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_TOTAL_BYTES = 20 * 1024 * 1024; // 20 MB
export const MAX_FILES = 8;

export const ACCEPTED_EXTENSIONS = [
  ".ppt",
  ".pptx",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
  ".png",
  ".jpg",
  ".jpeg",
  ".zip",
] as const;

/** Value for an <input type="file" accept="..."> attribute. */
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.join(",");

function extensionOf(filename: string) {
  const dot = filename.lastIndexOf(".");
  return dot === -1 ? "" : filename.slice(dot).toLowerCase();
}

export function isAcceptedFile(filename: string) {
  return (ACCEPTED_EXTENSIONS as readonly string[]).includes(extensionOf(filename));
}

/** Strips path separators so a crafted filename cannot escape the attachment name. */
function safeFilename(filename: string) {
  return filename.replace(/[\\/]/g, "_").replace(/[\r\n]/g, "").slice(0, 160) || "attachment";
}

export interface UploadResult {
  attachments: MailAttachment[];
  error?: string;
}

/**
 * Turns the uploaded FormData entries into nodemailer attachments,
 * rejecting anything oversized or of an unexpected type.
 */
export async function collectAttachments(files: File[]): Promise<UploadResult> {
  if (files.length === 0) return { attachments: [] };

  if (files.length > MAX_FILES) {
    return { attachments: [], error: `Please attach no more than ${MAX_FILES} files.` };
  }

  let total = 0;
  const attachments: MailAttachment[] = [];

  for (const file of files) {
    if (!isAcceptedFile(file.name)) {
      return { attachments: [], error: `"${file.name}" is not an accepted file type.` };
    }
    if (file.size > MAX_FILE_BYTES) {
      return {
        attachments: [],
        error: `"${file.name}" is larger than ${MAX_FILE_BYTES / (1024 * 1024)} MB.`,
      };
    }

    total += file.size;
    if (total > MAX_TOTAL_BYTES) {
      return {
        attachments: [],
        error: `Your attachments add up to more than ${MAX_TOTAL_BYTES / (1024 * 1024)} MB in total.`,
      };
    }

    attachments.push({
      filename: safeFilename(file.name),
      content: Buffer.from(await file.arrayBuffer()),
      contentType: file.type || "application/octet-stream",
    });
  }

  return { attachments };
}
