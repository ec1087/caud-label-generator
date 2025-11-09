// src/components/CaudSurvey.tsx
import { useState } from 'react';
import {
  PURPOSE_OPTIONS,
  FINAL_PRODUCT_OPTIONS,
  VERIFICATION_OPTIONS,
} from '../caudSurveyConfig';
import type {
  SurveyResult,
  MediumKey,
  MediumUsage,
} from '../labelMapping';
import { generateSubmissionId } from '../id';
import { computeOverallBand } from '../scoringLogic';

interface Props {
  onComplete: (result: SurveyResult) => void;
}

const MEDIUM_KEYS: MediumKey[] = ['video', 'audio', 'visual', 'text', 'data'];

export function CaudSurvey({ onComplete }: Props) {
  const [step, setStep] = useState(1);

  const [projectTitle, setProjectTitle] = useState('');
  const [creatorName, setCreatorName] = useState('');
  const [finalProductMedium, setFinalProductMedium] =
    useState<MediumKey>('visual');

  const [purposes, setPurposes] = useState<string[]>([]);

  const [media, setMedia] = useState<Record<MediumKey, MediumUsage>>({
    video:  { score: 0, tools: [] },
    audio:  { score: 0, tools: [] },
    visual: { score: 0, tools: [] },
    text:   { score: 0, tools: [] },
    data:   { score: 0, tools: [] },
  });

  const [q7_thirdPartyAsked, setQ7] = useState(false);
  const [q9_consentGiven, setQ9] = useState<boolean | null>(null);

  const [verificationType, setVerificationType] =
    useState<'self-disclosed' | 'peer reviewed' | 'audited by 3rd party' | 'none'>('self-disclosed');
  const [verifierName, setVerifierName] = useState('');

  const [error, setError] = useState<string | null>(null);

  function togglePurpose(p: string) {
    setPurposes((prev) => {
      if (prev.includes(p)) return prev.filter((x) => x !== p);
      if (prev.length >= 2) return prev; // max 2
      return [...prev, p];
    });
  }

  function updateMediaTools(m: MediumKey, toolsStr: string) {
    const tools = toolsStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    setMedia((prev) => ({
      ...prev,
      [m]: { ...prev[m], tools },
    }));
  }

  function updateMediaScore(m: MediumKey, scoreStr: string) {
    const num = Number(scoreStr);
    const score = isNaN(num) ? 0 : Math.max(0, Math.min(10, num));
    setMedia((prev) => ({
      ...prev,
      [m]: { ...prev[m], score },
    }));
  }

  function validateStep(current: number): boolean {
    if (current === 1) {
      if (!projectTitle.trim() || !creatorName.trim()) {
        setError('Please enter both project title and creator.');
        return false;
      }
    }
    if (current === 2) {
      if (purposes.length === 0) {
        setError('Please select at least one purpose (max two).');
        return false;
      }
    }
    if (current === 4) {
      if (q7_thirdPartyAsked && q9_consentGiven === null) {
        setError('Please answer whether you have consent or license.');
        return false;
      }
      if (
        (verificationType === 'peer reviewed' ||
          verificationType === 'audited by 3rd party') &&
        !verifierName.trim()
      ) {
        setError('Please provide the reviewer / auditor name.');
        return false;
      }
    }
    setError(null);
    return true;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep((s) => s + 1);
  }

  function prevStep() {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  }

  function handleSubmit() {
    if (!validateStep(4)) return;

    const submissionId = generateSubmissionId();
    const overallBand = computeOverallBand(media);

    const result: SurveyResult = {
      submissionId,
      projectTitle: projectTitle.trim(),
      creatorName: creatorName.trim(),
      finalProductMedium,
      overallBand,
      purposesQ5: purposes,
      media,
      q7_thirdPartyAsked,
      q9_consentGiven,
      q10_verificationType: verificationType,
      q11_verifierName: verifierName.trim() || undefined,
    };

    onComplete(result);
  }

  return (
    <div style={{ maxWidth: 720, margin: '24px auto 0' }}>
      <Progress step={step} />

      {step === 1 && (
        <Section
          title="1. Project details"
          description="Tell us what this work is and who is responsible for it."
        >
          <Label>
            Project title
            <input
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
            />
          </Label>
          <Label>
            Creator / organization
            <input
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
            />
          </Label>
          <Label>
            Final published format
            <select
              value={finalProductMedium}
              onChange={(e) =>
                setFinalProductMedium(e.target.value as MediumKey)
              }
            >
              {FINAL_PRODUCT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Label>
          <NavButtons onNext={nextStep} />
        </Section>
      )}

      {step === 2 && (
        <Section
          title="2. Purpose of AI use"
          description="Select up to two that best describe how AI was used."
        >
          <div style={{ display: 'grid', gap: 6 }}>
            {PURPOSE_OPTIONS.map((p) => (
              <label key={p} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={purposes.includes(p)}
                  onChange={() => togglePurpose(p)}
                />
                <span>{p}</span>
              </label>
            ))}
          </div>
          <NavButtons onBack={prevStep} onNext={nextStep} />
        </Section>
      )}

      {step === 3 && (
        <Section
          title="3. Media & tools"
          description="For each medium where AI meaningfully contributed, list tools and estimate contribution (0–10)."
        >
          {MEDIUM_KEYS.map((m) => (
            <div
              key={m}
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid #eee',
                marginBottom: 8,
              }}
            >
              <strong style={{ textTransform: 'uppercase', fontSize: 12 }}>
                {m}
              </strong>
              <Label small>
                AI tools (comma separated)
                <input
                  value={media[m].tools.join(', ')}
                  onChange={(e) => updateMediaTools(m, e.target.value)}
                  placeholder="e.g. Midjourney, ChatGPT, Runway"
                />
              </Label>
              <Label small>
                AI contribution level (0–10)
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={media[m].score}
                  onChange={(e) => updateMediaScore(m, e.target.value)}
                />
              </Label>
            </div>
          ))}
          <NavButtons onBack={prevStep} onNext={nextStep} />
        </Section>
      )}

      {step === 4 && (
        <Section
          title="4. Consent & verification"
          description="How were inputs handled, and who verified this disclosure?"
        >
          <Label>
            Did this project use third-party or licensed materials?
            <select
              value={q7_thirdPartyAsked ? 'yes' : 'no'}
              onChange={(e) => setQ7(e.target.value === 'yes')}
            >
              <option value="no">No / Not applicable</option>
              <option value="yes">Yes</option>
            </select>
          </Label>

          {q7_thirdPartyAsked && (
            <Label>
              Do you have consent / license for that use?
              <select
                value={
                  q9_consentGiven === null
                    ? ''
                    : q9_consentGiven
                    ? 'yes'
                    : 'no'
                }
                onChange={(e) => {
                  const v = e.target.value;
                  setQ9(v === 'yes' ? true : v === 'no' ? false : null);
                }}
              >
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </Label>
          )}

          <Label>
            Verification type
            <select
              value={verificationType}
              onChange={(e) =>
                setVerificationType(e.target.value as any)
              }
            >
              {VERIFICATION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Label>

          {(verificationType === 'peer reviewed' ||
            verificationType === 'audited by 3rd party') && (
            <Label>
              Name of reviewer / auditor
              <input
                value={verifierName}
                onChange={(e) => setVerifierName(e.target.value)}
              />
            </Label>
          )}

          <NavButtons onBack={prevStep} onSubmit={handleSubmit} submitLabel="Generate label" />
        </Section>
      )}

      {error && (
        <div style={{ marginTop: 12, color: 'red' }}>
          {error}
        </div>
      )}
    </div>
  );
}

