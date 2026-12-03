import Link from "next/link";
import { CHEM_CHAPTERS, chemChapterHref } from "@/lib/chemistry/chapters";
import Icon from "@/components/Icon";
import BetaBanner from "@/components/BetaBanner";
import { BackLink, PageHeader } from "@/components/ui";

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
          <Link key={c.slug} href={chemChapterHref(c.slug)} prefetch={false} className="card card-link w-full flex-row items-center gap-3 p-4 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-slate-100">{c.title}</span>
                      <span className="block text-sm text-slate-400">Chapter {c.number}</span>
                    </span>
                    <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
                  </Link>
        ))}
      </section>
      <p className="mt-10 text-center text-xs text-slate-500">Chapters are added only when their questions have been checked, so the list is still growing. Practicals are not covered. Nothing is saved.</p>
    </main>
    </>
  );
}
