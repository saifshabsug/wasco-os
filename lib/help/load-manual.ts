import "server-only";
import fs from "node:fs";
import path from "node:path";

let cached: string | null = null;

export function loadManualArabic(): string {
  if (cached) return cached;
  try {
    const p = path.resolve(process.cwd(), "MANUAL_AR.md");
    cached = fs.readFileSync(p, "utf8");
  } catch {
    cached = "# دليل الاستخدام غير متاح\n\nلم نتمكن من العثور على ملف MANUAL_AR.md.";
  }
  return cached;
}

export function extractSections(md: string): { id: string; title: string; level: number }[] {
  const lines = md.split("\n");
  const sections: { id: string; title: string; level: number }[] = [];
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const title = h2[1].replace(/^[\d.]+\s*/, "").trim();
      const id = slugify(title);
      sections.push({ id, title, level: 2 });
      continue;
    }
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      const title = h3[1].trim();
      const id = slugify(title);
      sections.push({ id, title, level: 3 });
    }
  }
  return sections;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s\u0600-\u06FF]+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}
