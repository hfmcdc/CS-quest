import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fail, ok } from "@/lib/api";
import { generateBatch } from "@/lib/ai/generate";
import { isAISubject } from "@/lib/ai/syllabus";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Admin-only test. Each visit SAVES real questions. ?subject=biology&chapter=evolution&difficulty=2 */
export async function GET(request: NextRequest) {
  const supabase = createClient();
  const [{ data: { user } }, { data: access }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("my_access_state")]);
  if (!user || (access as { state?: string } | null)?.state !== "admin") return fail("Forbidden", 403);

  const p = request.nextUrl.searchParams;
  const subject = p.get("subject") ?? "biology";
  const chapter = p.get("chapter") ?? "evolution";
  const difficulty = Number(p.get("difficulty") ?? 2);
  if (!isAISubject(subject) || (difficulty !== 1 && difficulty !== 2 && difficulty !== 3)) return fail("Invalid request", 400);

  return ok(await generateBatch(user.id, subject, chapter, difficulty));
}
