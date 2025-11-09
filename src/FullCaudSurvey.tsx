import React, { useEffect, useMemo, useState } from "react";
import { generateSubmissionId } from "./id";
import type { SurveyResult, MediumKey, MediumUsage } from "./labelMapping";

/**
 * Useful Arts – CAUD Label App (Full Survey, Clean UI)
 * ----------------------------------------------------
 * - Single consistent light theme
 * - No visible section headers ("Basics", etc.)
 * - All single/multi choices are stacked cards
 * - Integrated scoring + mapping into SurveyResult
 * - Intro overlays for media sections preserved
 */

// ---------------- Catalogs / Schemas ----------------
const CREATIVE_CENTRALITY = [
  { value: "peripheral", label: "Peripheral - Utility or filler; no bearing on story and message" },
  { value: "supportive", label: "Supportive - Adds polish or detail but not essential to the creative outcome" },
  { value: "instrumental", label: "Instrumental - Plays a significant role in the narrative or emotional experience" },
  { value: "core", label: "Core - Central to the concept, message, or artistic value of the work" },
];

const VIDEO_TOOLS = [
  { value: "runway", label: "Runway" },
  { value: "pika", label: "Pika" },
  { value: "adobe", label: "Adobe" },
  { value: "stability", label: "Stability AI" },
  { value: "openai", label: "OpenAI" },
  { value: "other", label: "Other" },
];
const AUDIO_TOOLS = [
  { value: "elevenlabs", label: "ElevenLabs" },
  { value: "respeecher", label: "Respeecher" },
  { value: "murf", label: "Murf.ai" },
  { value: "adobe", label: "Adobe" },
  { value: "descript", label: "Descript" },
  { value: "openai", label: "OpenAI" },
  { value: "other", label: "Other" },
];
const VISUAL_TOOLS = [
  { value: "midjourney", label: "Midjourney" },
  { value: "dalle", label: "OpenAI DALL·E" },
  { value: "stable_diffusion", label: "Stable Diffusion" },
  { value: "firefly", label: "Adobe Firefly" },
  { value: "canva_magic", label: "Canva Magic" },
  { value: "photoshop_genfill", label: "Photoshop Generative Fill" },
  { value: "other", label: "Other" },
];
const TEXT_TOOLS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google" },
  { value: "jasper", label: "Jasper AI" },
  { value: "copy_ai", label: "Copy.ai" },
  { value: "writer", label: "Writer" },
  { value: "cohere", label: "Cohere" },
  { value: "other", label: "Other" },
];
const DATA_TOOLS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google" },
  { value: "stability", label: "Stability AI" },
  { value: "other", label: "Other" },
];

const VIDEO_OUTPUT_TYPES = [
  { value: "ai_scene", label: "AI-Generated Scenes or Shots" },
  { value: "ai_characters", label: "AI Characters or Performance" },
  { value: "ai_backgrounds", label: "AI-Generated Backgrounds and Plates" },
  { value: "ai_vfx", label: "AI-Generated Visual Effects (VFX)" },
  { value: "ai_support_elements", label: "AI-Generated Supporting Elements" },
];
const AUDIO_OUTPUT_TYPES = [
  { value: "ai_voiceover", label: "AI Voiceover or Narration" },
  { value: "ai_sound_design", label: "AI Sound Design and Soundscapes" },
  { value: "ai_music_composition", label: "AI Music Composition" },
  { value: "ai_vocals", label: "AI Song Vocals and Singing" },
  { value: "ai_audio_restoration", label: "AI Audio Restoration or Effects" },
];
const VISUAL_OUTPUT_TYPES = [
  { value: "ai_image_gen", label: "AI Generated Illustrations / Key Visuals" },
  { value: "ai_batch_images", label: "AI Batch Images / Variations" },
  { value: "ai_photo_edit", label: "AI Photo Editing / Inpainting / Outpainting" },
  { value: "ai_graphics", label: "AI Graphics / Illustration" },
  { value: "ai_layout", label: "AI Layout / Poster / Collage" },
  { value: "ai_style_transfer", label: "AI Style Transfer" },
  { value: "ai_bg_removal", label: "AI Background Removal / Relight" },
  { value: "ai_typographylogo", label: "AI Typography / Logo Design" },
];
const TEXT_OUTPUT_TYPES = [
  { value: "ai_titles", label: "AI Titles and Taglines" },
  { value: "ai_paragraphs", label: "AI Paragraphs and Narrative Content" },
  { value: "ai_script", label: "AI Dialogue and Scripts" },
  { value: "ai_captions", label: "AI Captions and Descriptions" },
  { value: "ai_summary", label: "AI Research Summaries and Synthesized Analysis" },
];
const DATA_OUTPUT_TYPES = [
  { value: "ai_visual_data", label: "AI Visual Data Outputs" },
  { value: "ai_scenario", label: "AI Simulated Scenarios and Forecasts" },
  { value: "ai_synth_data", label: "AI Synthetic Data Sets" },
];

// Table schemas
const TABLE_VIDEO = [
  { id: "output_type_text", label: "AI Output", type: "select", options: VIDEO_OUTPUT_TYPES, required: true },
  { id: "duration", label: "Duration", type: "duration", required: true },
  { id: "creative_centrality", label: "Creative Centrality", type: "select", options: CREATIVE_CENTRALITY, required: true },
];
const TABLE_AUDIO = [
  { id: "output_type_text", label: "AI Output", type: "select", options: AUDIO_OUTPUT_TYPES, required: true },
  { id: "duration", label: "Duration", type: "duration", required: true },
  { id: "creative_centrality", label: "Creative Centrality", type: "select", options: CREATIVE_CENTRALITY, required: true },
];
const TABLE_VISUAL = [
  { id: "output_type", label: "AI Output", type: "select", options: VISUAL_OUTPUT_TYPES, required: true },
  { id: "creative_centrality", label: "Creative Centrality", type: "select", options: CREATIVE_CENTRALITY, required: true },
];
const TABLE_TEXT = [
  { id: "output_type_text", label: "AI Output", type: "select", options: TEXT_OUTPUT_TYPES, required: true },
  { id: "creative_centrality", label: "Creative Centrality", type: "select", options: CREATIVE_CENTRALITY, required: true },
];
const TABLE_DATA = [
  { id: "output_type_text", label: "AI Output", type: "select", options: DATA_OUTPUT_TYPES, required: true },
  { id: "creative_centrality", label: "Creative Centrality", type: "select", options: CREATIVE_CENTRALITY, required: true },
];

