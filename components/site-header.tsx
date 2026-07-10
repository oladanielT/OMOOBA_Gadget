"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, ShoppingCart, User, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { getCategories } from "@/lib/api";
import {
  getStoredAppUser,
  isAdminUser,
  persistSupabaseSession,
} from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SearchDialog } from "@/components/search-dialog";
import { supabase } from "@/lib/supabase";

const SECONDARY_LINKS = [
  { label: "Repairs", href: "/repairs" },
  { label: "Trade-In", href: "/trade-in" },
  { label: "Student Deals", href: "/shop?studentDeal=true" },
];

export function SiteHeader() {
  const router = useRouter();
  const { count, setOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [accountHref, setAccountHref] = useState("/login");

  useEffect(() => {
    getCategories().then(setCategories);

    // Initial client-side check from local storage
    const storedUser = getStoredAppUser();
    setAccountHref(
      storedUser
        ? isAdminUser(storedUser)
          ? "/admin"
          : "/dashboard/settings"
        : "/login",
    );

    // Listen to real-time auth state changes to keep the link in sync
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        try {
          const profile = await persistSupabaseSession(session);
          setAccountHref(
            isAdminUser(profile) ? "/admin" : "/dashboard/settings",
          );
        } catch {
          // Profile DB call may fail (e.g. race with login form's own persist call);
          // the auth session itself is still valid so treat user as signed in.
          const storedUser = getStoredAppUser();
          setAccountHref(
            storedUser
              ? isAdminUser(storedUser)
                ? "/admin"
                : "/dashboard/settings"
              : "/dashboard/settings",
          );
        }
      } else {
        // Only set to /login if we don't have a stored app user profile in localStorage
        const storedUser = getStoredAppUser();
        setAccountHref(
          storedUser
            ? isAdminUser(storedUser)
              ? "/admin"
              : "/dashboard/settings"
            : "/login",
        );
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const storedUser = getStoredAppUser();
    setAccountHref(
      localStorage.getItem("token") && storedUser
        ? isAdminUser(storedUser)
          ? "/admin"
          : "/dashboard/settings"
        : "/login",
    );
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const navLinks = [
    { label: "Shop All", href: "/shop" },
    ...categories.map((c) => ({
      label: c.label,
      href: `/shop?category=${c.id}`,
    })),
  ];
  const customerAccountHref =
    accountHref === "/login" ? "/login" : "/dashboard/settings";
  const customerAccountLabel =
    accountHref === "/login" ? "Sign In / Account" : "My Account";

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
        {/* Announcement bar */}
        {/* <div className="bg-foreground text-background max-[280px]:hidden">
        <p className="mx-auto max-w-7xl px-3 py-2 text-center text-xs font-medium tracking-wide sm:px-4">
          Free next-day delivery in Lagos & Abuja on orders over{' '}
          {'\u20A6'}500,000
        </p>
      </div> */}

        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:h-16 sm:gap-4 sm:px-4">
          <button
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-muted lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary font-serif text-lg font-semibold text-primary-foreground">
              O
            </span>
            <span className="font-serif text-xl font-semibold tracking-tight max-[360px]:hidden">
              OMOOBA
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <SearchDialog />
            <button
              onClick={() => router.push(accountHref)}
              aria-label="Account"
              className="hidden sm:inline-flex size-8 items-center justify-center rounded-lg text-sm font-medium transition-all hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <User className="size-5" />
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setOpen(true)}
              aria-label={`Cart, ${count} items`}
            >
              <ShoppingCart className="size-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular-nums">
                  {count}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Secondary services bar */}
        <div className="hidden border-t border-border/60 lg:block">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-2">
            {SECONDARY_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <span className="ml-auto text-xs text-muted-foreground">
              Genuine devices - Warranty-backed - Paystack secured
            </span>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-[min(20rem,88vw)] flex-col overflow-y-auto bg-background p-4 pt-[max(1rem,env(safe-area-inset-top))] shadow-xl sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex min-w-0 items-center gap-2"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary font-serif text-lg font-semibold text-primary-foreground">
                  O
                </span>
                <span className="truncate font-serif text-lg font-semibold">
                  OMOOBA
                </span>
              </Link>
              <button
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-muted"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="flex h-14 flex-col items-center justify-center gap-1 rounded-lg border text-xs font-medium"
              >
                <Search className="size-4" />
                Shop
              </Link>
              <Link
                href={customerAccountHref}
                onClick={() => setMobileOpen(false)}
                className="flex h-14 flex-col items-center justify-center gap-1 rounded-lg border text-xs font-medium"
              >
                <User className="size-4" />
                Account
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setOpen(true);
                }}
                className="flex h-14 flex-col items-center justify-center gap-1 rounded-lg border text-xs font-medium"
              >
                <ShoppingCart className="size-4" />
                Cart
              </button>
            </div>

            <nav className="mt-5 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  router.push(customerAccountHref);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted cursor-pointer"
              >
                <User className="size-4" />
                {customerAccountLabel}
              </button>
            </nav>
            <div className="mt-4 border-t pt-4">
              <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Services
              </p>
              <nav className="flex flex-col gap-1">
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      <CartDrawer />
    </>
  );
}
