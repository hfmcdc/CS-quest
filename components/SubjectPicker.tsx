import Link from "next/link";
import { SUBJECTS } from "@/lib/subjects";
import Icon from "@/components/Icon";
import Wordmark from "@/components/Wordmark";
import LaunchBadge from "@/components/biology/LaunchBadge";

export default function SubjectPicker() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col justify-center px-5 py-14 sm:py-20">
      <header className="mb-12 max-w-xl">
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl">
          <Wordmark className="bg-gradient-to-r from-cyan-200 via-cyan-300 to-violet-300 bg-clip-text text-transparent" />
        </h1>
        <p className="mt-5 text-lg text-slate-400">Pick a subject and start practising.</p>
      </header>

      <div className="stagger grid w-full gap-3 sm:grid-cols-2">
        {SUBJECTS.map((s) => (
          <Link key={s.href} href={s.href} prefetch={false} className={`card card-link fx-spot ${s.theme} min-h-[5.5rem] flex-row items-center gap-4 p-4 text-left`}>
            <span className="tile h-12 w-12 !rounded-xl !border-0"><Icon name={s.icon} size={24} /></span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold text-white">{s.title}{s.id === "biology" && <LaunchBadge />}</span>
              <span className="block text-sm text-slate-400">{s.note}</span>
            </span>
            <Icon name="forward" size={18} className="shrink-0 text-slate-500" />
          </Link>
        ))}
      </div>
    </main>
  );
}
