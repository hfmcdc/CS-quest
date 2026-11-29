// The only chapters and topics the AI may use, plus the bank questions it must not repeat. SERVER ONLY.
import { BIO_CHAPTERS } from "@/lib/biology/chapters";
import { CHEM_CHAPTERS } from "@/lib/chemistry/chapters";
import { PHYS_CHAPTERS, loadPhysContent } from "@/lib/physics/chapters";
import type { Known } from "./mcq";

export type AISubject = "biology" | "chemistry" | "physics"; // maths is added later
export const isAISubject = (s: string): s is AISubject => s === "biology" || s === "chemistry" || s === "physics";

export interface AIChapter {
  title: string;
  topics: string[];
  loadBank: () => Promise<Known[]>;
}

export function aiChapter(subject: AISubject, slug: string): AIChapter | null {
  if (subject === "physics") {
    const c = PHYS_CHAPTERS.find((x) => x.slug === slug);
    if (!c) return null;
    return {
      title: c.title, topics: c.topics,
      loadBank: async () => (await loadPhysContent(c.slug, "practice")).concept.flatMap((q) =>
        q.kind === "mcq" ? [{ question: q.q, answer: q.options[q.answer] }] : []),
    };
  }
  const c = (subject === "biology" ? BIO_CHAPTERS : CHEM_CHAPTERS).find((x) => x.slug === slug);
  if (!c) return null;
  return {
    title: c.title, topics: c.topics,
    loadBank: async () => {
      const content = await c.load();
      return [...content.questions, ...content.challenge].map((q) => ({ question: q.text, answer: q.answer }));
    },
  };
}
