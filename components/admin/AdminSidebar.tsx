"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut } from "lucide-react";
import { logoutAdmin } from "@/lib/auth";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Add PG", href: "/admin/add-pg" },
  { label: "PGs", href: "/admin/pgs" },
  { label: "Students", href: "/admin/students" },
];

export function AdminSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    await logoutAdmin();
    router.push("/admin/login");
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#0f5129] p-5 text-white">
      <div>
        <div className="mb-8">
          <p className="font-[family-name:var(--font-poppins)] text-lg font-bold tracking-tight">
            Near PG
          </p>
          <p className="text-xs text-emerald-200/80">Admin console</p>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#1a7a40] font-semibold text-white"
                    : "text-emerald-100 hover:bg-[#166535]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-emerald-100 transition hover:bg-[#166535]"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout</span>
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f8faf9]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Header + Drawer */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-[#0f5129] px-4 py-3 text-white lg:hidden">
          <div>
            <p className="font-[family-name:var(--font-poppins)] text-base font-bold">
              Near PG
            </p>
            <p className="text-[11px] text-emerald-200/80">Admin console</p>
          </div>
          <button
            type="button"
            aria-label="Toggle admin menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 hover:bg-[#166535]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="w-64">{navContent}</div>
            <div
              className="flex-1 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
