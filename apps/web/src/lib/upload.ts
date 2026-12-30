export type FileProblem = "badType" | "tooLarge";

const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Early feedback only; the server must check the content again. */
export function checkFile({ type, size }: { type: string; size: number }): FileProblem | null {
  if (!allowed.includes(type)) return "badType";
  return size > MAX_UPLOAD_BYTES ? "tooLarge" : null;
}
