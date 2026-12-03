import Link from "next/link";
import { bioChapterHref, bioUnits } from "@/lib/biology/chapters";
import Icon from "@/components/Icon";
import BetaBanner from "@/components/BetaBanner";
import { BackLink, PageHeader } from "@/components/ui";

/** Chapter list, grouped by CBSE unit exactly as in the 2026–27 syllabus. Static (no client state) so it renders instantly. */
export default function BiologyHome() {
  return (
    <>
    <BetaBanner />
    <main className="theme-bio mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <div className="mb-8"><BackLink href="/">Home</BackLink></div>
      <PageHeader title="Biology" icon={<Icon name="leaf" size={24} />}>CBSE Class XII (2026–27 syllabus, Biology 044). Pick a chapter, revise, then practise.</PageHeader>
      {bioUnits().map(({ unit, chapters }) => (
        <section key={unit.numeral} className="mb-10" aria-label={`Unit ${unit.numeral}: ${unit.title}`}>
          <h2 className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xl font-semibold text-white">
            <span>Unit {unit.numeral}: {unit.title}</span>
            <span className="text-sm font-normal text-slate-500">{unit.marks} marks in the theory paper</span>
          </h2>
          <div className="stagger grid gap-2.5">
            {chapters.map((c) => (
              <Link key={c.slug} href={bioChapterHref(c.slug)} prefetch={false} className="card card-link w-full flex-row items-center gap-3 p-4 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-slate-100">{c.title}</span>
                      <span className="block text-sm text-slate-400">Chapter {c.number}</span>
                    </span>
                    <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
                  </Link>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-10 text-center text-xs text-slate-500">Content follows the CBSE 2026–27 syllabus topic by topic. Practicals, nutrient cycling, ecological succession and the formative-only Environmental Issues reading are not covered. Nothing is saved.</p>
    </main>
    </>
  );
}
