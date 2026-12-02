"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Mail, Lock, User, AlertCircle, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";

const PASSWORD_REQUIREMENTS = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "One number", test: (p: string) => /\d/.test(p) },
  { label: "One special character", test: (p: string) => /[!@#$%^&*]/.test(p) },
];

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const unmet = PASSWORD_REQUIREMENTS.filter((req) => !req.test(password));
    if (unmet.length > 0) {
      setError("Password does not meet the requirements below.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push(callbackUrl);
        router.refresh();
      } else {
        setError(data.error || "Registration failed.");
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
              <p className="eyebrow">Student accounts</p>
              <h1 className="display mt-4 max-w-md text-[3.25rem] text-ink">
                Join the campus register.
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-muted">
                Tell the register what you study and what you are interested in. It will keep the
                relevant listings together and put the closing dates where you can see them.
              </p>
            </div>
            <div className="mt-12 border-t border-rule pt-6">
              <p className="text-[13px] leading-6 text-muted">
                Accounts are for current students. Staff and club accounts are issued by the Office
                of Student Affairs.
              </p>
            </div>
          </aside>

          <section className="flex items-center py-12 min-[900px]:py-0 min-[900px]:pl-14">
            <div className="w-full max-w-sm">
              <p className="eyebrow lg:hidden">Campus Opportunities</p>
              <h2 className="mt-2 font-serif text-3xl text-ink">Create an account</h2>
              <p className="mt-2 text-[13px] text-muted">
                It takes about a minute. You can change these details later.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {error && (
                  <div className="flex items-start gap-2 border-l-2 border-rust pl-3 text-[13px] text-rust" role="alert">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {error}
                  </div>
                )}

                <Input
                  label="Full name"
                  type="text"
                  placeholder="As it appears on your student record"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  leftIcon={<User className="h-4 w-4 text-muted" />}
                />

                <Input
                  label="Campus email"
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
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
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

                <Input
                  label="Confirm password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  leftIcon={<Lock className="h-4 w-4 text-muted" />}
                />

                <div className="border-t border-rule pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Password requirements
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {PASSWORD_REQUIREMENTS.map((req) => {
                      const met = req.test(password);
                      return (
                        <li
                          key={req.label}
                          className={cn(
                            "flex items-center gap-2 text-[12px]",
                            met ? "text-moss" : "text-muted"
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex h-3.5 w-3.5 items-center justify-center border text-[9px]",
                              met ? "border-moss bg-moss-soft" : "border-rule"
                            )}
                          >
                            {met ? "✓" : ""}
                          </span>
                          {req.label}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? "Creating account…" : "Create account"}
                </Button>
              </form>

              <p className="mt-7 border-t border-rule pt-5 text-[13px] text-muted">
                Already registered?{" "}
                <Link
                  href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                  className="font-medium text-ink underline decoration-rule-strong underline-offset-4 transition-colors hover:text-moss"
                >
                  Sign in
                </Link>
              </p>
              <p className="mt-2 text-[12px] leading-5 text-muted">
                By creating an account you agree to use the register for its intended purpose and to
                keep your login details private.
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner size="lg" />
        </div>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
