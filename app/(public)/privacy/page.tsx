import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ParaLaiMark } from "@/components/brand/Logo";

export const metadata = {
  title: "Privacy Policy",
  description: "How ParaLAI handles personal data under the Digital Personal Data Protection Act 2023.",
};

const EFFECTIVE_DATE = "9 April 2026";
const COMPANY_NAME = "[TBD: Registered company name]";
const COMPANY_ADDRESS = "[TBD: Registered office address]";
const SUPPORT_EMAIL = "[TBD: support email]";
const GRIEVANCE_OFFICER_NAME = "[TBD: Grievance officer full name]";
const GRIEVANCE_OFFICER_EMAIL = "[TBD: grievance officer email]";
const SUPABASE_REGION = "[TBD: e.g. ap-south-1 (Mumbai)]";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="mb-10 flex items-center gap-3">
        <ParaLaiMark size={28} />
        <h1 className="text-3xl font-bold text-ink-900 dark:text-ink-100">Privacy Policy</h1>
      </div>

      <p className="mb-8 text-sm text-ink-500 dark:text-ink-400">
        Effective date: {EFFECTIVE_DATE}
      </p>

      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-sm leading-relaxed text-ink-700 dark:text-ink-300">
        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">1. Who we are and our role under the DPDP Act</h2>
          <p>
            ParaLAI is operated by {COMPANY_NAME}, registered office at {COMPANY_ADDRESS}.
            Under India&apos;s Digital Personal Data Protection Act, 2023 (&quot;DPDP Act&quot;), we act
            as a <strong>Data Fiduciary</strong> in respect of the personal data of our account
            holders (the lawyers and law-firm staff who sign up), and as a <strong>Data Processor</strong>{" "}
            in respect of any personal data contained in the legal documents you upload — that
            data continues to belong to your firm or your firm&apos;s clients, and you remain the
            Data Fiduciary for it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">2. Personal data we collect</h2>
          <p>From account holders, we collect:</p>
          <ul className="ml-6 list-disc space-y-1">
            <li>email address (used for sign-in and account recovery);</li>
            <li>password hash (we never see your plaintext password);</li>
            <li>session metadata (IP address, browser, login timestamps) for security and rate-limiting;</li>
            <li>usage telemetry (which features are invoked, document IDs, AI token counts) for billing and abuse prevention.</li>
          </ul>
          <p>From documents you upload, we extract and store:</p>
          <ul className="ml-6 list-disc space-y-1">
            <li>the full text of the document (extracted from PDF or DOCX);</li>
            <li>structured metadata derived by AI (parties, jurisdiction, governing law, dates, summary, risk flags);</li>
            <li>your chat conversations and editing instructions about that document.</li>
          </ul>
          <p>
            <strong>We do not retain the original PDF or DOCX file.</strong> Files are processed
            in memory during upload and discarded immediately after text extraction.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">3. Why we process this data</h2>
          <ul className="ml-6 list-disc space-y-1">
            <li><strong>To provide the Service</strong> — extracting, analysing, generating, editing, and exporting your documents.</li>
            <li><strong>To secure the Service</strong> — preventing abuse, enforcing rate limits, investigating incidents.</li>
            <li><strong>To bill you</strong> — measuring AI usage against your plan&apos;s allowance.</li>
            <li><strong>To communicate with you</strong> — sending product, service, and security notices.</li>
          </ul>
          <p>
            The legal basis for processing is your consent (given when you create an account)
            and the necessity of processing to perform our contract with you.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">4. Sub-processors</h2>
          <p>To deliver the Service we share your data with the following sub-processors:</p>
          <ul className="ml-6 list-disc space-y-1">
            <li>
              <strong>Anthropic PBC</strong> (United States) — operates the Claude large language
              model that powers extraction, analysis, generation, editing, and chat. Document text
              and your prompts are transmitted to Anthropic over an encrypted connection. Anthropic
              does not use ParaLAI customer inputs or outputs to train its models. See Anthropic&apos;s
              privacy policy at https://www.anthropic.com/legal/privacy.
            </li>
            <li>
              <strong>Supabase Inc.</strong> — provides authentication and database hosting. Data
              is stored in the {SUPABASE_REGION} region.
            </li>
            <li>
              <strong>Vercel Inc.</strong> — hosts the application and processes incoming requests.
            </li>
          </ul>
          <p>
            We will update this list before adding new sub-processors that materially affect data
            handling.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">5. Data retention</h2>
          <p>
            Documents, templates, and conversations are retained for as long as your account is
            active. When you delete an account or an individual document, the corresponding rows
            are permanently removed from our database, and removal cascades to all related
            documents, templates, and conversations within seconds. Backups containing residual
            data are overwritten within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">6. Your rights as a Data Principal</h2>
          <p>Under the DPDP Act you have the right to:</p>
          <ul className="ml-6 list-disc space-y-1">
            <li>access a summary of the personal data we process about you;</li>
            <li>correct inaccurate personal data;</li>
            <li>erase your account and all associated data — available in-product via Settings → Delete Account, which cascades across our database and removes the underlying authentication record;</li>
            <li>nominate another person to exercise your rights in case of death or incapacity;</li>
            <li>file a grievance with our Grievance Officer (see Section 9).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">7. Security</h2>
          <p>
            Personal data is encrypted in transit (TLS 1.2+) and at rest. Access to production
            systems is limited to authorised personnel and protected by multi-factor
            authentication. Each account holder can only access their own data; per-row
            authorisation is enforced both in application code and in database row-level security
            policies. We log security-relevant events for incident response.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">8. Children</h2>
          <p>
            ParaLAI is intended for legal professionals and is not directed to anyone under 18.
            We do not knowingly collect personal data from children.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">9. Grievance Officer</h2>
          <p>
            In accordance with Rule 4 of the Information Technology (Intermediary Guidelines)
            Rules and Section 8(9) of the DPDP Act, our Grievance Officer is:
          </p>
          <ul className="ml-6 list-disc space-y-1">
            <li>Name: {GRIEVANCE_OFFICER_NAME}</li>
            <li>Email: {GRIEVANCE_OFFICER_EMAIL}</li>
            <li>Address: {COMPANY_ADDRESS}</li>
          </ul>
          <p>
            We aim to acknowledge grievances within 48 hours and resolve them within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">10. Contact</h2>
          <p>
            For any other privacy-related questions, email {SUPPORT_EMAIL}.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">11. Changes to this policy</h2>
          <p>
            We will notify account holders by email of any material changes to this policy at
            least 14 days before they take effect.
          </p>
        </section>
      </div>
    </div>
  );
}
