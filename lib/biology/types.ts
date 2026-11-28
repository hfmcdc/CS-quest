import type { ChemCard, ChemQuestion, ChemSection } from "../chemistry/types";

/** Biology reuses the Chemistry content shapes (notes sections, MCQs, flashcards) so the same study screens work for both. */
export type BioQuestion = ChemQuestion;
export type BioCard = ChemCard;
export type BioSection = ChemSection;

/** Modes a Biology chapter offers. Every chapter has all four. */
export type BioFeature = "revise" | "cards" | "practice" | "challenge";

export interface BioChapterContent {
  sections: BioSection[];
  questions: BioQuestion[];
  cards: BioCard[];
  /** Assertion–reason and harder conceptual items. Shown only in Challenge mode. */
  challenge: BioQuestion[];
}

export interface BioUnit {
  /** Roman numeral exactly as in the CBSE 2026-27 syllabus. */
  numeral: "VI" | "VII" | "VIII" | "IX" | "X";
  title: string;
  /** Theory marks for the unit in the CBSE 2026-27 paper. */
  marks: number;
}

/** Light metadata: safe to import anywhere (home screen, routing, prefetching). */
export interface BioChapterMeta {
  slug: string;
  /** Chapter number in the CBSE 2026-27 Class XII Biology syllabus (1 to 13). */
  number: number;
  title: string;
  short: string;
  unit: BioUnit;
  desc: string;
  /** The syllabus topics for the chapter, worded as in the CBSE syllabus. */
  topics: string[];
  features: BioFeature[];
  load: () => Promise<BioChapterContent>;
}
