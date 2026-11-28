import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — DawaiSathi",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen" style={{ background: "#0d1c24", color: "#f0f8ff" }}>
      <header
        className="sticky top-0 z-40 px-6 py-4 flex items-center justify-between"
        style={{ background: "#0d1c24", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <Link href="/" className="font-semibold text-sm hover:opacity-80 transition-opacity">
          ← DawaiSathi
        </Link>
        <span className="text-xs" style={{ color: "#a8bec9" }}>Privacy Policy</span>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-sm mb-8" style={{ color: "#a8bec9" }}>Last updated: November 2026</p>

        <div className="space-y-8 text-sm leading-relaxed" style={{ color: "#c8d8e4" }}>
          <section>
            <h2 className="text-base font-semibold mb-3" style={{ color: "#f0f8ff" }}>1. What Data We Collect</h2>
            <p className="mb-3">When you use DawaiSathi, we collect only the information needed to run the service:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong style={{ color: "#f0f8ff" }}>Google Account Email &amp; Name</strong> — collected if you choose to sign in with Google to sync history or request pharmacist consultations.</li>
              <li><strong style={{ color: "#f0f8ff" }}>Medicine Search History</strong> — medicine names and selected languages are stored locally in your browser (for guests) or in your account (when signed in) to provide the History feature.</li>
              <li><strong style={{ color: "#f0f8ff" }}>Phone Number (Optional)</strong> — collected only if you request a free pharmacist callback.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-3" style={{ color: "#f0f8ff" }}>2. How Your Data Is Stored</h2>
            <p>Account data is stored securely in <strong style={{ color: "#f0f8ff" }}>Supabase</strong> with Row Level Security enabled and encryption at rest and in transit. Guest history stays strictly on your own device.</p>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-3" style={{ color: "#f0f8ff" }}>3. How We Use Your Data</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>To authenticate you and maintain your session when signed in.</li>
              <li>To provide medicine explanations, prescription scanning, and personalized history.</li>
              <li>To connect you with a pharmacist when you submit a consultation request.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-3" style={{ color: "#f0f8ff" }}>4. Data Sharing</h2>
            <p className="mb-3"><strong style={{ color: "#f0f8ff" }}>We do not sell your personal data to third parties.</strong> Data is only shared with:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong style={{ color: "#f0f8ff" }}>Google</strong> — for optional OAuth 2.0 sign-in and Gemini AI medicine explanation processing.</li>
              <li><strong style={{ color: "#f0f8ff" }}>Sarvam AI</strong> — for Indian-language follow-up chat responses when configured.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-3" style={{ color: "#f0f8ff" }}>5. Data Retention &amp; Deletion</h2>
            <p>You can delete individual or all history entries anytime from the History page, or request full account deletion by emailing us.</p>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-3" style={{ color: "#f0f8ff" }}>6. Contact</h2>
            <p>For privacy-related queries or data deletion requests, contact us at: <a href="mailto:team@dawaisathi.in" style={{ color: "#fbe2a7" }}>team@dawaisathi.in</a></p>
          </section>
        </div>
      </main>

      <footer
        className="px-6 py-6 text-center"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <p className="text-xs space-x-4" style={{ color: "#4a6a7a" }}>
          <Link href="/privacy" className="hover:text-accent transition-colors" style={{ color: "#fbe2a7" }}>Privacy</Link>
          <span>·</span>
          <Link href="/terms" className="hover:opacity-80 transition-opacity">Terms</Link>
          <span>·</span>
          <Link href="/disclaimer" className="hover:opacity-80 transition-opacity">Disclaimer</Link>
        </p>
      </footer>
    </div>
  );
}
