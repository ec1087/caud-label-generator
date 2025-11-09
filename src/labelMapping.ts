// src/labelMapping.ts

export type Band = 'None' | 'Low' | 'Medium' | 'High' | 'Very High';
export type MediumKey = 'video' | 'audio' | 'visual' | 'text' | 'data';

export interface MediumUsage {
  score: number;
  tools: string[];
}

export interface SurveyResult {
  submissionId: string;
  projectTitle: string;
  creatorName: string;
  finalProductMedium: MediumKey;
  overallBand: Band;
  purposesQ5: string[];
  media: Record<MediumKey, MediumUsage>;
  q7_thirdPartyAsked: boolean;
  q9_consentGiven: boolean | null;
  q10_verificationType:
    | 'self-disclosed'
    | 'peer reviewed'
    | 'audited by 3rd party'
    | 'none';
  q11_verifierName?: string;
}

export interface LabelFields {
  overall_band: string;
  title: string;
  purpose1: string;
  purpose2: string;
  tools1: string;
  tools2: string;
  consent: string;
  verification: string;
  ID: string;
}

export function buildLabelFields(data: SurveyResult): LabelFields {
  return {
    overall_band: data.overallBand,
    title: buildTitle(data),
    purpose1: (data.purposesQ5[0] || '').trim(),
    purpose2: (data.purposesQ5[1] || '').trim(),
    ...buildTools(data),
    consent: buildConsent(data),
    verification: buildVerification(data),
    ID: data.submissionId || '',
  };
}

function buildTitle(data: SurveyResult): string {
  const t = (data.projectTitle || '').trim();
  const c = (data.creatorName || '').trim();
  if (t && c) return `${t} by ${c}`;
  if (t) return t;
  if (c) return c;
  return '';
}

function buildTools(data: SurveyResult): { tools1: string; tools2: string } {
  const media = data.media || {};
  const mediums: MediumKey[] = ['video', 'audio', 'visual', 'text', 'data'];

  let best: MediumKey | null = null;
  let bestScore = -Infinity;

  for (const m of mediums) {
    const s = media[m]?.score ?? -Infinity;
    if (s > bestScore) {
      bestScore = s;
      best = m;
    }
  }

  if (!best || !Number.isFinite(bestScore) || bestScore < 0) {
    return { tools1: '', tools2: '' };
  }

  const tools = (media[best]?.tools || []).filter(Boolean);
  return {
    tools1: tools[0] || '',
    tools2: tools[1] || '',
  };
}

function buildConsent(data: SurveyResult): string {
  if (!data.q7_thirdPartyAsked) return 'Not applicable';
  if (data.q9_consentGiven === true) return 'Consented Use';
  if (data.q9_consentGiven === false) return 'Un-Consented Use';
  return '';
}

function buildVerification(data: SurveyResult): string {
  const type = data.q10_verificationType;

  if (type === 'self-disclosed') {
    return 'Self-Disclosed';
  }

  if (type === 'peer reviewed' || type === 'audited by 3rd party') {
    const who = (data.q11_verifierName || '').trim();
    if (!who) return '';
    const label =
      type === 'peer reviewed'
        ? 'Peer Reviewed'
        : 'Audited by 3rd Party';
    return `${label} by ${who}`;
  }

  return '';
}
