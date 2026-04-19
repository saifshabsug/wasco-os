"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const NAV = [
  { href: "/site", label: "Home" },
  { href: "/site/services", label: "Services" },
  { href: "/site/case-studies", label: "Case Studies" },
  { href: "/site/about", label: "About" },
  { href: "/site/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/site" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-base font-bold text-white">
            W
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">
              WASCO TRADING
            </div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-500">
              Industrial sourcing
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              item.href === "/site"
                ? pathname === "/site"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${
                  active
                    ? "font-semibold text-red-700"
                    : "text-zinc-700 hover:text-red-700"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/site/quote-request"
            className="ml-3 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Get a Quote
          </Link>
          <Link
            href={pathname.startsWith("/site/ar") ? "/site" : "/site/ar"}
            className="ml-2 rounded-md border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
          >
            {pathname.startsWith("/site/ar") ? "EN" : "عربي"}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open ? (
        <div className="border-t border-zinc-200 bg-white md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/site/quote-request"
              onClick={() => setOpen(false)}
              className="rounded-md bg-red-600 px-4 py-2 text-center text-sm font-medium text-white"
            >
              Get a Quote
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
