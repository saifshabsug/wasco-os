"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function PortalSignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="ml-2 flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
    >
      <LogOut size={12} /> Sign out
    </button>
  );
}
