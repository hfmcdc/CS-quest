import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BIO_CHAPTERS, bioChapter } from "@/lib/biology/chapters";
import BioChapterScreen from "@/components/biology/BioChapterScreen";

export const dynamicParams = false;

export function generateStaticParams() {
  return BIO_CHAPTERS.map((c) => ({ chapter: c.slug }));
}

export function generateMetadata({ params }: { params: { chapter: string } }): Metadata {
  const c = bioChapter(params.chapter);
  return {
    title: c ? `${c.title} | Biology | Quest MC` : "Biology | Quest MC",
    description: c ? c.desc : "CBSE Class XII Biology.",
  };
}

export default function ChapterPage({ params }: { params: { chapter: string } }) {
  if (!bioChapter(params.chapter)) notFound();
  return <BioChapterScreen slug={params.chapter} />;
}
