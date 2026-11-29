"use client";

import { useEffect, useState } from "react";
import { bioChapter, cachedBioContent, loadBioContent } from "@/lib/biology/chapters";
import type { BioChapterContent, BioFeature } from "@/lib/biology/types";
import { readNav, writeNav } from "@/lib/navState";
import ChemNotes from "@/components/chemistry/ChemNotes";
import ChemPractice from "@/components/chemistry/ChemPractice";
import ChemFlashcards from "@/components/chemistry/ChemFlashcards";
import ModeTabs from "@/components/ModeTabs";
import BetaBanner from "@/components/BetaBanner";
import { BackLink } from "@/components/ui";
import AIPractice from "@/components/AIPractice";
import { useCached } from "@/lib/userCache";
import { AI_PRACTICE_FOR_STUDENTS } from "@/lib/ai/flags";
import type { IconName } from "@/components/Icon";

const ALL_MODES: Record<BioFeature, { label: string; icon: IconName; blurb: string }> = {
  revise: { label: "Revise", icon: "book", blurb: "Syllabus topics, key terms, comparison tables and common mistakes" },
  cards: { label: "Flashcards", icon: "cards", blurb: "Flip cards for definitions, terms and facts" },
  practice: { label: "MCQ", icon: "target", blurb: "Adaptive multiple choice with a hint and one retry" },
  challenge: { label: "Challenge", icon: "flame", blurb: "Harder conceptual and assertion–reason questions" },
};

function Skeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading chapter">
      {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]" style={{ animationDelay: `${i * 120}ms` }} />)}
    </div>
  );
}

export default function BioChapterScreen({ slug }: { slug: string }) {
  const meta = bioChapter(slug)!;
  const modeKey = `bio:mode:${slug}`;
  const isAdmin = useCached<{ state?: string }>("me", "/api/me").data?.state === "admin";
  const showAI = AI_PRACTICE_FOR_STUDENTS || isAdmin;
  const MODES: { id: BioFeature | "ai"; label: string; icon: IconName; blurb: string }[] = meta.features.map((id) => ({ id, ...ALL_MODES[id] }));
  if (showAI) MODES.push({ id: "ai", label: "AI MCQ", icon: "target", blurb: "AI-made questions that get harder as you improve. Not counted in your progress." });
  const [mode, setModeState] = useState<BioFeature | "ai">(() => { const m = readNav<BioFeature | "ai">(modeKey, meta.features[0]); return m === "ai" || meta.features.includes(m) ? m : meta.features[0]; });
  // A synchronous cache hit means no spinner when returning to a chapter that was already opened or prefetched.
  const [content, setContent] = useState<BioChapterContent | undefined>(() => cachedBioContent(slug));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (content) return;
    let live = true;
    loadBioContent(slug).then((c) => live && setContent(c)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [slug, content]);

  const setMode = (m: BioFeature | "ai") => { setModeState(m); writeNav(modeKey, m); };
  const current = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <>
    <BetaBanner />
    <main className="theme-bio mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <div className="mb-6"><BackLink href="/biology">Biology</BackLink></div>

      <header className="mb-7">
        <p className="mb-1 text-sm text-slate-500">Unit {meta.unit.numeral}: {meta.unit.title} · Chapter {meta.number}</p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white">{meta.title}</h1>
      </header>

      <ModeTabs
        blurb={current.blurb}
        tabs={MODES.map((m) => ({ key: m.id, label: m.label, icon: m.icon, active: m.id === mode, onClick: () => setMode(m.id) }))}
      />

      {failed && <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200" role="alert">Could not load this chapter. Check your connection and refresh the page.</p>}
      {!content && !failed && <Skeleton />}
      <div key={mode} className="a-fade">
        {content && mode === "revise" && <ChemNotes sections={content.sections} />}
        {content && mode === "cards" && <ChemFlashcards chapterKey={slug} cards={content.cards} subject="biology" />}
        {content && mode === "practice" && <ChemPractice chapterKey={slug} bank={content.questions} title={meta.short} subject="biology" />}
        {showAI && mode === "ai" && <AIPractice subject="biology" chapter={slug} />}
        {content && mode === "challenge" && <ChemPractice chapterKey={slug} bank={content.challenge} title={meta.short} challenge subject="biology" />}
      </div>
    </main>
    </>
  );
}
