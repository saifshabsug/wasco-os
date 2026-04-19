import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { listCaseStudies } from "@/lib/data/case-studies";
import { Plus } from "lucide-react";

export default async function CaseStudiesAdminPage() {
  const studies = await listCaseStudies();
  return (
    <div>
      <PageHeader
        title="Case Studies"
        description="Public case studies that appear on /site/case-studies."
        action={
          <Link
            href="/marketing/case-studies/new"
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <Plus size={16} /> New Case Study
          </Link>
        }
      />
      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Country / Category</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {studies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                    No case studies yet.
                  </td>
                </tr>
              ) : (
                studies.map((cs) => (
                  <tr key={cs.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/marketing/case-studies/${cs.id}`}
                        className="font-medium text-red-700 hover:underline"
                      >
                        {cs.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-600">
                      {cs.slug}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {[cs.country, cs.productCategory]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{cs.language}</td>
                    <td className="px-4 py-3">
                      {cs.published ? (
                        <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                          published
                        </span>
                      ) : (
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                          draft
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
