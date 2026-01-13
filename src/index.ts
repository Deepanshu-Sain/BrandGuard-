/**
 * Entry Point & Event Loop
 * Initializes BrandGuard and wires core logic with UI
 */

import { loadBrandRules, saveBrandRules } from './core/rules';
import { getDocumentLayers, getSelectedLayers } from './adobe/documentApi';
import { detectViolations } from './core/violations';
import { calculateDesignHealthScore } from './core/scoring';
import { fixAllViolations } from './core/autofix';
import { generateSVGPattern } from './core/patternGenerator';
import { insertSVGLayer } from './adobe/documentApi';
import { renderPanel } from './main';

// Global state
let brandRules = loadBrandRules();
let currentScore: ReturnType<typeof calculateDesignHealthScore> | null = null;
let currentViolations: ReturnType<typeof detectViolations> = [];
let selectedLayerId: string | null = null;

/**
 * Initializes BrandGuard add-on
 */
export async function initializeBrandGuard(): Promise<void> {
  try {
    // Load brand rules
    brandRules = loadBrandRules();

    // Set up UI event handlers
    setupUIEventHandlers();

    // Initial score calculation
    await recomputeScore();

    // Render panel
    renderPanel({
      score: currentScore,
      violations: currentViolations,
      selectedLayerId,
      brandRules,
      onAutoFix: handleAutoFix,
      onAutoFixAll: handleAutoFixAll,
      onPatternGenerate: handlePatternGenerate,
      onBrandRulesUpdate: handleBrandRulesUpdate
    });

    console.log('BrandGuard initialized successfully');
  } catch (error) {
    console.error('Error initializing BrandGuard:', error);
    throw error;
  }
}

/**
 * Sets up UI event handlers
 */
function setupUIEventHandlers(): void {
  // Document change handler
  if (typeof window !== 'undefined') {
    // Listen for Adobe Express document changes
    // This is a placeholder - actual implementation depends on Adobe API
    window.addEventListener('message', (event) => {
      if (event.data?.type === 'document-change') {
        handleDocumentChange();
      }
    });
  }
}

/**
 * Handles document change events
 */
async function handleDocumentChange(): Promise<void> {
  try {
    await recomputeScore();
    updateUI();
  } catch (error) {
    console.error('Error handling document change:', error);
  }
}

/**
 * Handles layer selection events
 */
async function handleLayerSelect(layerId: string): Promise<void> {
  try {
    selectedLayerId = layerId;
    await recomputeScore();
    updateUI();
  } catch (error) {
    console.error('Error handling layer select:', error);
  }
}

/**
 * Recomputes design health score
 */
async function recomputeScore(): Promise<void> {
  try {
    const layers = await getDocumentLayers();
    currentViolations = detectViolations(layers, brandRules);
    currentScore = calculateDesignHealthScore(currentViolations, brandRules);
  } catch (error) {
    console.error('Error recomputing score:', error);
    currentViolations = [];
    currentScore = null;
  }
}

/**
 * Handles auto-fix for selected violation
 */
async function handleAutoFix(violationId: string): Promise<void> {
  try {
    const violation = currentViolations.find(v => v.layerId === violationId);
    if (!violation) {
      console.warn(`Violation not found: ${violationId}`);
      return;
    }

    const layers = await getDocumentLayers();
    const layer = layers.find(l => l.id === violationId);
    if (!layer) {
      console.warn(`Layer not found: ${violationId}`);
      return;
    }

    // Import fixViolation dynamically to avoid circular dependency
    const { fixViolation } = await import('./core/autofix');
    const result = await fixViolation(violation, brandRules, layer);

    if (result.success) {
      await recomputeScore();
      updateUI();
    } else {
      console.error(`Auto-fix failed: ${result.message}`);
    }
  } catch (error) {
    console.error('Error in auto-fix:', error);
  }
}

/**
 * Handles auto-fix for all violations
 */
async function handleAutoFixAll(): Promise<void> {
  try {
    const layers = await getDocumentLayers();
    const results = await fixAllViolations(currentViolations, brandRules, layers);

    const successCount = results.filter(r => r.success).length;
    console.log(`Auto-fixed ${successCount} of ${results.length} violations`);

    await recomputeScore();
    updateUI();
  } catch (error) {
    console.error('Error in auto-fix all:', error);
  }
}

/**
 * Handles pattern generation
 */
async function handlePatternGenerate(
  layerId: string,
  patternType: 'grid' | 'brick' | 'scatter',
  scale: number,
  opacity: number
): Promise<void> {
  try {
    const layers = await getDocumentLayers();
    const layer = layers.find(l => l.id === layerId);

    if (!layer) {
      console.warn(`Layer not found: ${layerId}`);
      return;
    }

    // Generate SVG pattern
    const svgContent = generateSVGPattern(
      {
        id: layer.id,
        bounds: layer.bounds
      },
      {
        type: patternType,
        scale,
        opacity,
        spacing: 100
      }
    );

    // Insert as background layer
    const newLayerId = await insertSVGLayer(svgContent, `Brand Pattern - ${patternType}`);

    if (newLayerId) {
      console.log(`Pattern generated and inserted as layer: ${newLayerId}`);
      await recomputeScore();
      updateUI();
    } else {
      console.error('Failed to insert pattern layer');
    }
  } catch (error) {
    console.error('Error generating pattern:', error);
  }
}

/**
 * Handles brand rules update
 */
function handleBrandRulesUpdate(newRules: typeof brandRules): void {
  try {
    brandRules = newRules;
    saveBrandRules(brandRules);
    recomputeScore().then(() => {
      updateUI();
    });
  } catch (error) {
    console.error('Error updating brand rules:', error);
  }
}

/**
 * Updates UI with current state
 */
function updateUI(): void {
  renderPanel({
    score: currentScore,
    violations: currentViolations,
    selectedLayerId,
    brandRules,
    onAutoFix: handleAutoFix,
    onAutoFixAll: handleAutoFixAll,
    onPatternGenerate: handlePatternGenerate,
    onBrandRulesUpdate: handleBrandRulesUpdate
  });
}

// Export for Adobe Express Add-on integration
export default {
  initialize: initializeBrandGuard
};
