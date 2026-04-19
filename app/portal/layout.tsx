import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { LogOut } from "lucide-react";
import { PortalSignOutButton } from "@/components/PortalSignOutButton";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "client_user") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/portal" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-base font-bold text-white">
              W
            </div>
            <div>
              <div className="text-sm font-bold">Wasco Client Portal</div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                {session.user.name}
              </div>
            </div>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/portal"
              className="rounded-md px-3 py-1.5 text-zinc-700 hover:text-red-700"
            >
              Overview
            </Link>
            <Link
              href="/portal/documents"
              className="rounded-md px-3 py-1.5 text-zinc-700 hover:text-red-700"
            >
              Documents
            </Link>
            <Link
              href="/portal/shipments"
              className="rounded-md px-3 py-1.5 text-zinc-700 hover:text-red-700"
            >
              Shipments
            </Link>
            <Link
              href="/help"
              className="rounded-md px-3 py-1.5 text-zinc-700 hover:text-red-700"
            >
              Help
            </Link>
            <PortalSignOutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
