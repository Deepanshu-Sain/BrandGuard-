/**
 * Auto-Fix Logic
 * Provides one-click fixes for violations
 */

import type { Violation } from './violations';
import type { BrandRules } from './rules';
import type { LayerData } from '../adobe/documentApi';
import { updateLayerColor, updateLayerFont } from '../adobe/documentApi';

export interface FixResult {
  success: boolean;
  violationId: string;
  message: string;
  error?: string;
}

/**
 * Fixes a single violation
 */
export async function fixViolation(
  violation: Violation,
  brandRules: BrandRules,
  layer: LayerData
): Promise<FixResult> {
  if (!violation.fixable) {
    return {
      success: false,
      violationId: violation.layerId,
      message: `Violation "${violation.type}" is not auto-fixable`,
      error: 'Not fixable'
    };
  }

  try {
    switch (violation.type) {
      case 'OFF_BRAND_COLOR':
        return await fixColorViolation(violation, brandRules, layer);
      
      case 'UNAUTHORIZED_FONT':
        return await fixFontViolation(violation, brandRules, layer);
      
      case 'LOW_CONTRAST':
        return await fixContrastViolation(violation, brandRules, layer);
      
      case 'BANNED_WORD':
        return {
          success: false,
          violationId: violation.layerId,
          message: 'Banned words require manual review',
          error: 'Manual fix required'
        };
      
      default:
        return {
          success: false,
          violationId: violation.layerId,
          message: `Unknown violation type: ${violation.type}`,
          error: 'Unknown type'
        };
    }
  } catch (error) {
    return {
      success: false,
      violationId: violation.layerId,
      message: `Error fixing violation: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Fixes all violations in batch
 */
export async function fixAllViolations(
  violations: Violation[],
  brandRules: BrandRules,
  layers: LayerData[]
): Promise<FixResult[]> {
  const results: FixResult[] = [];
  const layerMap = new Map(layers.map(l => [l.id, l]));

  for (const violation of violations) {
    const layer = layerMap.get(violation.layerId);
    if (!layer) {
      results.push({
        success: false,
        violationId: violation.layerId,
        message: `Layer not found: ${violation.layerName}`,
        error: 'Layer not found'
      });
      continue;
    }

    const result = await fixViolation(violation, brandRules, layer);
    results.push(result);
  }

  return results;
}

/**
 * Fixes color violation by replacing with nearest allowed brand color
 */
async function fixColorViolation(
  violation: Violation,
  brandRules: BrandRules,
  layer: LayerData
): Promise<FixResult> {
  const currentColor = violation.metadata?.color as string | undefined;
  if (!currentColor) {
    return {
      success: false,
      violationId: violation.layerId,
      message: 'No color information available',
      error: 'Missing color data'
    };
  }

  // Find nearest allowed color (simple: use primary for now, could be improved)
  const replacementColor = brandRules.colors.primary;

  try {
    await updateLayerColor(layer.id, replacementColor);
    return {
      success: true,
      violationId: violation.layerId,
      message: `Color replaced with brand color: ${replacementColor}`
    };
  } catch (error) {
    return {
      success: false,
      violationId: violation.layerId,
      message: `Failed to update color: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Fixes font violation by replacing with primary brand font
 */
async function fixFontViolation(
  violation: Violation,
  brandRules: BrandRules,
  layer: LayerData
): Promise<FixResult> {
  const replacementFont = brandRules.fonts.primary;

  try {
    await updateLayerFont(layer.id, replacementFont);
    return {
      success: true,
      violationId: violation.layerId,
      message: `Font replaced with brand font: ${replacementFont}`
    };
  } catch (error) {
    return {
      success: false,
      violationId: violation.layerId,
      message: `Failed to update font: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Fixes contrast violation by adjusting colors to meet WCAG AA
 */
async function fixContrastViolation(
  violation: Violation,
  brandRules: BrandRules,
  layer: LayerData
): Promise<FixResult> {
  if (!layer.fillColor || !layer.backgroundColor) {
    return {
      success: false,
      violationId: violation.layerId,
      message: 'Missing color information for contrast fix',
      error: 'Missing color data'
    };
  }

  const requiredRatio = violation.metadata?.requiredRatio as number | undefined;
  if (!requiredRatio) {
    return {
      success: false,
      violationId: violation.layerId,
      message: 'Missing contrast ratio requirement',
      error: 'Missing ratio data'
    };
  }

  // Strategy: Adjust text color to black or white based on background
  // This is a simple fix - could be improved to use brand colors
  const bgLuminance = getLuminance(layer.backgroundColor);
  const newTextColor = bgLuminance > 0.5 ? '#000000' : '#FFFFFF';

  try {
    await updateLayerColor(layer.id, newTextColor);
    return {
      success: true,
      violationId: violation.layerId,
      message: `Text color adjusted to ${newTextColor} to meet contrast requirements`
    };
  } catch (error) {
    return {
      success: false,
      violationId: violation.layerId,
      message: `Failed to update contrast: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Calculates relative luminance of a color (WCAG formula)
 */
function getLuminance(color: string): number {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const [rLinear, gLinear, bLinear] = [r, g, b].map(val => {
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}
