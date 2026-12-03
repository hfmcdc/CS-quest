import Icon from "@/components/Icon";
import { RESTRICTION_HOURS, SWITCH_GRACE_SECONDS, TEST_MINUTES } from "@/lib/tests/config";

/** The test integrity policy, shown before every test and worded to match exactly what the server enforces. */
export default function IntegrityPolicy({ compact = false }: { compact?: boolean }) {
  return (
    <section aria-labelledby="policy-h" className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-5">
      <h2 id="policy-h" className="flex items-center gap-2 text-base font-semibold text-amber-200"><Icon name="warn" size={18} />Rules and test integrity policy</h2>
      <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-200">
        <li><strong className="text-white">Stay on this screen.</strong> Switching tabs, apps or windows during the test is prohibited and treated as cheating.</li>
        <li><strong className="text-white">First time:</strong> your test ends immediately and is submitted with the answers you have given so far. The attempt is flagged for the admin.</li>
        <li><strong className="text-white">Second time:</strong> your account is automatically restricted for {RESTRICTION_HOURS} hours and the attempt is flagged again.</li>
        <li><strong className="text-white">Nothing is permanent.</strong> The admin reviews every flagged test and can clear it, invalidate the attempt or lift a restriction. You can appeal to the admin.</li>
        {!compact && (
          <>
            <li><strong className="text-white">Phones:</strong> a call, notification shade or app switcher can hide the page. Leaving for under {SWITCH_GRACE_SECONDS} seconds is ignored, but silence notifications and Do Not Disturb before you start.</li>
            <li><strong className="text-white">The clock is on our server.</strong> The {TEST_MINUTES} minutes keep running if you reload or lose connection, and the test is submitted automatically at zero.</li>
          </>
        )}
      </ul>
    </section>
  );
}
