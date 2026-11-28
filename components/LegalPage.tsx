import Link from "next/link";
import Wordmark from "@/components/Wordmark";

/** Shared layout for the public Privacy Policy and Terms pages (readable without signing in). */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-14">
      <p className="text-lg text-cyan-200"><Wordmark /></p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: {updated}</p>
      <div className="mt-8 space-y-6 text-base leading-relaxed text-slate-300 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_a]:text-cyan-300 [&_a]:underline">
        {children}
      </div>
      <p className="mt-12 text-sm text-slate-500">
        <Link href="/privacy" className="underline">Privacy Policy</Link> · <Link href="/terms" className="underline">Terms of Service</Link> · <Link href="/signup" className="underline">Back to sign up</Link>
      </p>
    </main>
  );
}
