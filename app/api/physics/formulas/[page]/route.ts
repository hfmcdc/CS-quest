import { readFile } from "node:fs/promises";
import path from "node:path";
import { fail } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGES = 20;

/**
 * One page of the Physics formula sheet as an image. The files live outside /public, so they can only be reached through this
 * route, which the middleware already limits to signed-in students with active access (and admins).
 */
export async function GET(req: Request, { params }: { params: { page: string } }) {
  // The viewer loads pages with fetch(). Opening the address directly in a tab (a "document" request) is refused.
  if (req.headers.get("sec-fetch-dest") === "document") return fail("Not found", 404);
  const n = Number(params.page);
  if (!/^\d{1,2}$/.test(params.page) || !Number.isInteger(n) || n < 1 || n > PAGES) return fail("Not found", 404);
  try {
    const file = path.join(process.cwd(), "assets", "physics-formula-sheet", `page-${String(n).padStart(2, "0")}.jpg`);
    const buf = await readFile(file);
    return new Response(new Uint8Array(buf), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return fail("Not found", 404);
  }
}
