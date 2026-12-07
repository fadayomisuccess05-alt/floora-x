import Link from "next/link";

export const metadata = {
  title: "Pricing - Floora-X",
  description: "View Floora-X pricing for property listings, Floora-Trust protected transactions, and client points packages.",
};

export default function PricingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Simple, Transparent Pricing</h1>
        <p className="text-lg text-ink/75 max-w-2xl mx-auto">
          Browse and list for free. Pay only for protected transactions and optional client actions.
        </p>
      </section>

      <section className="space-y-8">
        <h2 className="text-2xl font-bold text-navy text-center">Marketplace Access</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-navy/10 bg-white p-6 md:p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber px-3 py-1 text-xs font-bold text-navy">
              FREE
            </div>
            <h3 className="text-xl font-bold text-navy text-center">For Buyers & Tenants</h3>
            <ul className="mt-6 space-y-4 text-ink/80">
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Browse all property listings</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Save unlimited properties (up to 200)</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Follow agents and agencies (up to 200)</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Create property alerts (up to 10)</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>View property details and photos</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Message property owners directly</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Request property inspections</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Make offers on properties</li>
            </ul>
            <Link href="/buy" className="mt-8 block w-full rounded-full bg-amber py-3 text-center text-navy font-bold hover:bg-amber/90 transition">
              Start Browsing
            </Link>
          </div>

          <div className="rounded-2xl border border-navy/10 bg-white p-6 md:p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-teal px-3 py-1 text-xs font-bold text-white">
              FREE
            </div>
            <h3 className="text-xl font-bold text-navy text-center">For Landlords</h3>
            <ul className="mt-6 space-y-4 text-ink/80">
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>List properties for free</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Up to 12 photos per listing</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>60-day listing duration</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Renew listings anytime</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Manage enquiries and inspections</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Accept or counter offers</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Floora-Trust protected transactions</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Admin review before publishing</li>
            </ul>
            <Link href="/register" className="mt-8 block w-full rounded-full border-2 border-navy/20 py-3 text-center text-navy font-bold hover:border-navy transition">
              List Your Property
            </Link>
          </div>

          <div className="rounded-2xl border border-navy/10 bg-white p-6 md:p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-teal px-3 py-1 text-xs font-bold text-white">
              FREE
            </div>
            <h3 className="text-xl font-bold text-navy text-center">For Agents & Agencies</h3>
            <ul className="mt-6 space-y-4 text-ink/80">
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>List properties for clients</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Public professional profile</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Be discoverable in directories</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Receive client enquiries</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Manage inspections and offers</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Floora-Trust protected transactions</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>ID verification badge</li>
              <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Collaboration tools (coming soon)</li>
            </ul>
            <Link href="/register" className="mt-8 block w-full rounded-full border-2 border-navy/20 py-3 text-center text-navy font-bold hover:border-navy transition">
              Join as Professional
            </Link>
          </div>
        </div>

        <p className="text-center text-sm text-ink/60">
          * Premium plans with listing limits (1 free listing, 3 photos) and promotional boosts will be introduced later.
          Currently all listing features are free with no limits.
        </p>
      </section>

      <section className="space-y-8 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy text-center">Floora-Trust Protected Transactions</h2>
        <p className="text-center text-ink/75 max-w-2xl mx-auto">
          Optional protection for property transactions. Money is held by a licensed partner and released only when
          agreed conditions are met.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-teal/5 p-6 text-center">
            <h3 className="text-lg font-bold text-navy">Client (Buyer/Tenant) Fee</h3>
            <p className="mt-2 text-4xl font-bold text-navy">1%</p>
            <p className="mt-2 text-ink/75">Paid on top of the transaction amount</p>
            <p className="mt-3 text-sm text-ink/60">Example: ₦1,000,000 property → ₦10,000 fee</p>
          </div>
          <div className="rounded-xl bg-navy/5 p-6 text-center">
            <h3 className="text-lg font-bold text-navy">Payee (Seller/Landlord/Agent) Fee</h3>
            <p className="mt-2 text-4xl font-bold text-navy">1%</p>
            <p className="mt-2 text-ink/75">Deducted from the transaction amount</p>
            <p className="mt-3 text-sm text-ink/60">Example: ₦1,000,000 property → ₦10,000 fee</p>
          </div>
        </div>

        <div className="mt-8 space-y-4 text-ink/80">
          <h3 className="font-semibold text-navy">What Floora-Trust Includes:</h3>
          <ul className="space-y-2">
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Funds held by licensed partner (never by Floora-X)</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Written agreement generated for both parties</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>72-hour agreement acceptance window</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>48-hour payment window after agreement</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Client confirms handover to release funds</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Full refund (including fees) if client cancels before handover</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Dispute resolution by admin team</li>
            <li className="flex items-start gap-3"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-sm">✓</span>Maximum transaction: ₦5,000,000 at launch</li>
          </ul>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber/10 border border-amber/30 text-sm text-amber/90">
          <strong>Note:</strong> Floora-Trust is optional. You can transact directly without it, but we strongly recommend
          using it for your protection. Both parties must be ID Verified, and the payee must also be Address Verified.
        </div>
      </section>

      <section className="space-y-8 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy text-center">Client Points (Optional Actions)</h2>
        <p className="text-center text-ink/75 max-w-2xl mx-auto">
          When enabled by admin, certain client actions require points. 1 point = ₦5. Minimum purchase: 500 points (₦2,500).
          Points never expire.
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-navy/10 p-6">
            <h3 className="text-lg font-bold text-navy">Action Costs (When Enabled)</h3>
            <dl className="mt-4 space-y-3 text-ink/80">
              <div className="flex justify-between border-b border-navy/10 pb-3"><dt>Follow an agent or agency</dt><dd className="font-semibold">10 points</dd></div>
              <div className="flex justify-between border-b border-navy/10 pb-3"><dt>Send an enquiry (first message)</dt><dd className="font-semibold">20 points</dd></div>
              <div className="flex justify-between border-b border-navy/10 pb-3"><dt>Request an inspection</dt><dd className="font-semibold">30 points</dd></div>
              <div className="flex justify-between"><dt>Unlock contact number</dt><dd className="font-semibold">100 points</dd></div>
            </dl>
            <p className="mt-4 text-sm text-ink/60">Replies to messages are always free.</p>
          </div>

          <div className="rounded-xl border border-navy/10 p-6">
            <h3 className="text-lg font-bold text-navy">Points Packages</h3>
            <dl className="mt-4 space-y-3 text-ink/80">
              <div className="flex justify-between border-b border-navy/10 pb-3"><dt>500 points</dt><dd className="font-semibold">₦2,500</dd></div>
              <div className="flex justify-between border-b border-navy/10 pb-3"><dt>1,000 points</dt><dd className="font-semibold">₦5,000</dd></div>
              <div className="flex justify-between border-b border-navy/10 pb-3"><dt>2,000 points</dt><dd className="font-semibold">₦10,000</dd></div>
              <div className="flex justify-between"><dt>5,000 points</dt><dd className="font-semibold">₦25,000</dd></div>
            </dl>
            <p className="mt-4 text-sm text-ink/60">No bonus points currently. Refunds for unanswered enquiries/inspections after 48 hours.</p>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-teal/10 border border-teal/30 text-sm text-teal/90">
          <strong>Status:</strong> Client points system is currently <strong>disabled</strong> (credits_enabled = false).
          All actions are free until an admin enables it.
        </div>
      </section>

      <section className="space-y-8 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy text-center">Premium Plans (Coming Soon)</h2>
        <p className="text-center text-ink/75 max-w-2xl mx-auto">
          Premium plans for landlords, agents, and agencies will offer enhanced visibility and limits.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          {["Landlord", "Agent", "Agency"].map((role) => (
            <div key={role} className="rounded-xl border border-navy/10 p-6">
              <h3 className="text-lg font-bold text-navy text-capitalize">{role} Premium</h3>
              <p className="mt-2 text-ink/75">Pricing and features to be announced.</p>
              <ul className="mt-4 space-y-2 text-sm text-ink/70">
                <li>Higher listing limits</li>
                <li>More photos per listing</li>
                <li>Priority support</li>
                <li>Advanced analytics</li>
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber/10 border border-amber/30 text-sm text-amber/90">
          <strong>Note:</strong> Premium plans are currently <strong>disabled</strong> (premium_enabled = false).
          All users enjoy unlimited free listings with no restrictions.
        </div>
      </section>

      <section className="space-y-8 rounded-2xl border border-navy/10 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-navy text-center">Boosts & Promotions (Coming Soon)</h2>
        <p className="text-center text-ink/75 max-w-2xl mx-auto">
          Professionals can purchase promotional spots to highlight their listings.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-navy/10 p-6">
            <h3 className="text-lg font-bold text-navy">Login Spotlight</h3>
            <p className="mt-2 text-ink/75">Pop-up on client login (24h, 3d, 7d)</p>
            <ul className="mt-4 space-y-2 text-sm text-ink/70">
              <li>Dismissible by client</li>
              <li>One per client per day</li>
              <li>Verified listings only</li>
            </ul>
          </div>
          <div className="rounded-xl border border-navy/10 p-6">
            <h3 className="text-lg font-bold text-navy">Search Top</h3>
            <p className="mt-2 text-ink/75">Top of search results (labelled "Promoted")</p>
            <ul className="mt-4 space-y-2 text-sm text-ink/70">
              <li>Max 2 slots per search</li>
              <li>Targeted by location/category</li>
              <li>Time-boxed duration</li>
            </ul>
          </div>
          <div className="rounded-xl border border-navy/10 p-6">
            <h3 className="text-lg font-bold text-navy">Featured Home</h3>
            <p className="mt-2 text-ink/75">Home page featured section</p>
            <ul className="mt-4 space-y-2 text-sm text-ink/70">
              <li>High visibility placement</li>
              <li>Verified listings only</li>
              <li>Boosts never affect Trust</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber/10 border border-amber/30 text-sm text-amber/90">
          <strong>Note:</strong> Boosts are currently <strong>disabled</strong> (boosts_enabled = false).
          Promo-points wallet for professionals will be introduced with this feature.
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8 text-center">
        <h2 className="text-2xl font-bold text-navy">Ready to Get Started?</h2>
        <p className="mt-3 text-ink/75 max-w-xl mx-auto">
          Join thousands of Nigerians discovering properties on Floora-X. Free to browse, free to list.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/buy" className="inline-flex items-center gap-2 rounded-full bg-amber px-8 py-3 text-navy font-bold hover:bg-amber/90 transition">
            Browse Properties
          </Link>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-full border-2 border-navy/20 px-8 py-3 text-navy font-bold hover:border-navy transition">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
}