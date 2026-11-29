import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PHYS_CHAPTERS, physChapter, physChapterHref } from "@/lib/physics/chapters";
import BetaBanner from "@/components/BetaBanner";
import { BackLink } from "@/components/ui";
import AIPractice from "@/components/AIPractice";

export const dynamicParams = false;

export function generateStaticParams() {
  return PHYS_CHAPTERS.map((c) => ({ chapter: c.slug }));
}

export function generateMetadata({ params }: { params: { chapter: string } }): Metadata {
  const c = physChapter(params.chapter);
  return { title: c ? `AI MCQ · ${c.title} | Physics | Quest MC` : "Physics | Quest MC" };
}

export default function PhysicsAIPage({ params }: { params: { chapter: string } }) {
  const c = physChapter(params.chapter);
  if (!c) notFound();
  return (
    <>
      <BetaBanner />
      <main className="theme-phys ph-wrap">
        <div className="ph-top"><BackLink href={physChapterHref(params.chapter)}>Chapter {c.number}</BackLink></div>
        <header style={{ marginBottom: "1.5rem" }}>
          <p className="ph-eyebrow">Chapter {c.number} · {c.title}</p>
          <h1 className="ph-h1">AI MCQ</h1>
        </header>
        <AIPractice subject="physics" chapter={params.chapter} />
      </main>
    </>
  );
}
