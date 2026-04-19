import { Font } from "@react-pdf/renderer";

export const CJK_FONT_FAMILY = "Noto Sans SC";

let registered = false;

export function registerCjkFont() {
  if (registered) return;
  if (typeof window !== "undefined") {
    Font.register({
      family: CJK_FONT_FAMILY,
      fonts: [
        { src: "/fonts/NotoSansSC-Regular.otf", fontWeight: 400 },
        { src: "/fonts/NotoSansSC-Bold.otf", fontWeight: 700 },
      ],
    });
    registered = true;
  }
  // In Node/tsx scripts: register via `registerCjkFontNode()` before rendering.
}

export async function registerCjkFontNode() {
  if (registered) return;
  if (typeof window !== "undefined") return;
  const path = await import("node:path");
  const regular = path.resolve(
    process.cwd(),
    "public/fonts/NotoSansSC-Regular.otf"
  );
  const bold = path.resolve(
    process.cwd(),
    "public/fonts/NotoSansSC-Bold.otf"
  );
  Font.register({
    family: CJK_FONT_FAMILY,
    fonts: [
      { src: regular, fontWeight: 400 },
      { src: bold, fontWeight: 700 },
    ],
  });
  registered = true;
}
