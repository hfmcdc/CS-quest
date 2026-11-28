import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Privacy Policy | Quest MC" };

// Change this to the address students should write to.
const CONTACT = "abhinavsmallan447@gmail.com";

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" updated="28 November 2026">
      <p>Quest MC (&ldquo;the app&rdquo;) is a free study app for CBSE Class XII Computer Science, Maths, Chemistry, Physics and Biology. This page explains what we collect and how it is used.</p>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li><strong>Google sign-in details:</strong> your name, email address and profile photo, received from Google when you sign in. We never see your Google password.</li>
          <li><strong>Study data:</strong> your progress, scores and activity in the app, so your streaks and stats work across devices.</li>
          <li><strong>Reminder settings:</strong> if you turn on study reminders, your reminder preferences and the push-notification subscription of your browser or device.</li>
          <li><strong>Basic usage data:</strong> simple visit counts to understand how the app is used.</li>
        </ul>
      </section>

      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To sign you in and keep your account secure.</li>
          <li>To save your progress and show your stats.</li>
          <li>To send study reminders or announcements you have allowed.</li>
          <li>To manage access, for example blocking misuse.</li>
        </ul>
        <p className="mt-2">We do not sell your data, show ads, or share it for marketing.</p>
      </section>

      <section>
        <h2>Where it is stored</h2>
        <p>Data is stored with our service providers: Supabase (authentication and database), Google (sign-in) and our hosting provider. They process it only to run the app. A profile picture you choose in Settings is saved on your own device only.</p>
      </section>

      <section>
        <h2>Your choices</h2>
        <ul>
          <li>You can turn reminders off any time in Settings, or in your browser&rsquo;s notification settings.</li>
          <li>You can ask us to delete your account and data by emailing <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</li>
          <li>You can remove the app&rsquo;s access to your Google account at myaccount.google.com/permissions.</li>
        </ul>
      </section>

      <section>
        <h2>Students under 18</h2>
        <p>The app is made for school students. If you are a minor, please use it with the knowledge of a parent or guardian. We collect only what is needed to run the app.</p>
      </section>

      <section>
        <h2>Changes and contact</h2>
        <p>We may update this policy and will change the date above when we do. Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
      </section>
    </LegalPage>
  );
}
