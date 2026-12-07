import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions | Floora-X",
  description:
    "Read Floora-X's Terms and Conditions governing your access to and use of our website and services.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-bold md:text-4xl text-navy">Terms and Conditions</h1>
        <p className="mt-2 text-sm text-ink/60">
          Effective Date: 6 December 2026
        </p>
      </header>

      <p className="mb-6 text-ink/70 leading-relaxed">
        Welcome to Floora-X (Floora-X.com). These Terms and Conditions govern your access to and
        use of the Floora-X website and services.
      </p>

      <p className="mb-6 text-ink/70 leading-relaxed">
        By accessing, registering or using our platform, you agree to comply with these Terms and
        Conditions. If you do not agree, please discontinue using the platform.
      </p>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">1. About Floora-X</h2>
        <p className="text-ink/70 leading-relaxed">
          Floora-X is an online property marketplace designed to connect individuals and businesses
          interested in buying, renting, advertising and discovering properties in Nigeria.
        </p>
        <p className="text-ink/70 leading-relaxed">
          The platform also provides opportunities for real estate agents, agencies and property
          owners to showcase their listings.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Floora-X primarily facilitates connections between users. Unless expressly agreed
          otherwise, we are not a party to property sales, rental agreements or other transactions
          between users.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">2. User Registration</h2>
        <p className="text-ink/70 leading-relaxed">
          Some features may require you to create an account.
        </p>
        <p className="text-ink/70 leading-relaxed">
          When registering, you agree to:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Provide accurate and current information.</li>
          <li>Keep your login credentials confidential.</li>
          <li>Maintain the security of your account.</li>
          <li>Notify us if you suspect unauthorized account access.</li>
          <li>Avoid creating accounts for fraudulent or misleading purposes.</li>
        </ul>
        <p className="text-ink/70 leading-relaxed">
          You are responsible for activities conducted through your account.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">3. Property Listings</h2>
        <p className="text-ink/70 leading-relaxed">
          Users who submit property listings must ensure that:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>The property information is accurate and not misleading.</li>
          <li>They have the authority or permission to advertise the property.</li>
          <li>Prices, locations, descriptions and photographs are reasonably accurate.</li>
          <li>Property availability is updated when necessary.</li>
          <li>Listings do not contain fraudulent, illegal or deceptive information.</li>
        </ul>
        <p className="text-ink/70 leading-relaxed">
          Floora-X reserves the right to remove, restrict or reject listings that violate these
          Terms or applicable laws.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">4. Responsibilities of Buyers and Tenants</h2>
        <p className="text-ink/70 leading-relaxed">
          Users searching for properties are responsible for conducting their own due diligence
          before making financial commitments.
        </p>
        <p className="text-ink/70 leading-relaxed">You should:</p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Verify the identity and authority of the property owner or agent.</li>
          <li>Inspect properties where possible.</li>
          <li>Confirm ownership documents and relevant approvals.</li>
          <li>Verify rental or purchase prices.</li>
          <li>Review agreements before signing.</li>
          <li>Avoid sending money to unverified individuals.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">5. Responsibilities of Agents and Agencies</h2>
        <p className="text-ink/70 leading-relaxed">
          Agents and agencies using Floora-X must:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Provide truthful professional and business information.</li>
          <li>Advertise properties they are authorized to represent.</li>
          <li>Avoid misleading advertisements.</li>
          <li>Communicate honestly with prospective clients.</li>
          <li>Respect applicable real estate laws and regulations.</li>
          <li>Keep their listings and contact information updated.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">6. Fees and Payments</h2>
        <p className="text-ink/70 leading-relaxed">
          Certain features, advertising opportunities or listing services may require payment.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Where applicable, the relevant prices, payment conditions and service descriptions will be
          displayed before a purchase is completed.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Users are responsible for reviewing payment details before making payments.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Any applicable refunds, cancellations or subscription conditions will be governed by the
          specific terms presented for the service purchased and applicable law.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">7. Prohibited Activities</h2>
        <p className="text-ink/70 leading-relaxed">Users must not:</p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Publish fraudulent property advertisements.</li>
          <li>Impersonate property owners, agents or other individuals.</li>
          <li>Upload stolen or unauthorized photographs.</li>
          <li>Use the platform for illegal activities.</li>
          <li>Misrepresent property ownership or availability.</li>
          <li>Harass, threaten or deceive other users.</li>
          <li>Attempt to compromise website security.</li>
          <li>Distribute malware, spam or harmful content.</li>
          <li>Manipulate reviews, enquiries or listings.</li>
        </ul>
        <p className="text-ink/70 leading-relaxed">
          We may suspend or terminate accounts involved in prohibited activities.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">8. Property Verification and Transactions</h2>
        <p className="text-ink/70 leading-relaxed">
          Floora-X provides a platform for property discovery and connections. Unless explicitly
          stated otherwise, we do not independently guarantee the ownership, legal status, condition,
          availability or accuracy of every property listing.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Users must independently verify property details and documentation before entering into
          transactions.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Floora-X is not responsible for disputes, financial losses or agreements between users,
          except to the extent that applicable law provides otherwise.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">9. Intellectual Property</h2>
        <p className="text-ink/70 leading-relaxed">
          The Floora-X website, branding, logos, design and original platform content are protected
          by applicable intellectual property laws.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Users retain rights to content they own and submit, while granting Floora-X permission to
          display and use that content as reasonably necessary to operate and promote the platform.
        </p>
        <p className="text-ink/70 leading-relaxed">
          You must not reproduce or commercially exploit Floora-X branding or protected content
          without authorization.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">10. Website Availability</h2>
        <p className="text-ink/70 leading-relaxed">
          We aim to maintain a reliable platform but do not guarantee uninterrupted access.
        </p>
        <p className="text-ink/70 leading-relaxed">
          We may modify, suspend or discontinue certain features for maintenance, security, technical
          or business reasons.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">11. Limitation of Liability</h2>
        <p className="text-ink/70 leading-relaxed">
          To the extent permitted by applicable law, Floora-X shall not be liable for indirect or
          consequential losses arising from:
        </p>
        <ul className="list-disc list-inside text-ink/70 mt-3 space-y-1">
          <li>Transactions between users.</li>
          <li>False or inaccurate property information submitted by users.</li>
          <li>Third-party conduct.</li>
          <li>Temporary website interruptions.</li>
          <li>Unauthorized access resulting from circumstances beyond our reasonable control.</li>
        </ul>
        <p className="text-ink/70 leading-relaxed">
          Nothing in these Terms excludes liability that cannot legally be excluded.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">12. Account Suspension and Termination</h2>
        <p className="text-ink/70 leading-relaxed">
          We reserve the right to restrict, suspend or terminate accounts that violate these Terms,
          engage in fraudulent conduct or threaten the security and integrity of the platform.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Users may also discontinue using the platform and request account closure through our
          support channels.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">13. Privacy</h2>
        <p className="text-ink/70 leading-relaxed">
          Your use of Floora-X is also governed by our Privacy Policy, which explains how we collect
          and process personal information.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">14. Changes to These Terms</h2>
        <p className="text-ink/70 leading-relaxed">
          We may update these Terms and Conditions periodically. Changes will be published on this
          page with an updated effective date.
        </p>
        <p className="text-ink/70 leading-relaxed">
          Continued use of the platform after changes take effect constitutes acceptance of the
          revised Terms, where permitted by law.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">15. Governing Law</h2>
        <p className="text-ink/70 leading-relaxed">
          These Terms and Conditions shall be governed by the laws of the Federal Republic of
          Nigeria, subject to applicable legal requirements.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold text-navy mb-3">16. Contact Information</h2>
        <p className="text-ink/70 leading-relaxed">
          If you have questions, concerns or requests regarding these Terms, please contact us
          through the following channels:
        </p>
        <ul className="list-none text-ink/70 space-y-2 mt-3">
          <li>Business Name: Floora-X</li>
          <li>Website: https://floora-x.com</li>
          <li>Email: levellinelimited@gmail.com</li>
          <li>Phone: 08086530275</li>
          <li>Business Address: Akobo Ojurin, Ibadan, Oyo State, Nigeria.</li>
        </ul>
        <p className="mt-4 text-ink/70 leading-relaxed">
          Floora-X &mdash; Your Property Marketplace.
        </p>
      </section>
    </div>
  );
}