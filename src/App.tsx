import { useState } from "react";
import { FullCaudSurvey } from "./FullCaudSurvey";
import { generateCaudLabelPng } from "./generateLabelPng";
import type { SurveyResult } from "./labelMapping";
import { saveSubmissionToSupabase } from "./storage";

export default function App() {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [result, setResult] = useState<SurveyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);



async function handleComplete(survey: SurveyResult) {
  setLoading(true);
  setErrorMsg(null);
  setImgUrl(null);
  setResult(survey);

  try {
    const url = await generateCaudLabelPng(survey);
    if (!url) throw new Error("No PNG generated");

    setImgUrl(url);

    // Fire-and-forget style: log but don't break UX
 saveSubmissionToSupabase(survey, url).then(
  (res: { success: boolean; error?: string }) => {
    if (!res.success) {
      console.warn("[CAUD] Failed to persist to Supabase:", res.error);
    }
  }
);

  } catch (e: any) {
    console.error("[CAUD] Error generating label", e);
    setErrorMsg(e?.message || "Error generating label");
  } finally {
    setLoading(false);
  }
}


  function handleDownload() {
    if (!imgUrl || !result) return;
    const a = document.createElement("a");
    a.href = imgUrl;
    a.download = `${result.submissionId || "CAUD-Label"}.png`;
    a.click();
  }

  function handleReset() {
    setImgUrl(null);
    setResult(null);
    setErrorMsg(null);
  }

  return (
    <div>
      {!imgUrl && (
        <FullCaudSurvey onComplete={handleComplete} />
      )}

      {loading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.55)",
            color: "#fff",
            zIndex: 50,
          }}
        >
          Generating CAUD label…
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#b91c1c",
            color: "#fff",
            padding: "8px 14px",
            borderRadius: 999,
            fontSize: 12,
          }}
        >
          {errorMsg}
        </div>
      )}

{imgUrl && result && (
  <div
    style={{
      minHeight: "100vh",
      background: "#f5f5f7",
      color: "#111827",
      display: "flex",
      justifyContent: "center",
      padding: "40px 16px",
    }}
  >
    <div
      style={{
        maxWidth: 960,
        width: "100%",
        margin: "0 auto",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          flex: "0 0 auto",
          padding: 24,
          borderRadius: 24,
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          boxShadow: "0 14px 40px rgba(15,23,42,0.06)",
        }}
      >
        <h1
          style={{
            fontSize: 22,
            fontWeight: 600,
            marginBottom: 4,
          }}
        >
          CAUD Label generated
        </h1>
        <p
          style={{
            fontSize: 12,
            color: "#6b7280",
            marginBottom: 12,
          }}
        >
          Download and display this label with your work. Keep the ID so it can be verified.
        </p>
        <img
          src={imgUrl}
          alt="CAUD Label"
          style={{
            width: 360,
            height: 450,
            borderRadius: 18,
            border: "1px solid #e5e7eb",
            background: "transparent",
            display: "block",
          }}
        />
        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
          <button
            onClick={handleDownload}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: "none",
              background: "#111827",
              color: "#fff",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Download PNG
          </button>
          <button
            onClick={handleReset}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: "1px solid #d1d5db",
              background: "#ffffff",
              color: "#111827",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Create another
          </button>
        </div>
      </div>

      <div
        style={{
          flex: "1 1 260px",
          padding: 20,
          borderRadius: 24,
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          boxShadow: "0 14px 40px rgba(15,23,42,0.03)",
          fontSize: 12,
        }}
      >
        <h2
          style={{
            fontSize: 14,
            fontWeight: 600,
            marginBottom: 6,
          }}
        >
          Submission summary
        </h2>
        <p><strong>ID:</strong> {result.submissionId}</p>
        <p><strong>Title:</strong> {result.projectTitle}</p>
        <p><strong>Creator:</strong> {result.creatorName}</p>
        <p><strong>Overall band:</strong> {result.overallBand}</p>
        <p><strong>Purposes:</strong> {result.purposesQ5.join(", ") || "—"}</p>
      </div>
    </div>
  </div>
)}
    </div>
  );
}
