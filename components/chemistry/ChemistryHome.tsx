import { CHEM_CHAPTERS, chemChapterHref } from "@/lib/chemistry/chapters";
import Icon from "@/components/Icon";
import BetaBanner from "@/components/BetaBanner";
import { BackLink, PageHeader, RowCard } from "@/components/ui";

/** Chapter list. Static (no client state) so it renders instantly and is prefetched with the route. */
export default function ChemistryHome() {
  return (
    <>
    <BetaBanner />
    <main className="theme-chem mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <div className="mb-8"><BackLink href="/">Home</BackLink></div>
      <PageHeader title="Chemistry" icon={<Icon name="flask" size={24} />}>CBSE Class XII (2026–27 syllabus). Pick a chapter, revise, then practise.</PageHeader>
      <section className="stagger grid gap-2.5" aria-label="Chemistry chapters">
        {CHEM_CHAPTERS.map((c) => (
          <RowCard key={c.slug} href={chemChapterHref(c.slug)} title={c.title} chip={`Chapter ${c.number}`} />
        ))}
      </section>
      <p className="mt-10 text-center text-xs text-slate-500">Chapters are added only when their questions have been checked, so the list is still growing. Practicals are not covered. Nothing is saved.</p>
    </main>
    </>
  );
}
