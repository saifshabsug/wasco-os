import { PageHeader } from "@/components/PageHeader";
import { PostDrafter } from "@/components/PostDrafter";
import { listPosts } from "@/lib/data/posts";
import { listCaseStudies } from "@/lib/data/case-studies";
import { aiEnabled } from "@/lib/ai/claude";

export default async function PostsPage() {
  const [posts, caseStudies] = await Promise.all([
    listPosts(),
    listCaseStudies(),
  ]);

  return (
    <div>
      <PageHeader
        title="Content posts"
        description="Draft LinkedIn posts from case studies with Claude. Copy, review, publish."
      />
      <div className="space-y-6 px-8 py-6">
        <PostDrafter
          caseStudies={caseStudies.map((cs) => ({
            id: cs.id,
            title: cs.title,
          }))}
          aiEnabled={aiEnabled()}
        />

        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Saved posts ({posts.length})
            </h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">AI</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                    No saved posts yet.
                  </td>
                </tr>
              ) : (
                posts.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 text-xs text-zinc-600">
                      {p.platform}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-700">
                      <div className="line-clamp-2 max-w-md">
                        {p.subject ? (
                          <strong>{p.subject} · </strong>
                        ) : null}
                        {p.content}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${
                          p.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : p.status === "published"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500">
                      {p.generatedByAi ? "✨" : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
