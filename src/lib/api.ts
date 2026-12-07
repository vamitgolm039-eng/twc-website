import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";

export const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data });
export const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Parses a JSON body against a schema. Returns either the data or a ready error response. Bots that fill the honeypot get a fake success. */
export async function parseBody<T extends z.ZodType>(req: Request, schema: T): Promise<{ data: z.infer<T> } | { res: NextResponse }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { res: fail("Invalid request.") };
  }
  if (body && typeof body === "object" && "company" in body && (body as { company?: string }).company) {
    return { res: ok() };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { res: fail(first?.message ?? "Please check the form and try again.") };
  }
  return { data: parsed.data };
}

export const notConfigured = () =>
  fail("This form isn't connected yet. Please email theworshipconvocation@gmail.com or call 053 885 0032.", 503);
