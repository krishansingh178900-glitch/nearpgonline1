"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#157a3d]"
          >
            <span className="inline-block h-6 w-6 rounded-md bg-[#157a3d]" />
            <span className="font-[family-name:var(--font-poppins)]">
              Near PG Online
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 md:flex">
            <Link
              href="/search"
              className="text-sm font-semibold text-gray-900 transition hover:text-[#157a3d]"
            >
              Find PGs
            </Link>
            <Link
              href="/search?gender=Girls"
              className="text-sm font-medium text-gray-600 transition hover:text-[#157a3d]"
            >
              girl pg
            </Link>
            <Link
              href="/search?gender=Boys"
              className="text-sm font-medium text-gray-600 transition hover:text-[#157a3d]"
            >
              boy pg
            </Link>
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="text-sm font-medium text-gray-600 transition hover:text-[#157a3d]"
            >
              Login
            </button>
            <Link
              href="/counselling"
              className="rounded-lg bg-[#157a3d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#116331]"
            >
              Get counselling
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="border-t border-gray-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <Link
                href="/search"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-900 hover:bg-[#f2fcf5]"
              >
                Find PGs
              </Link>
              <Link
                href="/search?gender=Girls"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-[#f2fcf5]"
              >
                girl pg
              </Link>
              <Link
                href="/search?gender=Boys"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-[#f2fcf5]"
              >
                boy pg
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setLoginOpen(true);
                }}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-[#f2fcf5]"
              >
                Login
              </button>
              <Link
                href="/counselling"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-lg bg-[#157a3d] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#116331]"
              >
                Get counselling
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Login Info Modal */}
      {loginOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2
                id="login-modal-title"
                className="text-lg font-bold text-gray-900"
              >
                Student Login
              </h2>
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              Student login is not connected yet. You can still browse PGs,
              request a visit, or apply for free counselling without an account.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <Link
                href="/counselling"
                onClick={() => setLoginOpen(false)}
                className="rounded-lg bg-[#157a3d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#116331]"
              >
                Get counselling
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
