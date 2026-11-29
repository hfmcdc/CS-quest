"use client";

import { useState } from "react";
import { BIO_CHAPTERS } from "@/lib/biology/chapters";
import { CHEM_CHAPTERS } from "@/lib/chemistry/chapters";
import { PHYS_CHAPTERS } from "@/lib/physics/chapters";
import { SUBJECT_THEME } from "@/lib/access";
import AIPractice from "@/components/AIPractice";

const SUBJECTS = [
  { id: "biology", label: "Biology", chapters: BIO_CHAPTERS.map((c) => ({ slug: c.slug, title: `${c.number}. ${c.title}` })) },
  { id: "chemistry", label: "Chemistry", chapters: CHEM_CHAPTERS.map((c) => ({ slug: c.slug, title: `${c.number}. ${c.title}` })) },
  { id: "physics", label: "Physics", chapters: PHYS_CHAPTERS.map((c) => ({ slug: c.slug, title: `${c.number}. ${c.title}` })) },
] as const;

/** Admin test page: /admin/ai-practice. Pick a subject and chapter, then answer AI questions. */
export default function AIPracticeAdmin() {
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]["id"]>("biology");
  const current = SUBJECTS.find((s) => s.id === subject)!;
  const [chapter, setChapter] = useState<string>(SUBJECTS[0].chapters[0].slug);

  const pickSubject = (id: (typeof SUBJECTS)[number]["id"]) => {
    setSubject(id);
    setChapter(SUBJECTS.find((s) => s.id === id)!.chapters[0].slug);
  };

  return (
    <main className={`${SUBJECT_THEME[subject]} mx-auto max-w-3xl px-4 py-8`}>
      <h1 className="mb-1 text-2xl font-semibold text-white">AI practice (admin only)</h1>
      <p className="mb-5 text-sm text-slate-500">Students cannot see this. Pick a subject and chapter, then answer questions. Each answer is saved as an attempt by you.</p>
      <div className="mb-4 flex gap-2">
        {SUBJECTS.map((s) => (
          <button key={s.id} type="button" onClick={() => pickSubject(s.id)}
            className={`min-h-[2.75rem] flex-1 rounded-xl border text-sm font-medium ${s.id === subject ? "border-[rgb(var(--ac)/.5)] bg-[rgb(var(--ac)/.14)] text-[rgb(var(--ac))]" : "border-white/10 text-slate-300 hover:bg-white/5"}`}>
            {s.label}
          </button>
        ))}
      </div>
      <select value={chapter} onChange={(e) => setChapter(e.target.value)} aria-label="Chapter"
        className="mb-6 min-h-[2.75rem] w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-sm text-slate-200">
        {current.chapters.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
      </select>
      <AIPractice key={`${subject}:${chapter}`} subject={subject} chapter={chapter} />
    </main>
  );
}
