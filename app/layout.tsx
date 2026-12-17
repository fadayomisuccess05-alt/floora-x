import type { Metadata, Viewport } from "next";
import { Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ConfirmProvider } from "@/components/ConfirmDialog";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import { AuthProvider } from "@/components/AuthProvider";
import { SITE_URL } from "@/lib/site";
import { getBlogNavCategories, type NavBlogCategory } from "@/lib/blog";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Floora-X | Nigeria's property marketplace",
    template: "%s | Floora-X",
  },
  description:
    "Buy, rent and list properties across Nigeria. Connect with verified agents, agencies and landlords.",
  applicationName: "Floora-X",
  appleWebApp: { capable: true, title: "Floora-X", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0B2545",
  width: "device-width",
  initialScale: 1,
};

async function getBlogNavCategoriesSafe(): Promise<NavBlogCategory[]> {
  try {
    return await getBlogNavCategories();
  } catch {
    // DB may not have blog tables before migration — header works without categories
    return [];
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const blogNavCategories = await getBlogNavCategoriesSafe();
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${dmSans.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-dvh flex-col antialiased"
      >
        <AuthProvider>
          <ConfirmProvider>
            <ServiceWorkerRegistration />
            <SiteHeader blogCategories={blogNavCategories} />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </ConfirmProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
