import { PageHeader } from "@/components/PageHeader";
import { CaseStudyForm } from "@/components/CaseStudyForm";

export default function NewCaseStudyPage() {
  return (
    <div>
      <PageHeader
        title="New Case Study"
        description="A specific, numbers-driven story. Published ones appear on the public site."
      />
      <div className="px-8 py-6">
        <CaseStudyForm />
      </div>
    </div>
  );
}
