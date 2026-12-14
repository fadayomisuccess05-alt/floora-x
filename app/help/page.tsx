import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Help Centre - Floora-X",
  description: "Find answers to frequently asked questions about using Floora-X property marketplace.",
  alternates: { canonical: `${SITE_URL}/help` },
  openGraph: { url: `${SITE_URL}/help` },
};

export default function HelpPage() {
  const faqs = [
    {
      question: "How do I create an account on Floora-X?",
      answer: "Click the 'Register' button at the top right of any page. Choose your account type (Client, Landlord, Agent, or Agency), fill in your details, and verify your email address. You'll then have access to your dashboard.",
    },
    {
      question: "How do I list a property?",
      answer: "After registering as a Landlord, Agent, or Agency and completing ID verification, go to your dashboard and click 'Add Property'. Fill in the property details, upload photos, and submit for admin review. Once approved, your listing will go live.",
    },
    {
      question: "What is Floora-Trust?",
      answer: "Floora-Trust is our protected transaction service. When you agree on a price with a seller, you can start a Floora-Trust transaction. The money is held by a licensed partner and only released when both parties confirm the handover conditions are met. This protects both buyers and sellers.",
    },
    {
      question: "How do I contact a property owner or agent?",
      answer: "On any property page, you can send an enquiry or request an inspection. This creates a conversation thread where you can message the listing owner directly. Contact details are never shown publicly for security.",
    },
    {
      question: "What are the fees for using Floora-X?",
      answer: "Browsing and listing properties is free. Floora-Trust transactions incur a 1% fee from the buyer and 1% from the seller (paid from the transaction amount). Client actions like enquiries and inspection requests may cost points when the credits system is enabled.",
    },
    {
      question: "How does property verification work?",
      answer: "We offer manual ID verification using NIN (National Identification Number). You upload a photo of your NIN card and record a short video holding it while saying a random code. Our admin team reviews submissions. Address verification requires a utility bill dated within 3 months.",
    },
    {
      question: "Can I edit or remove my listing?",
      answer: "Yes. From your dashboard, go to 'My Properties' where you can edit listings, mark them as sold/rented, renew expired listings, take them down (archive), or relist them. Published listings can only have price changes without re-review; other changes require admin re-approval.",
    },
    {
      question: "What happens if there's a dispute with a transaction?",
      answer: "Floora-Trust has a dispute resolution process. If a buyer receives a property that doesn't match the agreement, they can raise a dispute. Both parties submit evidence, and our admin team makes a decision to release funds, refund, or split the amount. The dispute feature is currently being built.",
    },
    {
      question: "How do property alerts work?",
      answer: "From any search results page, click 'Alert me about new matches' to create an alert. You'll receive in-app notifications when new listings matching your criteria are approved. You can manage alerts from your dashboard.",
    },
    {
      question: "Is my personal information secure?",
      answer: "Yes. We use industry-standard security measures including encrypted connections, secure password storage, and private storage buckets for verification documents. We never share your contact details publicly. See our Privacy Policy for full details.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-navy">Help Centre</h1>
        <p className="text-lg text-ink/75 max-w-2xl mx-auto">
          Find answers to common questions about using Floora-X. Can't find what you're looking for?
          <Link href="/contact" className="font-semibold text-teal hover:underline ml-1">Contact us</Link>
        </p>
      </section>

      <section className="space-y-4">
        {faqs.map((faq, index) => (
          <details key={index} className="rounded-2xl border border-navy/10 bg-white p-6 group">
            <summary className="flex items-center justify-between cursor-pointer list-none font-semibold text-navy text-lg">
              {faq.question}
              <svg className="h-5 w-5 text-ink/50 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="mt-4 text-ink/80 leading-relaxed">
              {faq.answer}
            </div>
          </details>
        ))}
      </section>

      <section className="space-y-6 rounded-2xl border border-navy/10 bg-white p-6 md:p-8 text-center">
        <h2 className="text-2xl font-bold text-navy">Still Need Help?</h2>
        <p className="mt-3 text-ink/75">Our support team is here to assist you.</p>
        <Link
          href="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-navy font-bold hover:bg-amber/90 transition"
        >
          Contact Support
        </Link>
      </section>
    </div>
  );
}