import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions - Floora-X",
  description: "Read the Terms and Conditions governing your use of Floora-X property marketplace.",
  alternates: { canonical: `${SITE_URL}/terms` },
  openGraph: { url: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Terms & Conditions</h1>
        <p className="text-lg text-ink/75 max-w-2xl mx-auto">
          Effective Date: 6 December 2026
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">1. About Floora-X</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X is an online property marketplace designed to connect individuals and businesses interested in buying,
          renting, advertising and discovering properties in Nigeria.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          The platform also provides opportunities for real estate agents, agencies and property owners to showcase their
          listings.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X primarily facilitates connections between users. Unless expressly agreed otherwise, we are not a party
          to property sales, rental agreements or other transactions between users.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">2. User Registration</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">Some features may require you to create an account.</p>
        <p className="mt-3 text-ink/80 leading-relaxed">When registering, you agree to:</p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Provide accurate and current information</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Keep your login credentials confidential</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Maintain the security of your account</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Notify us if you suspect unauthorized account access</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Avoid creating accounts for fraudulent or misleading purposes</li>
        </ul>
        <p className="mt-3 text-ink/80 leading-relaxed">You are responsible for activities conducted through your account.</p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">3. Property Listings</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">Users who submit property listings must ensure that:</p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>The property information is accurate and not misleading</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>They have the authority or permission to advertise the property</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Prices, locations, descriptions and photographs are reasonably accurate</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Property availability is updated when necessary</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Listings do not contain fraudulent, illegal or deceptive information</li>
        </ul>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X reserves the right to remove, restrict or reject listings that violate these Terms or applicable laws.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">4. Responsibilities of Buyers and Tenants</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Users searching for properties are responsible for conducting their own due diligence before making financial
          commitments.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">You should:</p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Verify the identity and authority of the property owner or agent</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Inspect properties where possible</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Confirm ownership documents and relevant approvals</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Verify rental or purchase prices</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Review agreements before signing</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Avoid sending money to unverified individuals</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">5. Responsibilities of Agents and Agencies</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">Agents and agencies using Floora-X must:</p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Provide truthful professional and business information</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Advertise properties they are authorized to represent</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Avoid misleading advertisements</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Communicate honestly with prospective clients</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Respect applicable real estate laws and regulations</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Keep their listings and contact information updated</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">6. Fees and Payments</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Certain features, advertising opportunities or listing services may require payment.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Where applicable, the relevant prices, payment conditions and service descriptions will be displayed before a
          purchase is completed.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Users are responsible for reviewing payment details before making payments.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Any applicable refunds, cancellations or subscription conditions will be governed by the specific terms
          presented for the service purchased and applicable law.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">7. Prohibited Activities</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">Users must not:</p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Publish fraudulent property advertisements</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Impersonate property owners, agents or other individuals</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Upload stolen or unauthorized photographs</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Use the platform for illegal activities</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Misrepresent property ownership or availability</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Harass, threaten or deceive other users</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Attempt to compromise website security</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Distribute malware, spam or harmful content</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✗</span>Manipulate reviews, enquiries or listings</li>
        </ul>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We may suspend or terminate accounts involved in prohibited activities.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">8. Property Verification and Transactions</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X provides a platform for property discovery and connections. Unless explicitly stated otherwise, we do
          not independently guarantee the ownership, legal status, condition, availability or accuracy of every property
          listing.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Users must independently verify property details and documentation before entering into transactions.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X is not responsible for disputes, financial losses or agreements between users, except to the extent
          that applicable law provides otherwise.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">9. Intellectual Property</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          The Floora-X website, branding, logos, design and original platform content are protected by applicable
          intellectual property laws.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Users retain rights to content they own and submit, while granting Floora-X permission to display and use that
          content as reasonably necessary to operate and promote the platform.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          You must not reproduce or commercially exploit Floora-X branding or protected content without authorization.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">10. Website Availability</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We aim to maintain a reliable platform but do not guarantee uninterrupted access.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We may modify, suspend or discontinue certain features for maintenance, security, technical or business
          reasons.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">11. Limitation of Liability</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          To the extent permitted by applicable law, Floora-X shall not be liable for indirect or consequential losses
          arising from:
        </p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Transactions between users</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>False or inaccurate property information submitted by users</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Third-party conduct</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Temporary website interruptions</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Unauthorized access resulting from circumstances beyond our reasonable control</li>
        </ul>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Nothing in these Terms excludes liability that cannot legally be excluded.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">12. Account Suspension and Termination</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We reserve the right to restrict, suspend or terminate accounts that violate these Terms, engage in fraudulent
          conduct or threaten the security and integrity of the platform.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Users may also discontinue using the platform and request account closure through our support channels.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">13. Privacy</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Your use of Floora-X is also governed by our
          <Link href="/privacy" className="font-semibold text-teal hover:underline">Privacy Policy</Link>,
          which explains how we collect and process personal information.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">14. Changes to These Terms</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We may update these Terms and Conditions periodically. Changes will be published on this page with an updated
          effective date.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Continued use of the platform after changes take effect constitutes acceptance of the revised Terms, where
          permitted by law.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">15. Governing Law</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          These Terms and Conditions shall be governed by the laws of the Federal Republic of Nigeria, subject to
          applicable legal requirements.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">16. Contact Information</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          If you have questions, concerns or requests regarding these Terms, please contact us through the following
          channels:
        </p>
        <dl className="mt-4 space-y-2 text-ink/80">
          <div className="flex gap-4"><dt className="font-medium w-48">Business Name:</dt><dd>Floora-X</dd></div>
          <div className="flex gap-4"><dt className="font-medium w-48">Website:</dt><dd><a href="https://www.floora-x.com" className="text-teal hover:underline">https://www.floora-x.com</a></dd></div>
          <div className="flex gap-4"><dt className="font-medium w-48">Email:</dt><dd>Support@floora-x.com</dd></div>
          <div className="flex gap-4"><dt className="font-medium w-48">Phone:</dt><dd>08086530275</dd></div>
          <div className="flex gap-4"><dt className="font-medium w-48">Address:</dt><dd>Akobo Ojurin, Ibadan, Oyo State, Nigeria</dd></div>
        </dl>
      </section>

      <section className="text-center">
        <Link href="/buy" className="inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-navy font-bold hover:bg-amber/90 transition">
          Back to Properties
        </Link>
      </section>
    </div>
  );
}