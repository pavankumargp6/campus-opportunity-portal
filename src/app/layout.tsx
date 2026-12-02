import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Campus Opportunities · Office of Student Affairs",
  description:
    "The campus register of hackathons, internships, coding contests, workshops, scholarships, and technical events — reviewed by the Office of Student Affairs.",
  keywords: [
    "hackathon",
    "internship",
    "coding contest",
    "workshop",
    "scholarship",
    "student opportunities",
    "campus events",
  ],
  authors: [{ name: "Office of Student Affairs" }],
  openGraph: {
    title: "Campus Opportunities",
    description:
      "One register for hackathons, internships, contests, workshops, and scholarships.",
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
      <body className={`${inter.variable} bg-paper text-ink font-sans antialiased`}>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