// ---------------- Questions ----------------
const QUESTIONS = [
  // Basics
  { id: "respondent_name", label: "Your Name", type: "text", required: true, section: "Basics", placeholder: "e.g., Jane Doe" },
  { id: "creator_org", label: "Organization (optional)", type: "text", section: "Basics", placeholder: "e.g., Useful Arts" },
  { id: "proj_title", label: "Project Title", type: "text", required: true, section: "Basics", placeholder: "e.g., Spring Campaign 2025" },
  {
    id: "final_product",
    label: "What best describes the final product?",
    type: "single",
    required: true,
    section: "Basics",
    options: [
      { value: "video", label: "Video / Film / Animation" },
      { value: "audio", label: "Audio / Music / Podcast" },
      { value: "visual", label: "Visual / Graphic Design / Image" },
      { value: "text", label: "Written / Script / Publication" },
      { value: "data", label: "Data Visualization / Simulation" },
      { value: "mixed", label: "Multimedia or Mixed Media" },
    ],
  },
  { id: "date_completed", label: "Completion Date", type: "date", required: true, section: "Basics" },

  // AI Use
  {
    id: "Q4",
    label: "Did you use AI in this project?",
    type: "single",
    required: true,
    section: "AI Use",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },

  // Purpose (if Yes)
  {
    id: "Q5",
    label: "What best describes the purpose of AI use? (Select up to 2)",
    type: "multi",
    maxSelect: 2,
    required: true,
    section: "Purpose",
    showIf: { equals: { Q4: "yes" } },
    options: [
      { value: "ideation", label: "Ideation / brainstorming" },
      { value: "drafting", label: "Drafting / first-pass content" },
      { value: "editing", label: "Editing / refinement" },
      { value: "translation", label: "Translation / localization" },
      { value: "assistive", label: "Assistive access / accessibility" },
      { value: "generation", label: "Direct content generation" },
      { value: "datawork", label: "Data processing / analysis" },
      { value: "other", label: "Other" },
    ],
  },

  // Media (if Yes)
  {
    id: "Q6",
    label: "Which media are present in your final work?",
    type: "multi",
    required: true,
    section: "Media",
    showIf: { equals: { Q4: "yes" } },
    options: [
      { value: "a", label: "Video / Film / Animation" },
      { value: "b", label: "Audio / Music / Voice" },
      { value: "c", label: "Visual / Images / Graphics" },
      { value: "d", label: "Text / Writing" },
      { value: "e", label: "Data" },
    ],
  },

  // Video
  { id: "V1", label: "Video length of final product (HH:MM)", type: "duration", required: true, section: "Video", showIf: { includes: { Q6: "a" } }, placeholder: "e.g., 01:30" },
  { id: "V2", label: "List AI-generated video outputs used in the final product (max 10).", type: "table", tableSchema: TABLE_VIDEO, required: true, section: "Video", showIf: { includes: { Q6: "a" } } },
  { id: "V3", label: "Primary tools used for video (select up to 2)", type: "multitools", maxSelect: 2, required: true, section: "Video", options: VIDEO_TOOLS, showIf: { includes: { Q6: "a" } } },

  // Audio
  { id: "A1", label: "Audio length of final product (HH:MM)", type: "duration", required: true, section: "Audio", showIf: { includes: { Q6: "b" } }, placeholder: "e.g., 01:30" },
  { id: "A2", label: "List AI-generated audio outputs used in the final product (max 10).", type: "table", tableSchema: TABLE_AUDIO, required: true, section: "Audio", showIf: { includes: { Q6: "b" } } },
  { id: "A3", label: "Primary tools used for audio (select up to 2)", type: "multitools", maxSelect: 2, required: true, section: "Audio", options: AUDIO_TOOLS, showIf: { includes: { Q6: "b" } } },

  // Visual
  { id: "I1", label: "List AI-generated visual / graphics outputs used in the final product (max 10).", type: "table", tableSchema: TABLE_VISUAL, required: true, section: "Visual", showIf: { includes: { Q6: "c" } } },
  { id: "I2", label: "Primary tools used for visual work (up to 2)", type: "multitools", maxSelect: 2, required: true, section: "Visual", options: VISUAL_TOOLS, showIf: { includes: { Q6: "c" } } },

  // Text
  { id: "T1", label: "List AI-generated text outputs used in the final product (max 10).", type: "table", tableSchema: TABLE_TEXT, required: true, section: "Text", showIf: { includes: { Q6: "d" } } },
  { id: "T2", label: "Primary tools used for text (up to 2)", type: "multitools", maxSelect: 2, required: true, section: "Text", options: TEXT_TOOLS, showIf: { includes: { Q6: "d" } } },

  // Data
  { id: "D1", label: "List AI-generated data and data visualization outputs used in the final product (max 10).", type: "table", tableSchema: TABLE_DATA, required: true, section: "Data", showIf: { includes: { Q6: "e" } } },
  { id: "D2", label: "Primary tools used for data (up to 2)", type: "multitools", maxSelect: 2, required: true, section: "Data", options: DATA_TOOLS, showIf: { includes: { Q6: "e" } } },

  // Likeness & Verification
  {
    id: "Q7",
    label: "Does the work use synthetic likeness of known people, characters, logos, or works?",
    type: "single",
    required: true,
    section: "Ethics",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
    showIf: { equals: { Q4: "yes" } },
  },
  {
    id: "Q8",
    label: "To whom is the synthetic likeness? (Name the person, character, logo, or work.)",
    type: "text",
    required: true,
    section: "Ethics",
    showIf: { equals: { Q7: "yes" } },
  },
  {
    id: "Q9",
    label: "If likeness is used: Was consent required and obtained?",
    type: "single",
    required: true,
    section: "Ethics",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
    showIf: { equals: { Q7: "yes" } },
  },
  {
    id: "Q10",
    label: "How are your answers verified?",
    type: "single",
    required: true,
    section: "Verification",
    options: [
      { value: "self", label: "Self-disclosed" },
      { value: "peer", label: "Peer reviewed" },
      { value: "third_party", label: "Audited by 3rd party" },
    ],
  },
  {
    id: "Q11",
    label: "Name of the peer or 3rd party (if applicable)",
    type: "text",
    required: false,
    section: "Verification",
    showIf: {
      or: [
        { equals: { Q10: "peer" } },
        { equals: { Q10: "third_party" } },
      ],
    },
  },

  // Results
  {
    id: "REVIEW",
    label: "Review your AI involvement scores",
    type: "review",
    required: false,
    section: "Results",
  },
];

