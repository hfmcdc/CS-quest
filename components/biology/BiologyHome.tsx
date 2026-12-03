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
          <div className="stagger grid gap-4 md:grid-cols-2">
            {chapters.map((c) => (
              <Link key={c.slug} href={bioChapterHref(c.slug)} className="card card-link gap-4 p-6">
                <div className="flex items-center gap-3 text-left">
                  <span className="tile"><Icon name="leaf" size={22} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-500">Chapter {c.number}</p>
                    <h3 className="text-base font-medium leading-snug text-slate-100">{c.title}</h3>
                  </div>
                  <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
                </div>
                <p className="text-sm leading-relaxed text-slate-400">{c.desc}</p>
                <ul className="flex flex-wrap gap-2" aria-label="Syllabus topics covered">
                  {c.topics.map((t) => <li key={t} className="chip">{t}</li>)}
                </ul>
                <span className="mt-auto flex items-center gap-2 pt-1 text-sm font-medium text-[rgb(var(--ac))]">Open chapter<Icon name="forward" size={16} /></span>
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
