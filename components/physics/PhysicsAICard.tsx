"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { useCached } from "@/lib/userCache";
import { AI_PRACTICE_FOR_STUDENTS } from "@/lib/ai/flags";

/** Link to AI MCQ practice. Shown to the admin only until the switch in lib/ai/flags.ts is turned on. */
export default function PhysicsAICard({ slug }: { slug: string }) {
  const isAdmin = useCached<{ state?: string }>("me", "/api/me").data?.state === "admin";
  if (!AI_PRACTICE_FOR_STUDENTS && !isAdmin) return null;
  return (
    <section className="stagger ph-features" aria-label="AI practice" style={{ marginTop: "1rem" }}>
      <Link href={`/physics/${slug}/ai`} prefetch={false} className="card card-link fx-spot fx-edge ph-feat">
        <span className="tile"><Icon name="target" size={22} /></span>
        <h3>AI MCQ</h3>
        <p>AI-made questions that get harder as you improve. Not counted in your progress.</p>
        <span className="ph-go">Open<Icon name="forward" size={16} /></span>
      </Link>
    </section>
  );
}
