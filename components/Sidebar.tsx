"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  FileText,
  Users,
  Factory,
  Wallet,
  FilePlus,
  Sparkles,
  Truck,
  MessagesSquare,
  Camera,
  Megaphone,
  Mailbox,
  BookOpen,
  Globe,
  BarChart3,
  LogOut,
  BookMarked,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, group: "Core" },
  { href: "/documents/new", label: "New Document", icon: FilePlus, group: "Core" },
  { href: "/documents", label: "Documents", icon: FileText, group: "Core" },
  { href: "/clients", label: "Clients", icon: Users, group: "Core" },
  { href: "/suppliers", label: "Suppliers", icon: Factory, group: "Core" },
  { href: "/statement", label: "Statement", icon: Wallet, group: "Core" },
  { href: "/sourcing", label: "AI Sourcing", icon: Sparkles, group: "AI" },
  { href: "/chats", label: "Chat Archives", icon: MessagesSquare, group: "AI" },
  { href: "/statement/import", label: "Bank OCR Import", icon: Camera, group: "AI" },
  { href: "/shipments", label: "Shipments", icon: Truck, group: "Ops" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, group: "Ops" },
  { href: "/marketing/leads", label: "Leads", icon: Mailbox, group: "Marketing" },
  { href: "/marketing/case-studies", label: "Case Studies", icon: BookOpen, group: "Marketing" },
  { href: "/marketing/posts", label: "Content Posts", icon: Megaphone, group: "Marketing" },
  { href: "/site", label: "View public site ↗", icon: Globe, group: "Marketing" },
  { href: "/help", label: "User Manual", icon: BookMarked, group: "Help" },
];

const GROUPS: Array<{ label: string; key: string }> = [
  { key: "Core", label: "Operations" },
  { key: "AI", label: "Intelligence" },
  { key: "Ops", label: "Logistics" },
  { key: "Marketing", label: "Marketing" },
  { key: "Help", label: "Help" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Hide sidebar on public-facing pages
  if (pathname.startsWith("/track/")) return null;
  if (pathname === "/site" || pathname.startsWith("/site/")) return null;
  if (pathname === "/login" || pathname.startsWith("/login/")) return null;
  if (pathname === "/portal" || pathname.startsWith("/portal/")) return null;

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
          W
        </div>
        <div>
          <div className="text-sm font-bold leading-tight">Wasco OS</div>
          <div className="text-[10px] text-zinc-500">v0.4 · Phase 3</div>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">
        {GROUPS.map((g) => (
          <div key={g.key}>
            <div className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              {g.label}
            </div>
            <div className="flex flex-col gap-0.5">
              {NAV.filter((n) => n.group === g.key).map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                      active
                        ? "bg-red-50 font-semibold text-red-700"
                        : "text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-zinc-200 px-3 py-3">
        {session?.user ? (
          <div className="space-y-2">
            <div className="rounded-md bg-zinc-50 px-3 py-2">
              <div className="text-sm font-semibold leading-tight">
                {session.user.name}
              </div>
              <div className="mt-0.5 text-[10px] uppercase tracking-wider text-zinc-500">
                {session.user.role}
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-zinc-600 hover:bg-zinc-50"
            >
              <LogOut size={12} /> Sign out
            </button>
          </div>
        ) : (
          <div className="px-2 text-[10px] text-zinc-500">
            Wasco Trading Company
          </div>
        )}
      </div>
    </aside>
  );
}
