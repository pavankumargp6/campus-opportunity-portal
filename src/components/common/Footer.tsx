import Link from "next/link";
import { Mail } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-rule bg-paper">
      <div className="container-main py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center border border-ink/70 font-serif text-[17px] leading-none text-ink"
              >
                C
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-[17px] text-ink">Campus Opportunities</span>
                <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-muted">
                  Office of Student Affairs
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              The campus register of hackathons, internships, contests, workshops, and scholarships.
              Listings are reviewed before they are published.
            </p>
            <a
              href="mailto:opportunities@campus.edu"
              className="mt-5 inline-flex items-center gap-2 text-[13px] text-ink-soft underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              opportunities@campus.edu
            </a>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Registry</h4>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/browse" className="text-[13px] text-ink-soft transition-colors hover:text-ink">
                  Browse all listings
                </Link>
              </li>
              <li>
                <Link href="/for-you" className="text-[13px] text-ink-soft transition-colors hover:text-ink">
                  Selected for you
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-[13px] text-ink-soft transition-colors hover:text-ink">
                  Your dashboard
                </Link>
              </li>
              <li>
                <Link href="/onboarding" className="text-[13px] text-ink-soft transition-colors hover:text-ink">
                  Interests &amp; preferences
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">About</h4>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted">
              Run by the Office of Student Affairs for students and campus organisations. Listings
              are reviewed before publication.
            </p>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-muted">
              Report an incorrect listing or send a correction to the email address on the left.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-rule pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Campus Opportunities · Office of Student Affairs</p>
          <p>Listings are reviewed before publication. Deadlines are shown in your local time.</p>
        </div>
      </div>
    </footer>
  );
}
