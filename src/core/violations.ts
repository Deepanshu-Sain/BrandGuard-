/**
 * Violation Detection Engine
 * Detects brand compliance, accessibility, and content violations at layer level
 */

import type { BrandRules } from './rules';
import type { LayerData } from '../adobe/documentApi';

export type ViolationType =
  | 'OFF_BRAND_COLOR'
  | 'UNAUTHORIZED_FONT'
  | 'LOW_CONTRAST'
  | 'BANNED_WORD';

export type ViolationSeverity = 'critical' | 'warning' | 'info';

export interface Violation {
  type: ViolationType;
  severity: ViolationSeverity;
  layerId: string;
  layerName: string;
  message: string;
  fixable: boolean;
  metadata?: Record<string, unknown>;
}

/**
 * Detects violations across all layers
 */
export function detectViolations(
  layers: LayerData[],
  brandRules: BrandRules
): Violation[] {
  const violations: Violation[] = [];

  for (const layer of layers) {
    // Check color violations
    if (layer.fillColor) {
      const colorViolation = checkColorViolation(layer, brandRules);
      if (colorViolation) {
        violations.push(colorViolation);
      }
    }

    // Check font violations
    if (layer.fontFamily) {
      const fontViolation = checkFontViolation(layer, brandRules);
      if (fontViolation) {
        violations.push(fontViolation);
      }
    }

    // Check contrast violations (for text layers)
    if (layer.type === 'text' && layer.fillColor && layer.backgroundColor) {
      const contrastViolation = checkContrastViolation(layer, brandRules);
      if (contrastViolation) {
        violations.push(contrastViolation);
      }
    }

    // Check banned words (for text layers)
    if (layer.type === 'text' && layer.textContent) {
      const bannedWordViolations = checkBannedWords(layer, brandRules);
      violations.push(...bannedWordViolations);
    }
  }

  return sortViolationsBySeverity(violations);
}

/**
 * Checks if a color violates brand rules
 */
function checkColorViolation(
  layer: LayerData,
  brandRules: BrandRules
): Violation | null {
  const color = normalizeColor(layer.fillColor || '');
  
  // Check if color is forbidden
  const isForbidden = brandRules.colors.forbidden.some(
    forbidden => normalizeColor(forbidden) === color
  );

  if (isForbidden) {
    return {
      type: 'OFF_BRAND_COLOR',
      severity: 'critical',
      layerId: layer.id,
      layerName: layer.name,
      message: `Color ${color} is forbidden by brand guidelines`,
      fixable: true,
      metadata: { color }
    };
  }

  // Check if color is not in allowed list (with tolerance)
  const isAllowed = brandRules.colors.allowed.some(
    allowed => colorsMatch(allowed, color)
  );

  if (!isAllowed && color) {
    return {
      type: 'OFF_BRAND_COLOR',
      severity: 'warning',
      layerId: layer.id,
      layerName: layer.name,
      message: `Color ${color} is not in approved brand palette`,
      fixable: true,
      metadata: { color }
    };
  }

  return null;
}

/**
 * Checks if a font violates brand rules
 */
function checkFontViolation(
  layer: LayerData,
  brandRules: BrandRules
): Violation | null {
  const font = layer.fontFamily || '';

  // Check if font is forbidden
  const isForbidden = brandRules.fonts.forbidden.some(
    forbidden => font.toLowerCase().includes(forbidden.toLowerCase())
  );

  if (isForbidden) {
    return {
      type: 'UNAUTHORIZED_FONT',
      severity: 'critical',
      layerId: layer.id,
      layerName: layer.name,
      message: `Font "${font}" is forbidden by brand guidelines`,
      fixable: true,
      metadata: { font }
    };
  }

  // Check if font is not in allowed list
  const isAllowed = brandRules.fonts.allowed.some(
    allowed => font.toLowerCase().includes(allowed.toLowerCase())
  );

  if (!isAllowed && font) {
    return {
      type: 'UNAUTHORIZED_FONT',
      severity: 'warning',
      layerId: layer.id,
      layerName: layer.name,
      message: `Font "${font}" is not in approved brand font stack`,
      fixable: true,
      metadata: { font }
    };
  }

  return null;
}

