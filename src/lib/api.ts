import { NextResponse } from "next/server";
import { z } from "zod";

export function ok(data: Record<string, unknown> = { ok: true }) {
  return NextResponse.json(data);
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function parseBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T,
): Promise<{ error: string } | { data: z.infer<T> }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { error: "Invalid request body" as const };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid input" as const };
  }
  return { data: parsed.data as z.infer<T> };
}

export function normalizeUrl(value?: string | null) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
