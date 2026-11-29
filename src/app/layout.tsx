import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Campus Opportunity Portal | Discover Hackathons, Internships & More",
  description: "One platform to discover, filter, track, and get reminded about hackathons, coding contests, internships, workshops, scholarships, and technical events.",
  keywords: ["hackathon", "internship", "coding contest", "workshop", "scholarship", "student opportunities", "tech events"],
  authors: [{ name: "Campus Opportunity Portal" }],
  openGraph: {
    title: "Campus Opportunity Portal",
    description: "Discover hackathons, internships, coding contests, workshops, and scholarships in one place.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}