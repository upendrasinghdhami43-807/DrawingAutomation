import { access, readFile } from "node:fs/promises";
import path from "node:path";

export const MANUAL_TOTAL_PAGES = 89;

const PAGE_PATTERN = /^[1-9][0-9]*$/;

export const isManualEnabled = (): boolean => process.env.NODE_ENV !== "production";

async function resolveManualDir(): Promise<string | null> {
  const candidates = [
    path.resolve(process.cwd(), "var", "manual-pages"),
    path.resolve(process.cwd(), "..", "..", "var", "manual-pages"),
  ];
  for (const dir of candidates) {
    try {
      await access(dir);
      return dir;
    } catch {
      // Try next candidate directory.
    }
  }
  return null;
}

export function parseManualPage(pageParam: string): number | null {
  if (!PAGE_PATTERN.test(pageParam)) return null;
  const page = Number(pageParam);
  if (!Number.isInteger(page) || page < 1 || page > MANUAL_TOTAL_PAGES) return null;
  return page;
}

export async function readManualPage(pageParam: string): Promise<Uint8Array | null> {
  if (!isManualEnabled()) return null;
  const page = parseManualPage(pageParam);
  if (page === null) return null;
  const dir = await resolveManualDir();
  if (!dir) return null;
  const filePath = path.resolve(dir, `${page}.jpg`);
  // Ensure resolved path stays inside the manual-pages directory.
  if (!filePath.startsWith(`${dir}${path.sep}`)) return null;
  try {
    const buffer = await readFile(filePath);
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

export async function hasManualPageFile(page: number): Promise<boolean> {
  if (!isManualEnabled() || !Number.isInteger(page) || page < 1 || page > MANUAL_TOTAL_PAGES) {
    return false;
  }
  const dir = await resolveManualDir();
  if (!dir) return false;
  try {
    await access(path.resolve(dir, `${page}.jpg`));
    return true;
  } catch {
    return false;
  }
}
