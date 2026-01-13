/**
 * SVG Pattern Generator
 * Generates branded background patterns from icons/logos
 */

export type PatternType = 'grid' | 'brick' | 'scatter';

export interface PatternOptions {
  type: PatternType;
  scale: number;        // 0.1 - 2.0
  opacity: number;      // 0.0 - 1.0
  spacing: number;      // Spacing between pattern elements
}

const DEFAULT_OPTIONS: PatternOptions = {
  type: 'grid',
  scale: 1.0,
  opacity: 0.3,
  spacing: 100
};

/**
 * Generates SVG pattern from layer data
 */
export function generateSVGPattern(
  layerData: {
    id: string;
    svgContent?: string;
    bounds?: { x: number; y: number; width: number; height: number };
  },
  options: Partial<PatternOptions> = {}
): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // For MVP, brick and scatter fallback to grid
  if (opts.type === 'brick' || opts.type === 'scatter') {
    opts.type = 'grid';
  }

  switch (opts.type) {
    case 'grid':
      return generateGridPattern(layerData, opts);
    default:
      return generateGridPattern(layerData, opts);
  }
}

/**
 * Generates grid pattern (fully implemented)
 */
function generateGridPattern(
  layerData: {
    id: string;
    svgContent?: string;
    bounds?: { x: number; y: number; width: number; height: number };
  },
  options: PatternOptions
): string {
  const width = layerData.bounds?.width || 100;
  const height = layerData.bounds?.height || 100;
  const patternSize = Math.max(width, height) + options.spacing;

  // Create pattern element
  const patternId = `pattern-${layerData.id}-${Date.now()}`;
  
  // If we have SVG content, use it; otherwise create a simple shape
  const patternContent = layerData.svgContent || createDefaultShape(width, height);

  // Scale the content
  const scaledWidth = width * options.scale;
  const scaledHeight = height * options.scale;
  const offsetX = (patternSize - scaledWidth) / 2;
  const offsetY = (patternSize - scaledHeight) / 2;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${patternSize}" height="${patternSize}" viewBox="0 0 ${patternSize} ${patternSize}">
  <defs>
    <pattern id="${patternId}" x="0" y="0" width="${patternSize}" height="${patternSize}" patternUnits="userSpaceOnUse">
      <g opacity="${options.opacity}" transform="translate(${offsetX}, ${offsetY}) scale(${options.scale})">
        ${patternContent}
      </g>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#${patternId})" shape-rendering="crispEdges"/>
</svg>`;

  return svg;
}

/**
 * Creates a default shape if no SVG content is available
 */
function createDefaultShape(width: number, height: number): string {
  // Create a simple circle as default
  const size = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2;
  const r = size / 4;

  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000000"/>`;
}

/**
 * Validates SVG XML structure
 */
export function validateSVG(svg: string): boolean {
  try {
    // Basic XML validation
    if (!svg.includes('<?xml') && !svg.includes('<svg')) {
      return false;
    }

    // Check for well-formed XML (basic check)
    const openTags = (svg.match(/<[^/][^>]*>/g) || []).length;
    const closeTags = (svg.match(/<\/[^>]+>/g) || []).length;
    const selfClosingTags = (svg.match(/<[^>]+\/>/g) || []).length;

    // Rough validation: open tags should match close tags (accounting for self-closing)
    return openTags <= closeTags + selfClosingTags;
  } catch {
    return false;
  }
}
