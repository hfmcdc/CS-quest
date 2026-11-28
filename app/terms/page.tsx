import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Terms of Service | Quest MC" };

// Change this to the address students should write to.
const CONTACT = "abhinavsmallan447@gmail.com";

export default function Page() {
  return (
    <LegalPage title="Terms of Service" updated="28 November 2026">
      <p>By signing in to or using Quest MC (&ldquo;the app&rdquo;), you agree to these terms.</p>

      <section>
        <h2>Using the app</h2>
        <ul>
          <li>The app is a free study aid for CBSE Class XII. Use it for your own learning.</li>
          <li>Sign in with your own Google account and keep it secure.</li>
          <li>Do not try to break, overload or get around the app&rsquo;s security, or share premium access codes you were given.</li>
        </ul>
      </section>

      <section>
        <h2>Accuracy</h2>
        <p>We work to keep questions, answers and notes correct, but mistakes can happen. The app does not replace your textbook, teacher or official CBSE material, and we do not guarantee exam results.</p>
      </section>

      <section>
        <h2>Access</h2>
        <p>We may pause or remove access for misuse, and we may change or stop features at any time. The app is provided &ldquo;as is&rdquo;, without warranties, and to the extent the law allows we are not liable for losses from using it.</p>
      </section>

      <section>
        <h2>Content</h2>
        <p>The app&rsquo;s questions, notes and design belong to its creator. Please do not copy or resell them.</p>
      </section>

      <section>
        <h2>Privacy and contact</h2>
        <p>How we handle your data is explained in our <a href="/privacy">Privacy Policy</a>. Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
      </section>
    </LegalPage>
  );
}
