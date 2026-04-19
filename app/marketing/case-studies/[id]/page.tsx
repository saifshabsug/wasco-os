import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { CaseStudyForm } from "@/components/CaseStudyForm";
import { getCaseStudy } from "@/lib/data/case-studies";

export default async function EditCaseStudyPage(
  props: PageProps<"/marketing/case-studies/[id]">
) {
  const { id } = await props.params;
  const cs = await getCaseStudy(id);
  if (!cs) notFound();
  return (
    <div>
      <PageHeader
        title={cs.title}
        description={cs.published ? "Published" : "Draft"}
      />
      <div className="px-8 py-6">
        <CaseStudyForm initial={cs} />
      </div>
    </div>
  );
}
