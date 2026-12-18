import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  signAdminToken,
  verifyAdminToken,
} from "@/lib/security/auth";
import { SlidingWindowRateLimiter } from "@/lib/security/rate-limit";
import {
  hasValidMagicBytes,
  resolveSafeUploadPath,
} from "@/lib/security/uploads";

describe("Security Layer (Auth, Rate Limiting, Uploads)", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("StrongPass!2026");
    expect(hash).not.toBe("StrongPass!2026");
    expect(await verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPass", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("signs and verifies Admin JWT tokens and rejects tampered tokens", async () => {
    const token = await signAdminToken({
      id: 1,
      email: "admin@paintstore.com",
      name: "Admin",
    });

    const payload = await verifyAdminToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.sub).toBe("1");
    expect(payload?.role).toBe("ADMIN");

    // Tamper with payload
    const parts = token.split(".");
    const tampered = `${parts[0]}.${parts[1]}x.${parts[2]}`;
    expect(await verifyAdminToken(tampered)).toBeNull();
    expect(await verifyAdminToken("not-a-jwt")).toBeNull();
  });

  it("enforces sliding-window rate limits and recovers after window expires", () => {
    const limiter = new SlidingWindowRateLimiter({
      windowMs: 60_000,
      maxRequests: 3,
    });

    const t0 = 1_000_000;
    expect(limiter.check("ip:1", t0).allowed).toBe(true);
    expect(limiter.check("ip:1", t0 + 1000).allowed).toBe(true);
    expect(limiter.check("ip:1", t0 + 2000).allowed).toBe(true);

    const blocked = limiter.check("ip:1", t0 + 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Different key is unaffected
    expect(limiter.check("ip:2", t0 + 3000).allowed).toBe(true);

    // After window slides past t0, requests are allowed again
    expect(limiter.check("ip:1", t0 + 61_000).allowed).toBe(true);
  });

  it("validates file magic bytes and rejects spoofed files", () => {
    const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    const validJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const validPdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
    const fakeExe = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]); // MZ header

    expect(hasValidMagicBytes(validPng, "image/png")).toBe(true);
    expect(hasValidMagicBytes(validJpeg, "image/jpeg")).toBe(true);
    expect(hasValidMagicBytes(validPdf, "application/pdf")).toBe(true);
    expect(hasValidMagicBytes(fakeExe, "image/png")).toBe(false);
    expect(hasValidMagicBytes(fakeExe, "application/pdf")).toBe(false);
  });

  it("blocks path traversal in upload filenames", () => {
    expect(() => resolveSafeUploadPath("products", "../secret.env")).toThrow();
    expect(() => resolveSafeUploadPath("products", "..\\..\\win.ini")).toThrow();
    expect(() => resolveSafeUploadPath("products", "sub/file.png")).toThrow();
    expect(resolveSafeUploadPath("products", "safe-123.png")).toContain("safe-123.png");
  });
});
