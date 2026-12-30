import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const callGet = (page: string) =>
  GET(new Request(`http://localhost/api/manual-pages/${page}`), {
    params: Promise.resolve({ page }),
  });

describe("manual pages API route", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 404 in production even for valid page numbers", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = await callGet("5");
    expect(response.status).toBe(404);
  });

  it("rejects out-of-range and malformed page parameters", async () => {
    for (const bad of ["0", "90", "-1", "../5", "5.jpg", "abc", "05"]) {
      const response = await callGet(bad);
      expect(response.status, `param ${bad}`).toBe(404);
    }
  });

  it("serves local JPEG pages with no-store cache headers outside production", async () => {
    const response = await callGet("5");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/jpeg");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    const data = new Uint8Array(await response.arrayBuffer());
    expect(data.length).toBeGreaterThan(1000);
    expect(data[0]).toBe(0xff);
    expect(data[1]).toBe(0xd8);
  });
});
