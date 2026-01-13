/**
 * Adobe Document API Wrappers
 * Provides typed interfaces for Adobe Express Document API
 */

export type LayerType = 'text' | 'shape' | 'image' | 'group';

export interface LayerData {
  id: string;
  name: string;
  type: LayerType;
  fillColor?: string;
  strokeColor?: string;
  backgroundColor?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  textContent?: string;
  bounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  locked?: boolean;
  visible?: boolean;
  children?: LayerData[];
}

/**
 * Gets all layers from the document
 */
export async function getDocumentLayers(): Promise<LayerData[]> {
  try {
    // Adobe Express Document API integration
    // This is a placeholder - actual implementation depends on Adobe API
    if (typeof window !== 'undefined' && (window as unknown as { adobe?: unknown }).adobe) {
      const adobe = (window as unknown as { adobe?: { document?: { getLayers?: () => Promise<unknown[]> } } }).adobe;
      if (adobe?.document?.getLayers) {
        const layers = await adobe.document.getLayers();
        return layers.map(parseLayerData);
      }
    }

    // Fallback for development/testing
    return getMockLayers();
  } catch (error) {
    console.error('Error getting document layers:', error);
    return [];
  }
}

/**
 * Gets properties of a specific layer
 */
export async function getLayerProperties(layerId: string): Promise<LayerData | null> {
  try {
    const layers = await getDocumentLayers();
    const layer = findLayerById(layers, layerId);
    return layer || null;
  } catch (error) {
    console.error(`Error getting layer properties for ${layerId}:`, error);
    return null;
  }
}

/**
 * Updates layer color (fill)
 */
export async function updateLayerColor(layerId: string, color: string): Promise<void> {
  try {
    // Validate color format
    if (!isValidColor(color)) {
      throw new Error(`Invalid color format: ${color}`);
    }

    // Adobe Express Document API call
    if (typeof window !== 'undefined' && (window as unknown as { adobe?: unknown }).adobe) {
      const adobe = (window as unknown as { adobe?: { document?: { updateLayerColor?: (id: string, color: string) => Promise<void> } } }).adobe;
      if (adobe?.document?.updateLayerColor) {
        await adobe.document.updateLayerColor(layerId, color);
        return;
      }
    }

    // Fallback: log for development
    console.log(`[Mock] Updating layer ${layerId} color to ${color}`);
  } catch (error) {
    console.error(`Error updating layer color for ${layerId}:`, error);
    throw error;
  }
}

/**
 * Updates layer font family
 */
export async function updateLayerFont(layerId: string, fontFamily: string): Promise<void> {
  try {
    // Adobe Express Document API call
    if (typeof window !== 'undefined' && (window as unknown as { adobe?: unknown }).adobe) {
      const adobe = (window as unknown as { adobe?: { document?: { updateLayerFont?: (id: string, font: string) => Promise<void> } } }).adobe;
      if (adobe?.document?.updateLayerFont) {
        await adobe.document.updateLayerFont(layerId, fontFamily);
        return;
      }
    }

    // Fallback: log for development
    console.log(`[Mock] Updating layer ${layerId} font to ${fontFamily}`);
  } catch (error) {
    console.error(`Error updating layer font for ${layerId}:`, error);
    throw error;
  }
}

/**
 * Inserts SVG pattern as new background layer
 */
export async function insertSVGLayer(svgContent: string, name: string = 'Brand Pattern'): Promise<string | null> {
  try {
    // Validate SVG
    if (!svgContent.includes('<svg')) {
      throw new Error('Invalid SVG content');
    }

    // Adobe Express Document API call
    if (typeof window !== 'undefined' && (window as unknown as { adobe?: unknown }).adobe) {
      const adobe = (window as unknown as { adobe?: { document?: { insertSVGLayer?: (svg: string, name: string) => Promise<string> } } }).adobe;
      if (adobe?.document?.insertSVGLayer) {
        const layerId = await adobe.document.insertSVGLayer(svgContent, name);
        return layerId;
      }
    }

    // Fallback: log for development
    console.log(`[Mock] Inserting SVG layer: ${name}`);
    return `mock-layer-${Date.now()}`;
  } catch (error) {
    console.error('Error inserting SVG layer:', error);
    return null;
  }
}

