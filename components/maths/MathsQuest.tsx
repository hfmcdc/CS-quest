"use client";

import { useEffect, useState } from "react";
import { readNav, writeNav } from "@/lib/navState";
import { MATH_TOPICS, topicMeta } from "@/lib/maths/topics";
import type { MathTopicId } from "@/lib/maths/types";
import PracticeView from "@/components/maths/PracticeView";
import { LearnView, RevisionView } from "@/components/maths/StudyViews";
import MathFlashcards from "@/components/maths/MathFlashcards";
import Icon, { type IconName } from "@/components/Icon";
import ModeTabs from "@/components/ModeTabs";
import BetaBanner from "@/components/BetaBanner";
import { BackLink, PageHeader, RowCard } from "@/components/ui";

type ModeId = "revision" | "learn" | "practice" | "challenge";
type Screen = { name: "home" } | { name: "topic"; topic: MathTopicId; mode: ModeId } | { name: "cards"; topic: MathTopicId | "all" };

const MODES: { id: ModeId; label: string; icon: IconName; blurb: string }[] = [
  { id: "revision", label: "Quick Revision", icon: "book", blurb: "Formulas, key conditions and common mistakes" },
  { id: "learn", label: "Learn with Examples", icon: "compass", blurb: "Step-by-step methods with the reason for each step" },
  { id: "practice", label: "Practice", icon: "target", blurb: "Adaptive questions with hints and a retry" },
  { id: "challenge", label: "Challenge", icon: "flame", blurb: "Harder exam-style problems from the same syllabus" },
];


export default function MathsQuest({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<Screen>(() => readNav<Screen>("maths:screen", { name: "home" }));
  useEffect(() => { writeNav("maths:screen", screen); }, [screen]);

  if (screen.name === "cards") {
    return <><BetaBanner /><MathFlashcards key={screen.topic} initial={screen.topic} onBack={() => setScreen({ name: "home" })} onMain={onExit} /></>;
  }

  if (screen.name === "home") {
    return (
      <>
      <BetaBanner />
      <main className="theme-maths mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
          <BackLink onClick={onExit}>Home</BackLink>
          <button type="button" onClick={() => setScreen({ name: "cards", topic: "all" })} className="btn-ghost !border-[rgb(var(--ac)/.4)] !text-[rgb(var(--ac))]"><Icon name="cards" size={16} />Formula flashcards</button>
        </div>
        <PageHeader title="Maths" icon={<Icon name="sigma" size={24} />}>All {MATH_TOPICS.length} parts of the CBSE Class XII syllabus. Pick a chapter, revise, learn the method, then practise.</PageHeader>
        <section className="stagger grid gap-2.5" aria-label="Maths topics">
          {MATH_TOPICS.map((t) => (
            <RowCard key={t.id} onClick={() => setScreen({ name: "topic", topic: t.id, mode: "practice" })} icon={t.icon} title={t.title} sub={t.chapter} />
          ))}
        </section>
        <p className="mt-10 text-center text-xs text-slate-500">
          Coverage follows the standard NCERT/CBSE Class XII syllabus, chapter by chapter. Questions are written for practice and are not copied from the textbook exercises. Nothing is saved.
        </p>
      </main>
      </>
    );
  }

  const { topic, mode } = screen;
  const meta = topicMeta(topic);
  const current = MODES.find((m) => m.id === mode)!;

  return (
    <>
    <BetaBanner />
    <main className="theme-maths mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <BackLink onClick={() => setScreen({ name: "home" })}>Maths</BackLink>
        <BackLink onClick={onExit}>Home</BackLink>
      </div>

      <header className="mb-7">
        <p className="mb-1 text-sm text-slate-500">{meta.chapter}</p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white">{meta.title}</h1>
      </header>

      <ModeTabs
        blurb={current.blurb}
        tabs={[
          ...MODES.map((m) => ({ key: m.id, label: m.label, icon: m.icon, active: m.id === mode, onClick: () => setScreen({ name: "topic", topic, mode: m.id }) })),
          { key: "cards", label: "Flashcards", icon: "cards" as IconName, onClick: () => setScreen({ name: "cards", topic }) },
        ]}
      />

      <div key={mode} className="a-fade">
        {mode === "revision" && <RevisionView topic={topic} />}
        {mode === "learn" && <LearnView key={topic} topic={topic} />}
        {(mode === "practice" || mode === "challenge") && <PracticeView key={`${topic}-${mode}`} topic={topic} mode={mode} />}
      </div>
    </main>
    </>
  );
}
