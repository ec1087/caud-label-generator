import { createClient } from "@supabase/supabase-js";
import type { SurveyResult } from "./labelMapping";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// If env vars missing, keep client undefined so build doesn't break.
export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

/**
 * Save a CAUD submission + label PNG to Supabase.
 * Non-throwing: logs errors, returns { success: boolean }.
 */
export async function saveSubmissionToSupabase(
  result: SurveyResult,
  pngDataUrl: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    console.warn("[CAUD] Supabase client not configured, skipping save.");
    return { success: false, error: "Supabase not configured" };
  }

  try {
    const { error } = await supabase
      .from("caud_submissions")
      .insert([
        {
          submission_id: result.submissionId,
          project_title: result.projectTitle,
          creator_name: result.creatorName,
          overall_band: result.overallBand,
          payload: result, // full JSON payload for future lookup
          label_png: pngDataUrl,
        },
      ]);

    if (error) {
      console.error("[CAUD] Supabase insert error", error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    console.error("[CAUD] Supabase insert exception", err);
    return { success: false, error: err?.message || "Unknown error" };
  }
}
