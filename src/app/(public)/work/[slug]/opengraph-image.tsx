import { ImageResponse } from "next/og";
import { getPublishedCaseStudies } from "@/lib/services/public-data";
import { CATEGORY_LABELS } from "@/lib/db/constants";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const studies = await getPublishedCaseStudies();
  const study = studies.find((c) => c.slug === slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #040E26 0%, #061433 60%, #0EA5E9 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "0.04em" }}>
            SOFTWAVE SOLUTIONS
          </div>
          {study && (
            <div
              style={{
                fontSize: 20,
                padding: "8px 18px",
                borderRadius: 999,
                background: "rgba(0, 229, 180, 0.18)",
                color: "#00E5B4",
                fontWeight: 600,
              }}
            >
              {CATEGORY_LABELS[study.category]} · {study.year}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.1 }}>
            {study?.title || "Softwave Solutions Case Study"}
          </div>
          {study?.headlineMetric && (
            <div style={{ fontSize: 34, fontWeight: 700, color: "#00E5B4" }}>
              {study.headlineMetric}
            </div>
          )}
        </div>

        <div style={{ fontSize: 22, color: "#CBD5E1" }}>
          softwavesolution.com/work/{slug}
        </div>
      </div>
    ),
    { ...size }
  );
}
