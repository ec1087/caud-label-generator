// src/scoringLogic.ts
import type { Band, MediumKey, MediumUsage } from './labelMapping';

export function computeOverallBand(
  media: Record<MediumKey, MediumUsage>
): Band {
  const scores = (Object.values(media) as MediumUsage[])
    .map((m) => m?.score ?? 0);

  const max = scores.length ? Math.max(...scores) : 0;

  if (max >= 9) return 'Very High';
  if (max >= 6) return 'High';
  if (max >= 3) return 'Medium';
  if (max > 0)  return 'Low';
  return 'None';
}