// Intro overlays
const INTRO_SEQUENCES = new Set(["Video", "Audio", "Visual", "Text", "Data"]);
const INTRO_TITLES: Record<string, string> = {
  Video: "Video",
  Audio: "Audio",
  Visual: "Visual",
  Text: "Text",
  Data: "Data",
};

// ---------------- Helpers ----------------

const inputBase = "caud-input"; // keep using your global .caud-input styles

function formatDuration(v: string) {
  if (!v) return "";
  const m = String(v).match(/^\s*(\d{1,2}):(\d{2})\s*$/);
  if (!m) return v;
  return `${m[1].padStart(2, "0")}:${m[2].padStart(2, "0")}`;
}

// Visible conditions
function isVisible(q: any, answers: any): boolean {
  if (answers?.Q4 === "no" && (q.id === "Q7" || q.id === "Q8" || q.id === "Q9")) {
    return false;
  }
  if (!q.showIf) return true;

  if (q.showIf.equals) {
    const [key, val] = Object.entries(q.showIf.equals)[0] || [];
    if (!key) return true;
    return answers?.[key] === val;
  }

  if (q.showIf.includes) {
    const [key, val] = Object.entries(q.showIf.includes)[0] || [];
    if (!key) return true;
    const arr = answers?.[key];
    return Array.isArray(arr) && arr.includes(val);
  }

  if (Array.isArray(q.showIf.or)) {
    return q.showIf.or.some((cond: any) =>
      isVisible({ ...q, showIf: cond }, answers)
    );
  }

  return true;
}

// ---------------- Field Components ----------------

interface FieldProps {
  q: any;
  value: any;
  onChange: (v: any) => void;
  onEnter?: () => void;
}

