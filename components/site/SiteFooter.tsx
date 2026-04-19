import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                W
              </div>
              <span className="text-sm font-bold">WASCO TRADING</span>
            </div>
            <p className="text-xs text-zinc-600">
              Custom AAC production lines and industrial machinery,
              sourced from China, engineered for the Gulf.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Company
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/site/about" className="text-zinc-700 hover:text-red-700">
                  About
                </Link>
              </li>
              <li>
                <Link href="/site/services" className="text-zinc-700 hover:text-red-700">
                  Services
                </Link>
              </li>
              <li>
                <Link
                  href="/site/case-studies"
                  className="text-zinc-700 hover:text-red-700"
                >
                  Case Studies
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Engage
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/site/quote-request"
                  className="text-zinc-700 hover:text-red-700"
                >
                  Request a quote
                </Link>
              </li>
              <li>
                <Link href="/site/contact" className="text-zinc-700 hover:text-red-700">
                  Contact us
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Reach us
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <span className="block font-semibold text-zinc-800">China Office</span>
                Dongguan, Dongcheng District, Hengchi Road, Business Office 2512
              </li>
              <li>
                <span className="block font-semibold text-zinc-800">Mobile</span>
                +86 130-266-11145
              </li>
              <li>
                <span className="block font-semibold text-zinc-800">Email</span>
                info@wascotrading.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-xs text-zinc-500">
          © {new Date().getFullYear()} Wasco Trading Company · All rights
          reserved
        </div>
      </div>
    </footer>
  );
}