// Reusable UI bits

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        marginTop: 12,
        padding: 16,
        borderRadius: 12,
        border: '1px solid #e3e3e3',
        background: '#fafafa',
      }}
    >
      <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{title}</h2>
      {description && (
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#666' }}>
          {description}
        </p>
      )}
      {children}
    </section>
  );
}

function Label({
  children,
  small,
}: {
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <label
      style={{
        display: 'block',
        marginBottom: 8,
        fontSize: small ? 11 : 13,
      }}
    >
      <div style={{ marginBottom: 4 }}>{children instanceof Array ? children[0] : null}</div>
      {children instanceof Array ? children[1] : null}
    </label>
  );
}

function Progress({ step }: { step: number }) {
  const labels = ['Project', 'Purpose', 'Media', 'Consent'];
  return (
    <div
      style={{
        display: 'flex',
        gap: 8,
        marginBottom: 8,
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: 1,
      }}
    >
      {labels.map((label, idx) => {
        const s = idx + 1;
        const active = s === step;
        const done = s < step;
        return (
          <div
            key={label}
            style={{
              padding: '4px 8px',
              borderRadius: 999,
              border: '1px solid #ccc',
              background: active ? '#111' : done ? '#444' : '#fff',
              color: active || done ? '#fff' : '#555',
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
}

function NavButtons({
  onBack,
  onNext,
  onSubmit,
  submitLabel,
}: {
  onBack?: () => void;
  onNext?: () => void;
  onSubmit?: () => void;
  submitLabel?: string;
}) {
  return (
    <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
      {onBack && (
        <button onClick={onBack} type="button">
          Back
        </button>
      )}
      {onNext && (
        <button onClick={onNext} type="button">
          Next
        </button>
      )}
      {onSubmit && (
        <button onClick={onSubmit} type="button">
          {submitLabel || 'Submit'}
        </button>
      )}
    </div>
  );
}