function Field({ q, value, onChange, onEnter }: FieldProps) {
  if (!q) return null;

  if (q.type === "text") {
    return (
      <input
        className={inputBase}
        type="text"
        placeholder={q.placeholder}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
      />
    );
  }

  if (q.type === "date") {
    return (
      <input
        className={inputBase}
        type="date"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  if (q.type === "duration") {
    return (
      <input
        className={inputBase}
        placeholder="HH:MM"
        value={value || ""}
        onChange={(e) => onChange(formatDuration(e.target.value))}
      />
    );
  }

     if (q.type === "single") {
    const opts = q.options || [];
    return (
      <div
        style={{
          display: "grid",
          gap: 8,
        }}
      >
        {opts.map((opt: any) => {
          const checked = value === opt.value;
          const id = `${q.id}__${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 16,
                border: checked
                  ? "1px solid #111827"
                  : "1px solid #e5e7eb",
                backgroundColor: checked ? "#111827" : "#ffffff",
                color: checked ? "#ffffff" : "#111827",
                fontSize: 13,
                cursor: "pointer",
                transition: "all 0.18s ease",
              }}
            >
              <input
                id={id}
                type="radio"
                name={q.id}
                value={opt.value}
                checked={checked}
                onChange={() => onChange(opt.value)}
                style={{
                  width: 14,
                  height: 14,
                  accentColor: "#111827",
                  cursor: "pointer",
                }}
              />
              <span>{opt.label}</span>
            </label>
          );
        })}
      </div>
    );
  }



     if (q.type === "multi") {
    const opts = q.options || [];
    const selected: string[] = Array.isArray(value) ? value : [];

    const toggle = (val: string) => {
      const has = selected.includes(val);
      let next = has
        ? selected.filter((v) => v !== val)
        : [...selected, val];
      if (q.maxSelect && next.length > q.maxSelect) return;
      onChange(next);
    };

    return (
      <div
        style={{
          display: "grid",
          gap: 8,
        }}
      >
        {opts.map((opt: any) => {
          const checked = selected.includes(opt.value);
          const id = `${q.id}__${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 16,
                border: checked
                  ? "1px solid #111827"
                  : "1px solid #e5e7eb",
                backgroundColor: checked ? "#111827" : "#ffffff",
                color: checked ? "#ffffff" : "#111827",
                fontSize: 13,
                cursor: "pointer",
                transition: "all 0.18s ease",
              }}
            >
              <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={() => toggle(opt.value)}
                style={{
                  width: 14,
                  height: 14,
                  accentColor: "#111827",
                  cursor: "pointer",
                }}
              />
              <span>{opt.label}</span>
            </label>
          );
        })}
      </div>
    );
  }

   if (q.type === "multitools") {
    const opts = q.options || [];
    const selected: string[] = Array.isArray(value?.selected)
      ? value.selected
      : [];
    const otherText: string = value?.otherText || "";

    const toggle = (val: string) => {
      const has = selected.includes(val);
      let next = has
        ? selected.filter((v) => v !== val)
        : [...selected, val];
      if (q.maxSelect && next.length > q.maxSelect) return;
      onChange({
        selected: next,
        otherText: next.includes("other") ? otherText : "",
      });
    };

    const setOther = (txt: string) => {
      onChange({
        selected,
        otherText: txt,
      });
    };

    return (
      <div
        style={{
          display: "grid",
          gap: 8,
        }}
      >
        <div
          style={{
            display: "grid",
            gap: 8,
          }}
        >
          {opts.map((opt: any) => {
            const checked = selected.includes(opt.value);
            const id = `${q.id}__${opt.value}`;
            return (
              <label
                key={opt.value}
                htmlFor={id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 16,
                  border: checked
                    ? "1px solid #111827"
                    : "1px solid #e5e7eb",
                  backgroundColor: checked
                    ? "#111827"
                    : "#ffffff",
                  color: checked ? "#ffffff" : "#111827",
                  fontSize: 13,
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                }}
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(opt.value)}
                  style={{
                    width: 14,
                    height: 14,
                    accentColor: "#111827",
                    cursor: "pointer",
                  }}
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>

        {selected.includes("other") && (
          <input
            placeholder="Please specify other tool..."
            value={otherText}
            onChange={(e) => setOther(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              fontSize: 12,
              boxSizing: "border-box",
            }}
          />
        )}
      </div>
    );
  }



  if (q.type === "table") {
    return (
      <GenericTable
        value={value}
        onChange={onChange}
        schema={q.tableSchema}
      />
    );
  }

  return null;
}

// Generic table
function GenericTable({
  value,
  onChange,
  schema,
}: {
  value: any;
  onChange: (v: any) => void;
  schema: any[];
}) {
  const rows = Array.isArray(value) ? value : [];

  const add = () => {
    if (rows.length < 10) onChange([...rows, {}]);
  };

  const set = (i: number, key: string, val: any) => {
    onChange(
      rows.map((r: any, idx: number) =>
        idx === i ? { ...r, [key]: val } : r
      )
    );
  };

  const del = (i: number) => {
    onChange(rows.filter((_: any, idx: number) => idx !== i));
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    padding: "6px 8px",
    fontSize: 12,
    color: "#111827",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        display: "grid",
        gap: 8,
        marginTop: 4,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 11,
          color: "#6b7280",
        }}
      >
        <span>Up to 10 items</span>
        <button
          type="button"
          onClick={add}
          style={{
            padding: "4px 10px",
            fontSize: 11,
            borderRadius: 999,
            border: "1px solid #d1d5db",
            background: "#ffffff",
            cursor: rows.length >= 10 ? "not-allowed" : "pointer",
            opacity: rows.length >= 10 ? 0.5 : 1,
          }}
        >
          + Add Row
        </button>
      </div>

      {rows.map((row: any, i: number) => (
        <div
          key={i}
          style={{
            borderRadius: 16,
            border: "1px solid #e5e7eb",
            background: "#f9fafb",
            padding: 10,
            display: "grid",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              color: "#6b7280",
            }}
          >
            <span>Item {i + 1}</span>
            <button
              type="button"
              onClick={() => del(i)}
              style={{
                padding: "2px 8px",
                fontSize: 10,
                borderRadius: 999,
                border: "1px solid #fecaca",
                color: "#b91c1c",
                background: "#ffffff",
                cursor: "pointer",
              }}
            >
              Remove
            </button>
          </div>

          <div
  style={{
    display: "grid",
    gap: 6,
    gridTemplateColumns: `repeat(${schema.length}, minmax(0, 1fr))`,
  }}
>
            {schema.map((col: any) => (
              <div key={col.id}>
                <div
                  style={{
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "#9ca3af",
                    marginBottom: 2,
                  }}
                >
                  {col.label}
                </div>
                {col.type === "select" && (
                  <select
                    value={row[col.id] || ""}
                    onChange={(e) =>
                      set(i, col.id, e.target.value)
                    }
                    style={inputStyle}
                  >
                    <option value="">Select...</option>
                    {(col.options || []).map((o: any) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                )}
                {col.type === "duration" && (
                  <input
                    placeholder="HH:MM"
                    value={row[col.id] || ""}
                    onChange={(e) =>
                      set(i, col.id, formatDuration(e.target.value))
                    }
                    style={inputStyle}
                  />
                )}
                {col.type === "text" && (
                  <input
                    value={row[col.id] || ""}
                    onChange={(e) =>
                      set(i, col.id, e.target.value)
                    }
                    style={inputStyle}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Intro overlay
function IntroOverlay({
  visible,
  title,
  onDismiss,
}: {
  visible: boolean;
  title: string;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") onDismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(17,24,39,0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          textAlign: "center",
          padding: 24,
          borderRadius: 24,
          background: "#111827",
          color: "#f9fafb",
          maxWidth: 360,
        }}
      >
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 13,
            color: "#9ca3af",
          }}
        >
          Briefly describe how AI contributed to this part of the work.
          Press Enter or click OK to continue.
        </div>
        <button
          type="button"
          onClick={onDismiss}
          style={{
            marginTop: 16,
            padding: "8px 20px",
            borderRadius: 999,
            border: "none",
            background: "#ed1cca",
            color: "#111827",
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}

// ---------------- Scoring ----------------

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

function parseHHMM(s: string | null | undefined): number | null {
  if (!s || typeof s !== "string") return null;
  const parts = s.trim().split(":");
  if (parts.length !== 2) return null;
  const hh = Number(parts[0]);
  const mm = Number(parts[1]);
  if (!Number.isInteger(hh) || !Number.isInteger(mm)) return null;
  if (hh < 0 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

const PURPOSE_MOD: Record<string, number> = {
  generation: 1.1,
  drafting: 1.05,
  datawork: 1.05,
  ideation: 0.95,
  editing: 0.9,
  translation: 0.9,
  assistive: 0.9,
  other: 1.0,
};

function purposeFactor(answers: any): number {
  const picks: string[] = Array.isArray(answers?.Q5) ? answers.Q5 : [];
  if (!picks.length) return 1.0;
  let f = 1.0;
  for (const p of picks) {
    f = Math.max(f, PURPOSE_MOD[p] ?? 1.0);
  }
  return f;
}

const CENTRALITY_NUM: Record<string, number> = {
  peripheral: 0.25,
  supportive: 0.5,
  instrumental: 0.75,
  core: 1.0,
};

const VIDEO_TYPE_W: Record<string, number> = {
  ai_scene: 1.0,
  ai_characters: 1.0,
  ai_backgrounds: 0.6,
  ai_vfx: 0.6,
  ai_support_elements: 0.3,
};
function scoreVideo(answers: any) {
  const total = parseHHMM(answers?.V1);
  const rows = Array.isArray(answers?.V2) ? answers.V2 : [];
  if (!rows.length) return { raw: 0, score: 0, band: "Low" };
  const useProxy = !Number.isFinite(total as number) || (total || 0) <= 0;
  let raw = 0;
  for (const r of rows) {
    const typeW = VIDEO_TYPE_W[r?.output_type_text] ?? 0.5;
    const centW = CENTRALITY_NUM[r?.creative_centrality] ?? 0.5;
    let ratio = 0;
    if (useProxy) {
      ratio = 1 / rows.length;
    } else {
      const m = parseHHMM(r?.duration) || 0;
      ratio = clamp01((total || 0) > 0 ? m / (total as number) : 0);
    }
    raw += typeW * centW * ratio;
  }
  raw = clamp01(raw) * purposeFactor(answers);
  raw = clamp01(raw);
  const score = Math.round(raw * 100);
  let band: string = "Low";
  if (score >= 66) band = "Very High";
  else if (score >= 36) band = "High";
  else if (score >= 16) band = "Medium";
  return { raw, score, band };
}

const AUDIO_TYPE_W: Record<string, number> = {
  ai_voiceover: 1.0,
  ai_vocals: 1.0,
  ai_music_composition: 0.9,
  ai_sound_design: 0.6,
  ai_audio_restoration: 0.3,
};
function scoreAudio(answers: any) {
  const total = parseHHMM(answers?.A1);
  const rows = Array.isArray(answers?.A2) ? answers.A2 : [];
  if (!rows.length) return { raw: 0, score: 0, band: "Low" };
  const useProxy = !Number.isFinite(total as number) || (total || 0) <= 0;
  let raw = 0;
  for (const r of rows) {
    const typeW = AUDIO_TYPE_W[r?.output_type_text] ?? 0.5;
    const centW = CENTRALITY_NUM[r?.creative_centrality] ?? 0.5;
    let ratio = 0;
    if (useProxy) ratio = 1 / rows.length;
    else {
      const m = parseHHMM(r?.duration) || 0;
      ratio = clamp01((total || 0) > 0 ? m / (total as number) : 0);
    }
    raw += typeW * centW * ratio;
  }
  raw = clamp01(raw) * purposeFactor(answers);
  raw = clamp01(raw);
  const score = Math.round(raw * 100);
  let band: string = "Low";
  if (score >= 66) band = "Very High";
  else if (score >= 36) band = "High";
  else if (score >= 16) band = "Medium";
  return { raw, score, band };
}

const VISUAL_TYPE_W: Record<string, number> = {
  ai_image_gen: 0.9,
  ai_graphics: 0.85,
  ai_layout: 0.75,
  ai_typographylogo: 0.7,
  ai_style_transfer: 0.6,
  ai_photo_edit: 0.5,
  ai_batch_images: 0.5,
  ai_bg_removal: 0.3,
};
function scoreVisual(answers: any) {
  const rows = Array.isArray(answers?.I1) ? answers.I1 : [];
  if (!rows.length) return { raw: 0, score: 0, band: "Low" };
  const n = rows.length;
  let raw = 0;
  for (const r of rows) {
    const typeW = VISUAL_TYPE_W[r?.output_type] ?? 0.5;
    const centW = CENTRALITY_NUM[r?.creative_centrality] ?? 0.5;
    raw += typeW * centW * (1 / n);
  }
  raw = clamp01(raw) * purposeFactor(answers);
  raw = clamp01(raw);
  const score = Math.round(raw * 100);
  let band: string = "Low";
  if (score >= 66) band = "Very High";
  else if (score >= 36) band = "High";
  else if (score >= 16) band = "Medium";
  return { raw, score, band };
}

const TEXT_TYPE_W: Record<string, number> = {
  ai_script: 1.0,
  ai_paragraphs: 0.8,
  ai_summary: 0.6,
  ai_titles: 0.5,
  ai_captions: 0.4,
};
function scoreText(answers: any) {
  const rows = Array.isArray(answers?.T1) ? answers.T1 : [];
  if (!rows.length) return { raw: 0, score: 0, band: "Low" };
  const n = rows.length;
  let raw = 0;
  for (const r of rows) {
    const typeW = TEXT_TYPE_W[r?.output_type_text] ?? 0.5;
    const centW = CENTRALITY_NUM[r?.creative_centrality] ?? 0.5;
    raw += typeW * centW * (1 / n);
  }
  raw = clamp01(raw) * purposeFactor(answers);
  raw = clamp01(raw);
  const score = Math.round(raw * 100);
  let band: string = "Low";
  if (score >= 66) band = "Very High";
  else if (score >= 36) band = "High";
  else if (score >= 16) band = "Medium";
  return { raw, score, band };
}

const DATA_TYPE_W: Record<string, number> = {
  ai_visual_data: 0.4,
  ai_scenario: 0.7,
  ai_synth_data: 1.0,
};
function scoreData(answers: any) {
  const rows = Array.isArray(answers?.D1) ? answers.D1 : [];
  if (!rows.length) return { raw: 0, score: 0, band: "Low" };
  const n = rows.length;
  let raw = 0;
  for (const r of rows) {
    const typeW = DATA_TYPE_W[r?.output_type_text] ?? 0.5;
    const centW = CENTRALITY_NUM[r?.creative_centrality] ?? 0.5;
    raw += typeW * centW * (1 / n);
  }
  raw = clamp01(raw) * purposeFactor(answers);
  raw = clamp01(raw);
  const score = Math.round(raw * 100);
  let band: string = "Low";
  if (score >= 66) band = "Very High";
  else if (score >= 36) band = "High";
  else if (score >= 16) band = "Medium";
  return { raw, score, band };
}

function scoreOverall(answers: any) {
  const base = {
    video: scoreVideo(answers).raw,
    audio: scoreAudio(answers).raw,
    visual: scoreVisual(answers).raw,
    text: scoreText(answers).raw,
    data: scoreData(answers).raw,
  };
  const primary = answers?.final_product || "mixed";

  const q6 = Array.isArray(answers?.Q6) ? answers.Q6 : [];
  const map: Record<string, MediumKey> = {
    a: "video",
    b: "audio",
    c: "visual",
    d: "text",
    e: "data",
  };
  const active = new Set<MediumKey>();
  q6.forEach((k: string) => {
    if (map[k]) active.add(map[k]);
  });

  if (active.size === 0) {
    (Object.keys(base) as MediumKey[]).forEach((k) => {
      if (base[k] > 0) active.add(k);
    });
  }

  const weights: Record<MediumKey, number> = {
    video: 0,
    audio: 0,
    visual: 0,
    text: 0,
    data: 0,
  };

  if (primary === "mixed") {
    active.forEach((k) => {
      weights[k] = 0.8;
    });
  } else {
    (Object.keys(weights) as MediumKey[]).forEach((k) => {
      if (active.has(k)) {
        weights[k] = k === primary ? 1.0 : 0.6;
      }
    });
    if (!active.has(primary) && base[primary as MediumKey] > 0) {
      weights[primary as MediumKey] = 1.0;
    }
  }

  const sumW = (Object.values(weights) as number[]).reduce(
    (a, b) => a + b,
    0
  );
  const combined =
    sumW > 0
      ? clamp01(
          ((base.video * weights.video +
            base.audio * weights.audio +
            base.visual * weights.visual +
            base.text * weights.text +
            base.data * weights.data) /
            sumW) as number
        )
      : 0;

  const score = Math.round(combined * 100);
  let band: string = "Low";
  if (score >= 66) band = "Very High";
  else if (score >= 36) band = "High";
  else if (score >= 16) band = "Medium";
  return { score, band, raw: base, primary };
}

// Band pill for review
function BandPill({ band }: { band: string }) {
  const bg =
    band === "Very High"
      ? "#ef4444"
      : band === "High"
      ? "#fb923c"
      : band === "Medium"
      ? "#facc15"
      : band === "None"
      ? "#9ca3af"
      : "#22c55e";
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 10,
        fontWeight: 600,
        backgroundColor: bg,
        color: "#111827",
      }}
    >
      {band}
    </span>
  );
}

function ResultsPanel({ answers }: { answers: any }) {
  const noAI = answers?.Q4 === "no";
  const v = noAI ? { score: 0, band: "None" } : scoreVideo(answers);
  const a = noAI ? { score: 0, band: "None" } : scoreAudio(answers);
  const vi = noAI ? { score: 0, band: "None" } : scoreVisual(answers);
  const t = noAI ? { score: 0, band: "None" } : scoreText(answers);
  const d = noAI ? { score: 0, band: "None" } : scoreData(answers);
  const all = noAI
    ? { score: 0, band: "None", primary: answers?.final_product }
    : scoreOverall(answers);

  const Row = ({
    label,
    score,
    band,
  }: {
    label: string;
    score: number;
    band: string;
  }) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "8px 10px",
        borderRadius: 12,
        border: "1px solid #e5e7eb",
        background: "#f9fafb",
        fontSize: 12,
      }}
    >
      <div>{label}</div>
      <div
        style={{
          display: "flex",
          gap: 6,
          alignItems: "center",
        }}
      >
        <BandPill band={band} />
        <span
          style={{
            fontSize: 11,
            color: "#6b7280",
          }}
        >
          {score}
        </span>
      </div>
    </div>
  );

  return (
    <div
      style={{
        display: "grid",
        gap: 8,
        marginTop: 8,
      }}
    >
      <Row label="Video" score={v.score} band={v.band} />
      <Row label="Audio" score={a.score} band={a.band} />
      <Row label="Visual" score={vi.score} band={vi.band} />
      <Row label="Text" score={t.score} band={t.band} />
      <Row label="Data" score={d.score} band={d.band} />
      <div
        style={{
          marginTop: 4,
          padding: 10,
          borderRadius: 14,
          border: "1px solid #e5e7eb",
          background: "#ffffff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 12,
        }}
      >
        <div
          style={{
            fontWeight: 600,
            color: "#111827",
          }}
        >
          Overall CAUD AI Involvement
        </div>
        <div
          style={{
            display: "flex",
            gap: 6,
            alignItems: "center",
          }}
        >
          <BandPill band={all.band} />
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {all.score}
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------------- Mapping to SurveyResult ----------------

function mapFinalProductMedium(answers: any): MediumKey {
  const v = answers?.final_product;
  if (v === "video") return "video";
  if (v === "audio") return "audio";
  if (v === "visual") return "visual";
  if (v === "text") return "text";
  if (v === "data") return "data";
  const overall = scoreOverall(answers);
  const primary = overall.primary as MediumKey | undefined;
  return primary && ["video", "audio", "visual", "text", "data"].includes(primary)
    ? primary
    : "visual";
}

function mapQ5Purposes(answers: any): string[] {
  const def = QUESTIONS.find((q) => q.id === "Q5");
  const selected: string[] = Array.isArray(answers?.Q5) ? answers.Q5 : [];
  const labelMap = new Map(
    (def?.options || []).map((o: any) => [o.value, o.label])
  );
  return selected
    .map((v) => labelMap.get(v) || v)
    .slice(0, 2);
}

function toolsFromMultiTools(
  val: any,
  catalog: { value: string; label: string }[]
): string[] {
  if (!val) return [];
  const selected: string[] = Array.isArray(val.selected)
    ? val.selected
    : [];
  const otherText: string = val.otherText || "";
  const out: string[] = [];
  for (const v of selected) {
    if (v === "other" && otherText.trim()) {
      out.push(otherText.trim());
    } else {
      const found = catalog.find((c) => c.value === v);
      if (found) out.push(found.label);
    }
  }
  return out.slice(0, 2);
}

function buildMediaFromAnswers(answers: any): Record<MediumKey, MediumUsage> {
  const noAI = answers?.Q4 === "no";
  if (noAI) {
    return {
      video: { score: 0, tools: [] },
      audio: { score: 0, tools: [] },
      visual: { score: 0, tools: [] },
      text: { score: 0, tools: [] },
      data: { score: 0, tools: [] },
    };
  }

  const v = scoreVideo(answers);
  const a = scoreAudio(answers);
  const vi = scoreVisual(answers);
  const t = scoreText(answers);
  const d = scoreData(answers);

  return {
    video: {
      score: v.score,
      tools: toolsFromMultiTools(answers?.V3, VIDEO_TOOLS),
    },
    audio: {
      score: a.score,
      tools: toolsFromMultiTools(answers?.A3, AUDIO_TOOLS),
    },
    visual: {
      score: vi.score,
      tools: toolsFromMultiTools(answers?.I2, VISUAL_TOOLS),
    },
    text: {
      score: t.score,
      tools: toolsFromMultiTools(answers?.T2, TEXT_TOOLS),
    },
    data: {
      score: d.score,
      tools: toolsFromMultiTools(answers?.D2, DATA_TOOLS),
    },
  };
}

function buildConsentFlags(answers: any): {
  q7_thirdPartyAsked: boolean;
  q9_consentGiven: boolean | null;
} {
  if (answers?.Q4 === "no") {
    return { q7_thirdPartyAsked: false, q9_consentGiven: null };
  }
  const q7 = answers?.Q7;
  const q9 = answers?.Q9;
  const thirdParty = q7 === "yes";
  let consent: boolean | null = null;
  if (thirdParty) {
    if (q9 === "yes") consent = true;
    else if (q9 === "no") consent = false;
  }
  return { q7_thirdPartyAsked: thirdParty, q9_consentGiven: consent };
}

function mapVerification(answers: any): {
  q10_verificationType: SurveyResult["q10_verificationType"];
  q11_verifierName?: string;
} {
  const v = answers?.Q10;
  let type: SurveyResult["q10_verificationType"] = "none";
  if (v === "self") type = "self-disclosed";
  else if (v === "peer") type = "peer reviewed";
  else if (v === "third_party") type = "audited by 3rd party";

  const name = (answers?.Q11 || "").trim();
  return {
    q10_verificationType: type,
    q11_verifierName: name || undefined,
  };
}

function buildSurveyResultFromAnswers(
  answers: any
): SurveyResult {
  const submissionId = generateSubmissionId();
  const media = buildMediaFromAnswers(answers);

  const overall =
    answers?.Q4 === "no"
      ? { band: "None" as const }
      : scoreOverall(answers);

  const finalProductMedium = mapFinalProductMedium(answers);
  const { q7_thirdPartyAsked, q9_consentGiven } =
    buildConsentFlags(answers);
  const {
    q10_verificationType,
    q11_verifierName,
  } = mapVerification(answers);

  return {
    submissionId,
    projectTitle: (answers?.proj_title || "").trim(),
creatorName:
  (answers?.respondent_name || "").trim() ||
  (answers?.creator_org || "").trim(),
    finalProductMedium,
    overallBand: overall.band as any,
    purposesQ5: mapQ5Purposes(answers),
    media,
    q7_thirdPartyAsked,
    q9_consentGiven,
    q10_verificationType,
    q11_verifierName,
  };
}

// ---------------- Main Component ----------------

interface FullCaudSurveyProps {
  onComplete: (result: SurveyResult) => void;
}

export function FullCaudSurvey({ onComplete }: FullCaudSurveyProps) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<any>({});
  const [intro, setIntro] = useState({ visible: false, title: "" });
  const [introShown, setIntroShown] = useState<Record<string, boolean>>(
    {}
  );

  const visibleQuestions = useMemo(
    () => QUESTIONS.filter((q) => isVisible(q, answers)),
    [answers]
  );

  useEffect(() => {
    if (idx > visibleQuestions.length - 1) {
      setIdx(Math.max(0, visibleQuestions.length - 1));
    }
  }, [visibleQuestions.length, idx]);

  const q = visibleQuestions[idx];

  if (!q) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#f5f5f7",
          color: "#111827",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 14,
        }}
      >
        Preparing questions…
      </div>
    );
  }

  const isFirstOfSection = (section: string, atIndex: number) => {
    if (!section) return false;
    for (let i = 0; i < atIndex; i++) {
      if (visibleQuestions[i]?.section === section) return false;
    }
    return true;
  };

  const canNext = useMemo(() => {
    if (!q?.required || q.type === "review") return true;
    const v = answers[q.id];

    if (q.type === "multi") {
      return Array.isArray(v) && v.length > 0;
    }

    if (q.type === "multitools") {
      const selected = Array.isArray(v?.selected) ? v.selected : [];
      const otherOk =
        !selected.includes("other") ||
        (v.otherText && v.otherText.trim().length > 0);
      return selected.length > 0 && otherOk;
    }

    if (q.type === "table") {
      const rows = Array.isArray(v) ? v : [];
      if (!rows.length) return false;
      return rows.every((row: any) =>
        (q.tableSchema || []).every(
          (col: any) => !col.required || row[col.id]
        )
      );
    }

    return v !== undefined && v !== "";
  }, [q, answers]);

  const onChange = (id: string, val: any) =>
    setAnswers((prev: any) => ({ ...prev, [id]: val }));

  const maybeShowIntroForIndex = (nextIndex: number) => {
    const nextQ = visibleQuestions[nextIndex];
    if (!nextQ) return;
    const section = nextQ.section;
    if (!INTRO_SEQUENCES.has(section)) return;
    if (!isFirstOfSection(section, nextIndex)) return;
    if (introShown[section]) return;
    setIntro({
      visible: true,
      title: INTRO_TITLES[section] || section,
    });
    setIntroShown((s) => ({ ...s, [section]: true }));
  };

  const goNext = () => {
    if (idx >= visibleQuestions.length - 1) return;
    const nextIndex = idx + 1;
    setIdx(nextIndex);
    maybeShowIntroForIndex(nextIndex);
  };

  const goBack = () => {
    const prev = Math.max(0, idx - 1);
    setIdx(prev);
  };

  const handleGenerateLabel = () => {
    const result = buildSurveyResultFromAnswers(answers);
    onComplete(result);
  };

return (
  <div
    style={{
      minHeight: "100vh",
      minWidth: 760,
      background: "#f5f5f7",
      color: "#111827",
      display: "flex",
      justifyContent: "center",
    }}
  >
    <div
      style={{
        width: "100%",
        maxWidth: 960, // overall app width
      }}
    >
      <header
        style={{
          padding: "32px 16px 8px",
        }}
      >
        <h1
          style={{
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          Creative AI Usage Disclosure (CAUD)
        </h1>
        <p
          style={{
            marginTop: 4,
            fontSize: 13,
            color: "#4b5563",
          }}
        >
          Complete this guided survey to generate an official CAUD label for your project.
        </p>
      </header>

      <main
        style={{
          padding: "0 16px 40px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: 720,              // 👈 lock survey card width
            margin: "16px auto 0",      // 👈 center it inside the app
          }}
        >
          <div
            style={{
              borderRadius: 24,
              border: "1px solid #e5e7eb",
              background: "#ffffff",
              padding: 24,
              boxShadow: "0 14px 40px rgba(15,23,42,0.08)",
              position: "relative",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {/* ↓ everything inside here stays exactly as you had it ↓ */}

            {/* section label (you can hide this line if you want no section names) */}
            {/* <div className="mb-3 text-xs uppercase tracking-wide text-slate-400">
              {q.section}
            </div> */}

            <div
              style={{
                marginBottom: 8,
                fontSize: 16,
                fontWeight: 500,
                color: "#111827",
              }}
            >
              {q.label}
            </div>

            {q.type === "review" ? (
              <>
                <ResultsPanel answers={answers} />
                <div
                  style={{
                    marginTop: 24,
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleGenerateLabel}
                    style={{
                      padding: "8px 20px",
                      borderRadius: 999,
                      border: "none",
                      backgroundColor: "#111827",
                      color: "#ffffff",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Generate CAUD Label
                  </button>
                </div>
              </>
            ) : (
              <Field
                q={q}
                value={answers[q.id]}
                onChange={(v: any) => onChange(q.id, v)}
              />
            )}

            <div
              style={{
                marginTop: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              {/* Back button */}
              <button
                onClick={goBack}
                type="button"
                disabled={idx === 0}
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  border: "1px solid #d1d5db",
                  backgroundColor: "#ffffff",
                  color: idx === 0 ? "#9ca3af" : "#111827",
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: idx === 0 ? "default" : "pointer",
                  transition: "all 0.18s ease",
                }}
                onMouseEnter={(e) => {
                  if (idx === 0) return;
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#f3f4f6";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#ffffff";
                }}
              >
                ← Back
              </button>

              {/* Next button */}
              {q.type !== "review" && (
                <button
                  onClick={goNext}
                  type="button"
                  disabled={!canNext}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    border: "none",
                    backgroundColor: canNext ? "#111827" : "#9ca3af",
                    color: "#ffffff",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: canNext ? "pointer" : "default",
                    transition: "background-color 0.18s ease, transform 0.12s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!canNext) return;
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#ed1cca";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#111827";
                  }}
                >
                  Next →
                </button>
              )}
            </div>

            <IntroOverlay
              visible={intro.visible}
              title={intro.title}
              onDismiss={() => setIntro({ visible: false, title: "" })}
            />
          </div>
        </div>
      </main>
    </div>
  </div>
);
}