/**
 * Checks if text contrast meets WCAG AA standards
 */
function checkContrastViolation(
  layer: LayerData,
  brandRules: BrandRules
): Violation | null {
  if (!layer.fillColor || !layer.backgroundColor) {
    return null;
  }

  const contrastRatio = calculateContrastRatio(
    layer.fillColor,
    layer.backgroundColor
  );

  // Determine if it's large text (assume >18pt or >14pt bold)
  const isLargeText = (layer.fontSize && layer.fontSize >= 18) || 
                      (layer.fontWeight && layer.fontWeight >= 700);

  const requiredRatio = isLargeText 
    ? brandRules.contrast.largeText 
    : brandRules.contrast.text;

  if (contrastRatio < requiredRatio) {
    return {
      type: 'LOW_CONTRAST',
      severity: 'critical',
      layerId: layer.id,
      layerName: layer.name,
      message: `Text contrast ratio ${contrastRatio.toFixed(2)}:1 is below WCAG AA standard (${requiredRatio}:1)`,
      fixable: true,
      metadata: { contrastRatio, requiredRatio, isLargeText }
    };
  }

  return null;
}

/**
 * Checks for banned words in text content
 */
function checkBannedWords(
  layer: LayerData,
  brandRules: BrandRules
): Violation[] {
  if (!layer.textContent) {
    return [];
  }

  const violations: Violation[] = [];
  const text = layer.textContent.toLowerCase();

  for (const bannedWord of brandRules.bannedWords) {
    const wordLower = bannedWord.toLowerCase();
    if (text.includes(wordLower)) {
      violations.push({
        type: 'BANNED_WORD',
        severity: 'warning',
        layerId: layer.id,
        layerName: layer.name,
        message: `Text contains banned word: "${bannedWord}"`,
        fixable: false, // No auto-fix for banned words (requires manual review)
        metadata: { bannedWord }
      });
    }
  }

  return violations;
}

/**
 * Sorts violations by severity: critical → warning → info
 */
export function sortViolationsBySeverity(violations: Violation[]): Violation[] {
  const severityOrder: Record<ViolationSeverity, number> = {
    critical: 0,
    warning: 1,
    info: 2
  };

  return [...violations].sort((a, b) => {
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

/**
 * Normalizes color to hex format (handles rgb, rgba, hex)
 */
function normalizeColor(color: string): string {
  if (!color) return '';
  
  // Already hex format
  if (color.startsWith('#')) {
    return color.toUpperCase();
  }

  // RGB/RGBA format: rgb(255, 0, 0) or rgba(255, 0, 0, 0.5)
  const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1], 10);
    const g = parseInt(rgbMatch[2], 10);
    const b = parseInt(rgbMatch[3], 10);
    return `#${[r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('')}`.toUpperCase();
  }

  return color.toUpperCase();
}

/**
 * Checks if two colors match (with tolerance for slight variations)
 */
function colorsMatch(color1: string, color2: string): boolean {
  const c1 = normalizeColor(color1);
  const c2 = normalizeColor(color2);
  
  // Exact match
  if (c1 === c2) {
    return true;
  }

  // For MVP, we'll do exact match only
  // In production, could add tolerance for similar colors
  return false;
}

/**
 * Calculates contrast ratio between two colors (WCAG formula)
 */
function calculateContrastRatio(color1: string, color2: string): number {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Calculates relative luminance of a color (WCAG formula)
 */
function getLuminance(color: string): number {
  const hex = normalizeColor(color).replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const [rLinear, gLinear, bLinear] = [r, g, b].map(val => {
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}