/**
 * Gets currently selected layers
 */
export async function getSelectedLayers(): Promise<LayerData[]> {
  try {
    // Adobe Express Document API call
    if (typeof window !== 'undefined' && (window as unknown as { adobe?: unknown }).adobe) {
      const adobe = (window as unknown as { adobe?: { document?: { getSelectedLayers?: () => Promise<unknown[]> } } }).adobe;
      if (adobe?.document?.getSelectedLayers) {
        const layers = await adobe.document.getSelectedLayers();
        return layers.map(parseLayerData);
      }
    }

    // Fallback for development
    return [];
  } catch (error) {
    console.error('Error getting selected layers:', error);
    return [];
  }
}

/**
 * Finds a layer by ID in the layer tree
 */
function findLayerById(layers: LayerData[], id: string): LayerData | null {
  for (const layer of layers) {
    if (layer.id === id) {
      return layer;
    }
    if (layer.children) {
      const found = findLayerById(layer.children, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

/**
 * Parses raw layer data from Adobe API
 */
function parseLayerData(raw: unknown): LayerData {
  // Type guard and parser for Adobe API response
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Invalid layer data');
  }

  const data = raw as Record<string, unknown>;

  return {
    id: String(data.id || `layer-${Date.now()}`),
    name: String(data.name || 'Unnamed Layer'),
    type: (data.type as LayerType) || 'shape',
    fillColor: data.fillColor ? String(data.fillColor) : undefined,
    strokeColor: data.strokeColor ? String(data.strokeColor) : undefined,
    backgroundColor: data.backgroundColor ? String(data.backgroundColor) : undefined,
    fontFamily: data.fontFamily ? String(data.fontFamily) : undefined,
    fontSize: typeof data.fontSize === 'number' ? data.fontSize : undefined,
    fontWeight: typeof data.fontWeight === 'number' ? data.fontWeight : undefined,
    textContent: data.textContent ? String(data.textContent) : undefined,
    bounds: data.bounds as LayerData['bounds'],
    locked: Boolean(data.locked),
    visible: data.visible !== false,
    children: Array.isArray(data.children) ? data.children.map(parseLayerData) : undefined
  };
}

/**
 * Validates color format (hex, rgb, rgba)
 */
function isValidColor(color: string): boolean {
  if (!color) return false;

  // Hex format
  if (/^#([0-9A-F]{3}|[0-9A-F]{6})$/i.test(color)) {
    return true;
  }

  // RGB/RGBA format
  if (/^rgba?\(\d+,\s*\d+,\s*\d+(,\s*[\d.]+)?\)$/i.test(color)) {
    return true;
  }

  return false;
}

/**
 * Mock layers for development/testing
 */
function getMockLayers(): LayerData[] {
  return [
    {
      id: 'layer-1',
      name: 'Header Text',
      type: 'text',
      fillColor: '#FF0000', // Violation: off-brand color
      backgroundColor: '#FFFFFF',
      fontFamily: 'Comic Sans MS', // Violation: forbidden font
      fontSize: 24,
      fontWeight: 700,
      textContent: 'Welcome to our website',
      bounds: { x: 100, y: 50, width: 300, height: 40 },
      visible: true
    },
    {
      id: 'layer-2',
      name: 'Body Text',
      type: 'text',
      fillColor: '#333333',
      backgroundColor: '#CCCCCC', // Low contrast
      fontFamily: 'Helvetica Neue',
      fontSize: 16,
      textContent: 'This is some body text with lorem ipsum', // Violation: banned word
      bounds: { x: 100, y: 120, width: 400, height: 60 },
      visible: true
    },
    {
      id: 'layer-3',
      name: 'Logo',
      type: 'image',
      bounds: { x: 50, y: 200, width: 100, height: 100 },
      visible: true
    }
  ];
}
