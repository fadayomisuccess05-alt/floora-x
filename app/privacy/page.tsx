import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Floora-X",
  description:
    "Read Floora-X's privacy policy to understand how we collect, use, store and protect your information.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-bold md:text-4xl text-navy">Privacy Policy</h1>
        <p className="mt-2 text-sm text-ink/60">
          Effective Date: 6 December 2026
        </p>
      </header>

      <p className="mb-6 text-ink/70 leading-relaxed">
        Welcome to Floora-X (Floora-X.com). Your privacy is important to us. This Privacy Policy
        explains how Floora-X collects, uses, stores and protects information when you visit or use
        our website.
      </p>

      <p className="mb-6 text-ink/70 leading-relaxed">
        By accessing or using Floora-X, you acknowledge this Privacy Policy.
      </p>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">1. Information We Collect</h2>
        <p className="text-ink/70 leading-relaxed">
          Depending on how you use our platform, we may collect the following information:
        </p>

        <h3 className="text-sm font-semibold text-navy mt-4 mb-1">Personal Information</h3>
        <ul className="list-disc list-inside text-ink/70 mb-4 space-y-1">
          <li>Full name.</li>
          <li>Email address.</li>
          <li>Phone number.</li>
          <li>Account login details.</li>
          <li>Profile information.</li>
        </ul>

        <h3 className="text-sm font-semibold text-navy mt-4 mb-1">Property Information</h3>
        <ul className="list-disc list-inside text-ink/70 mb-4 space-y-1">
          <li>Property descriptions and addresses.</li>
          <li>Property photographs and videos.</li>
          <li>Property prices and availability.</li>
          <li>Ownership or listing information submitted by users.</li>
        </ul>

        <h3 className="text-sm font-semibold text-navy mt-4 mb-1">Technical Information</h3>
        <ul className="list-disc list-inside text-ink/70 mb-4 space-y-1">
          <li>IP address.</li>
          <li>Browser and device information.</li>
          <li>Website usage and interaction data.</li>
          <li>Cookies and similar technologies.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">2. How We Use Your Information</h2>
        <p className="text-ink/70 leading-relaxed">
          We may use collected information to:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Create and manage user accounts.</li>
          <li>Allow users to list and discover properties.</li>
          <li>Connect buyers, tenants, agents and property owners.</li>
          <li>Respond to enquiries and customer support requests.</li>
          <li>Improve website performance and user experience.</li>
          <li>Communicate important account and service updates.</li>
          <li>Prevent fraudulent activities and unauthorized access.</li>
          <li>Maintain the security and proper operation of our platform.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">3. Sharing of Information</h2>
        <p className="text-ink/70 leading-relaxed">
          Floora-X does not sell users&rsquo; personal information as a business practice.
        </p>
        <p className="text-ink/70 leading-relaxed">
          We may share relevant information:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>With other users when necessary to facilitate property enquiries or transactions.</li>
          <li>With service providers who help operate our website.</li>
          <li>When required by applicable laws or lawful government requests.</li>
          <li>To protect our rights, users and platform against fraud or security threats.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">4. Cookies and Tracking Technologies</h2>
        <p className="text-ink/70 leading-relaxed">
          Our website may use cookies and similar technologies to improve browsing experiences,
          remember preferences, understand website traffic and improve our services.
        </p>
        <p className="text-ink/70 leading-relaxed">
          You can manage or disable cookies through your browser settings. Some website features may
          not function properly if cookies are disabled.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">5. Data Protection and Security</h2>
        <p className="text-ink/70 leading-relaxed">
          We take reasonable technical and organizational measures to protect information against
          unauthorized access, loss, misuse, alteration or disclosure.
        </p>
        <p className="text-ink/70 leading-relaxed">
          However, no online platform can guarantee absolute security. Users should protect their
          login credentials and avoid sharing passwords with others.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">6. Data Retention</h2>
        <p className="text-ink/70 leading-relaxed">
          We retain personal information for as long as reasonably necessary to provide our services,
          meet legal obligations, resolve disputes and enforce our policies.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Where appropriate, information may be deleted or anonymized when it is no longer needed.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">7. Your Privacy Rights</h2>
        <p className="text-ink/70 leading-relaxed">
          Subject to applicable law, you may have the right to:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Request access to your personal information.</li>
          <li>Request corrections to inaccurate information.</li>
          <li>Request deletion of certain personal information.</li>
          <li>Object to or restrict certain processing.</li>
          <li>Withdraw consent where processing is based on consent.</li>
          <li>Contact us with privacy-related concerns.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">8. Third-Party Websites</h2>
        <p className="text-ink/70 leading-relaxed">
          Floora-X may contain links to third-party websites or services. We are not responsible for
          the privacy practices, content or security of external websites.
        </p>
        <p className="text-ink/70 leading-relaxed">
          We encourage users to review the privacy policies of those websites before sharing personal
          information.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">9. Children&rsquo;s Privacy</h2>
        <p className="text-ink/70 leading-relaxed">
          Floora-X is not intended for children under the age of 18. We do not knowingly collect
          personal information from children through our services.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">10. Changes to This Privacy Policy</h2>
        <p className="text-ink/70 leading-relaxed">
          We may update this Privacy Policy from time to time to reflect changes in our services,
          legal requirements or business practices.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Updated versions will be published on this page with a revised effective date.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">11. Contact Us</h2>
        <p className="text-ink/70 leading-relaxed">
          If you have questions, concerns or requests regarding this Privacy Policy, please contact
          us:
        </p>
        <ul className="list-none text-ink/70 space-y-2 mt-3">
          <li>Website: https://floora-x.com</li>
          <li>Email: levellinelimited@gmail.com</li>
          <li>Phone: 08086530275</li>
          <li>Address: Akobo Ojurin, Ibadan, Oyo State</li>
        </ul>
        <p className="mt-4 text-ink/70 leading-relaxed">
          Floora-X &mdash; Your Property Marketplace.
        </p>
      </section>
    </div>
  );
}