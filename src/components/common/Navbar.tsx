"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "./ThemeToggle";
import { Menu, X, ChevronDown, LogOut } from "lucide-react";
import { useState } from "react";

type NavUser = { id: string; name: string; email: string; role: string } | null;

export function Navbar({ user }: { user: NavUser }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { href: "/browse", label: "Browse", auth: false },
    { href: "/for-you", label: "For You", auth: true },
    { href: "/dashboard", label: "Dashboard", auth: true },
  ];

  const adminItems = [
    { href: "/admin", label: "Review queue" },
    { href: "/admin/sources", label: "Sources" },
    { href: "/admin/analytics", label: "Analytics" },
    { href: "/admin/post", label: "Post an opportunity" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <nav className="container-main" aria-label="Main navigation">
        <div className="flex h-[68px] items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-3" aria-label="Campus Opportunities home">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center border border-ink/70 font-serif text-[17px] leading-none text-ink transition-colors group-hover:border-moss group-hover:text-moss"
            >
              C
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[17px] tracking-[-0.01em] text-ink">Campus Opportunities</span>
              <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-muted">
                Office of Student Affairs
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => {
              if (item.auth && !user) return null;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "border-b-2 py-1 text-[13px] font-medium transition-colors",
                    isActive(item.href)
                      ? "border-ink text-ink"
                      : "border-transparent text-muted hover:border-rule-strong hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={cn(
                  "border-b-2 py-1 text-[13px] font-medium transition-colors",
                  isActive("/admin")
                    ? "border-ink text-ink"
                    : "border-transparent text-muted hover:border-rule-strong hover:text-ink"
                )}
              >
                Staff
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className="flex items-center gap-2 border border-transparent px-2 py-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:border-rule hover:text-ink"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="hidden max-w-[140px] truncate sm:block">{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} aria-hidden="true" />
                    <div
                      className="absolute right-0 z-50 mt-2 w-60 rounded-[2px] border border-rule bg-surface py-1"
                      role="menu"
                    >
                      <div className="border-b border-rule px-4 py-3">
                        <p className="text-sm font-medium text-ink">{user.name}</p>
                        <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
                        <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                          {user.role === "ADMIN" ? "Staff account" : "Student account"}
                        </p>
                      </div>
                      <Link
                        href="/onboarding"
                        className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
                        onClick={() => setUserMenuOpen(false)}
                        role="menuitem"
                      >
                        Profile &amp; preferences
                      </Link>
                      <Link
                        href="/dashboard"
                        className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
                        onClick={() => setUserMenuOpen(false)}
                        role="menuitem"
                      >
                        Your dashboard
                      </Link>
                      {user.role === "ADMIN" && (
                        <div className="mt-1 border-t border-rule pt-1">
                          <p className="px-4 pb-1 pt-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                            Staff tools
                          </p>
                          {adminItems.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
                              onClick={() => setUserMenuOpen(false)}
                              role="menuitem"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      )}
                      <form action="/api/auth/logout" method="POST" className="mt-1 border-t border-rule pt-1">
                        <button
                          type="submit"
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-[13px] text-rust transition-colors hover:bg-rust-soft"
                          role="menuitem"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          Sign out
                        </button>
                      </form>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-3 sm:flex">
                <Link
                  href="/login"
                  className="text-[13px] font-medium text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  Sign in
                </Link>
                <Link href="/register">
                  <Button size="sm">Create account</Button>
                </Link>
              </div>
            )}

            <button
              type="button"
              className="p-2 text-ink md:hidden"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-rule py-4 md:hidden">
            <div className="flex flex-col">
              {navItems.map((item) => {
                if (item.auth && !user) return null;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "border-b border-rule py-3 text-sm font-medium transition-colors",
                      isActive(item.href) ? "text-ink" : "text-muted hover:text-ink"
                    )}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {user?.role === "ADMIN" && (
                <>
                  <p className="pb-1 pt-4 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                    Staff tools
                  </p>
                  {adminItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="border-b border-rule py-3 text-sm text-ink-soft transition-colors hover:text-ink"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </>
              )}
              {!user && (
                <div className="flex items-center gap-3 pt-4">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="secondary" size="sm">
                      Sign in
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button size="sm">Create account</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
