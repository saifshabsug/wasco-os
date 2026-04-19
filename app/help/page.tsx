import { PageHeader } from "@/components/PageHeader";
import { HelpBook } from "@/components/HelpBook";
import { loadManualArabic, extractSections } from "@/lib/help/load-manual";

export const metadata = {
  title: "دليل الاستخدام — Wasco OS",
};

export default function HelpPage() {
  const content = loadManualArabic();
  const sections = extractSections(content);
  return (
    <div>
      <PageHeader
        title="دليل الاستخدام"
        description="كل ميزة في النظام مشروحة بالعربي مع أمثلة."
      />
      <HelpBook content={content} sections={sections} />
    </div>
  );
}
