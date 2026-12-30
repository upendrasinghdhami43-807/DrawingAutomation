import { readManualPage } from "@/lib/manualPages";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ page: string }> },
): Promise<Response> {
  const { page } = await params;
  const bytes = await readManualPage(page);
  if (!bytes) {
    return new Response(null, { status: 404 });
  }
  const body = new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, no-store",
    },
  });
}
