/**
 * Design Health Score Algorithm
 * Computes weighted score (0-100) with transparent breakdown
 */

import type { BrandRules } from './rules';
import type { Violation } from './violations';

export interface DesignHealthScore {
  total: number;              // 0-100
  breakdown: {
    brandCompliance: number;  // 0-40
    accessibility: number;    // 0-25
    layout: number;           // 0-15
    copyTone: number;         // 0-10
    assetIntegrity: number;   // 0-10
  };
}

/**
 * Calculates Design Health Score based on violations
 */
export function calculateDesignHealthScore(
  violations: Violation[],
  brandRules: BrandRules
): DesignHealthScore {
  // Count violations by type
  const colorViolations = violations.filter(v => v.type === 'OFF_BRAND_COLOR').length;
  const fontViolations = violations.filter(v => v.type === 'UNAUTHORIZED_FONT').length;
  const contrastViolations = violations.filter(v => v.type === 'LOW_CONTRAST').length;
  const bannedWordViolations = violations.filter(v => v.type === 'BANNED_WORD').length;

  // Calculate category scores
  const brandCompliance = computeBrandComplianceScore(colorViolations, fontViolations);
  const accessibility = computeAccessibilityScore(contrastViolations);
  const layout = 15; // Always full score (stubbed OK for MVP)
  const copyTone = computeCopyToneScore(bannedWordViolations);
  const assetIntegrity = 10; // Always full score (stubbed OK for MVP)

  const total = Math.round(brandCompliance + accessibility + layout + copyTone + assetIntegrity);

  return {
    total: Math.max(0, Math.min(100, total)), // Clamp to 0-100
    breakdown: {
      brandCompliance,
      accessibility,
      layout,
      copyTone,
      assetIntegrity
    }
  };
}

/**
 * Computes Brand Compliance score (max 40 points)
 * -10 points per color violation (max -40)
 * -5 points per font violation (max -40)
 */
function computeBrandComplianceScore(
  colorViolations: number,
  fontViolations: number
): number {
  const maxScore = 40;
  const colorPenalty = Math.min(colorViolations * 10, maxScore);
  const fontPenalty = Math.min(fontViolations * 5, maxScore);
  const totalPenalty = Math.min(colorPenalty + fontPenalty, maxScore);
  return Math.max(0, maxScore - totalPenalty);
}

/**
 * Computes Accessibility score (max 25 points)
 * -15 points per contrast violation (max -25)
 */
function computeAccessibilityScore(contrastViolations: number): number {
  const maxScore = 25;
  const penalty = Math.min(contrastViolations * 15, maxScore);
  return Math.max(0, maxScore - penalty);
}

/**
 * Computes Copy/Tone score (max 10 points)
 * -5 points per banned word violation (max -10)
 */
function computeCopyToneScore(bannedWordViolations: number): number {
  const maxScore = 10;
  const penalty = Math.min(bannedWordViolations * 5, maxScore);
  return Math.max(0, maxScore - penalty);
}
