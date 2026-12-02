"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push(callbackUrl);
        router.refresh();
      } else {
        setError(data.error || "Those details did not match an account.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={null} />
      <main className="flex-1">
        <div className="container-main grid min-[900px]:min-h-[calc(100vh-68px)] min-[900px]:grid-cols-2">
          <aside className="hidden flex-col justify-between border-r border-rule py-14 pr-14 min-[900px]:flex">
            <div>
              <p className="eyebrow">Office of Student Affairs</p>
              <h1 className="display mt-4 max-w-md text-[3.25rem] text-ink">
                One account for the whole register.
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-muted">
                Save listings, track what you have applied to, export deadlines to your calendar,
                and keep the closing dates in one place.
              </p>
            </div>
            <div className="mt-12 space-y-3 border-t border-rule pt-6 text-[13px] leading-6 text-muted">
              <p>Use the email address tied to your campus account.</p>
              <p>Student accounts are free. Staff accounts are issued by the office.</p>
            </div>
          </aside>

          <section className="flex items-center py-12 min-[900px]:py-0 min-[900px]:pl-14">
            <div className="w-full max-w-sm">
              <p className="eyebrow lg:hidden">Campus Opportunities</p>
              <h2 className="mt-2 font-serif text-3xl text-ink">Sign in</h2>
              <p className="mt-2 text-[13px] text-muted">Use your campus email and password.</p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {error && (
                  <div className="flex items-start gap-2 border-l-2 border-rust pl-3 text-[13px] text-rust" role="alert">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {error}
                  </div>
                )}

                <Input
                  label="Email"
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  leftIcon={<Mail className="h-4 w-4 text-muted" />}
                />

                <div className="relative">
                  <Input
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    leftIcon={<Lock className="h-4 w-4 text-muted" />}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-[37px] text-muted transition-colors hover:text-ink"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <p className="mt-7 border-t border-rule pt-5 text-[13px] text-muted">
                No account yet?{" "}
                <Link
                  href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                  className="font-medium text-ink underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
                >
                  Create a student account
                </Link>
              </p>
              <p className="mt-2 text-[12px] leading-5 text-muted">
                Forgotten your password? Contact the Office of Student Affairs at{" "}
                <a
                  href="mailto:opportunities@campus.edu"
                  className="text-ink-soft underline decoration-rule-strong underline-offset-4 hover:text-moss"
                >
                  opportunities@campus.edu
                </a>
                .
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner size="lg" />
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
