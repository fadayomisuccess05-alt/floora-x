import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy - Floora-X",
  description: "Read the Privacy Policy explaining how Floora-X collects, uses, stores and protects your information.",
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: { url: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Privacy Policy</h1>
        <p className="text-lg text-ink/75 max-w-2xl mx-auto">
          Effective Date: 6 December 2026
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">Welcome to Floora-X</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Your privacy is important to us. This Privacy Policy explains how Floora-X collects, uses, stores and
          protects information when you visit or use our website.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          By accessing or using Floora-X, you acknowledge this Privacy Policy.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">1. Information We Collect</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Depending on how you use our platform, we may collect the following information:
        </p>

        <h3 className="mt-6 text-xl font-semibold text-navy">Personal Information</h3>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Full name</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Email address</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Phone number</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Account login details</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Profile information</li>
        </ul>

        <h3 className="mt-6 text-xl font-semibold text-navy">Property Information</h3>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Property descriptions and addresses</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Property photographs and videos</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Property prices and availability</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Ownership or listing information submitted by users</li>
        </ul>

        <h3 className="mt-6 text-xl font-semibold text-navy">Technical Information</h3>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>IP address</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Browser and device information</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Website usage and interaction data</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">•</span>Cookies and similar technologies</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">2. How We Use Your Information</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We may use collected information to:
        </p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Create and manage user accounts</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Allow users to list and discover properties</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Connect buyers, tenants, agents and property owners</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Respond to enquiries and customer support requests</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Improve website performance and user experience</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Communicate important account and service updates</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Prevent fraudulent activities and unauthorized access</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Maintain the security and proper operation of our platform</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">3. Sharing of Information</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X does not sell users' personal information as a business practice.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">We may share relevant information:</p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>With other users when necessary to facilitate property enquiries or transactions</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>With service providers who help operate our website</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>When required by applicable laws or lawful government requests</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>To protect our rights, users and platform against fraud or security threats</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">4. Cookies and Tracking Technologies</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Our website may use cookies and similar technologies to improve browsing experiences, remember preferences,
          understand website traffic and improve our services.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          You can manage or disable cookies through your browser settings. Some website features may not function
          properly if cookies are disabled.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">5. Data Protection and Security</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We take reasonable technical and organizational measures to protect information against unauthorized access,
          loss, misuse, alteration or disclosure.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          However, no online platform can guarantee absolute security. Users should protect their login credentials and
          avoid sharing passwords with others.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">6. Data Retention</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We retain personal information for as long as reasonably necessary to provide our services, meet legal
          obligations, resolve disputes and enforce our policies.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Where appropriate, information may be deleted or anonymized when it is no longer needed.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">7. Your Privacy Rights</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Subject to applicable law, you may have the right to:
        </p>
        <ul className="mt-3 space-y-2 text-ink/80">
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Request access to your personal information</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Request corrections to inaccurate information</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Request deletion of certain personal information</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Object to or restrict certain processing</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Withdraw consent where processing is based on consent</li>
          <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Contact us with privacy-related concerns</li>
        </ul>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">8. Third-Party Websites</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X may contain links to third-party websites or services. We are not responsible for the privacy
          practices, content or security of external websites.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We encourage users to review the privacy policies of those websites before sharing personal information.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">9. Children's Privacy</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Floora-X is not intended for children under the age of 18. We do not knowingly collect personal information
          from children through our services.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">10. Changes to This Privacy Policy</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          We may update this Privacy Policy from time to time to reflect changes in our services, legal requirements or
          business practices.
        </p>
        <p className="mt-3 text-ink/80 leading-relaxed">
          Updated versions will be published on this page with a revised effective date.
        </p>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy">11. Contact Us</h2>
        <p className="mt-3 text-ink/80 leading-relaxed">
          If you have questions, concerns or requests regarding this Privacy Policy, please contact us:
        </p>
        <dl className="mt-4 space-y-2 text-ink/80">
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