import { NextResponse } from "next/server";

export const noStore = { "Cache-Control": "no-store" };
export const ok = (body: object, status = 200) => NextResponse.json(body, { status, headers: noStore });
export const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: noStore });

/** Map a Postgres error from an RPC to an HTTP response without leaking internals. */
export function rpcError(error: { code?: string; message?: string }) {
  if (error.code === "42501") return fail("Forbidden", 403);
  if (error.code === "22023") return fail(error.message ?? "Invalid request", 400);
  return fail("Something went wrong", 500);
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
