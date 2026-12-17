import type { StudySubject } from "@/lib/access";
import { PHYS_CHAPTERS } from "@/lib/physics/chapters";
import { CHEM_CHAPTERS } from "@/lib/chemistry/chapters";
import { BIO_CHAPTERS } from "@/lib/biology/chapters";
import { MATH_TOPICS } from "@/lib/maths/topics";

export interface TestChapter { id: string; title: string }

/** Computer Science has seven topic sets. These ids are the keys used in lib/tests/banks/computer.ts. */
const CS_CHAPTERS: TestChapter[] = [
  { id: "pyrev1", title: "Python Revision Tour I" },
  { id: "pyrev2", title: "Python Revision Tour II" },
  { id: "files", title: "Python Files (Binary and CSV)" },
  { id: "sql", title: "MySQL Table Questions" },
  { id: "pysql", title: "Python–SQL Interface" },
  { id: "stack", title: "Stack" },
  { id: "network", title: "Computer Networks" },
];

/** The chapters a student can be tested on, taken from the same registries the learning screens use. */
export function testChapters(subject: StudySubject): TestChapter[] {
  switch (subject) {
    case "physics": return PHYS_CHAPTERS.map((c) => ({ id: c.slug, title: c.title }));
    case "chemistry": return CHEM_CHAPTERS.map((c) => ({ id: c.slug, title: c.title }));
    case "biology": return BIO_CHAPTERS.map((c) => ({ id: c.slug, title: c.title }));
    case "maths": return MATH_TOPICS.map((t) => ({ id: t.id, title: t.title }));
    case "computer": return CS_CHAPTERS;
  }
}
export const chapterTitle = (subject: StudySubject, id: string) => testChapters(subject).find((c) => c.id === id)?.title ?? id;
