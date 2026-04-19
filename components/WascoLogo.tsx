import { Svg, Circle, Text as PdfText, G } from "@react-pdf/renderer";

export function WascoLogoSvg({ size = 70 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx="50" cy="50" r="48" fill="#c8102e" />
      <Circle cx="50" cy="50" r="42" fill="none" stroke="white" strokeWidth={1.5} />
      <G>
        <PdfText
          x="50"
          y="58"
          fill="white"
          style={{
            fontSize: 38,
            fontFamily: "Helvetica-Bold",
            textAnchor: "middle",
          }}
        >
          W
        </PdfText>
      </G>
      <PdfText
        x="50"
        y="18"
        fill="white"
        style={{ fontSize: 7, fontFamily: "Helvetica-Bold", textAnchor: "middle" }}
      >
        WASCO
      </PdfText>
      <PdfText
        x="50"
        y="90"
        fill="white"
        style={{ fontSize: 7, fontFamily: "Helvetica-Bold", textAnchor: "middle" }}
      >
        TRADING
      </PdfText>
    </Svg>
  );
}
