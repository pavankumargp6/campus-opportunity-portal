import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function CTASection() {
  return (
    <section>
      <div className="container-main py-16 lg:py-20">
        <div className="grid gap-8 border border-rule bg-surface p-7 min-[900px]:grid-cols-[1.25fr_0.75fr] min-[900px]:gap-12 lg:p-12">
          <div>
            <p className="eyebrow">For clubs and departments</p>
            <h2 className="section-title mt-3 max-w-xl text-ink">
              Posting something students should see?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
              Send the listing to the Office of Student Affairs. Staff review every submission before
              it appears in the register, so students can trust what they find here. Student accounts
              can save, track, and export anything that is published.
            </p>
            <p className="mt-4 text-[12px] text-muted">
              Corrections and takedown requests:{" "}
              <a
                href="mailto:opportunities@campus.edu"
                className="text-ink-soft underline decoration-rule-strong underline-offset-4 hover:text-moss"
              >
                opportunities@campus.edu
              </a>
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 border-t border-rule pt-6 min-[900px]:border-l min-[900px]:border-t-0 min-[900px]:pl-10 min-[900px]:pt-0">
            <Link href="/login">
              <Button className="w-full">Staff sign in</Button>
            </Link>
            <Link href="/browse">
              <Button variant="secondary" className="w-full">
                Browse the register
              </Button>
            </Link>
            <p className="mt-1 text-[12px] leading-5 text-muted">
              Students: set your interests once and the For You page will do the sorting.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
