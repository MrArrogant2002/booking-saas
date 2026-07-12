import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://slotly.vercel.app"),
  title: {
    default: "Slotly — Bookings on autopilot for small businesses",
    template: "%s · Slotly",
  },
  description:
    "Slotly is a booking platform for service businesses: publish your services and hours, and let customers book appointments 24/7 — no phone tag, no double-bookings.",
  keywords: [
    "appointment booking",
    "scheduling software",
    "online booking",
    "reservations",
    "calendar",
    "SaaS",
  ],
  openGraph: {
    title: "Slotly — Bookings on autopilot for small businesses",
    description:
      "Publish your services and hours, and let customers book appointments 24/7.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${sora.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
