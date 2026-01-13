/**
 * DOM Walker Utilities
 * Traverses document tree and extracts layer data
 */

import type { LayerData } from './documentApi';

/**
 * Traverses document tree recursively
 */
export function traverseDocumentTree(
  root: LayerData,
  callback: (layer: LayerData) => void
): void {
  callback(root);

  if (root.children) {
    for (const child of root.children) {
      traverseDocumentTree(child, callback);
    }
  }
}

/**
 * Gets layer node by ID
 */
export function getLayerNode(
  layers: LayerData[],
  layerId: string
): LayerData | null {
  for (const layer of layers) {
    if (layer.id === layerId) {
      return layer;
    }

    if (layer.children) {
      const found = getLayerNode(layer.children, layerId);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

/**
 * Extracts layer data from Adobe layer node
 */
export function extractLayerData(node: unknown): LayerData | null {
  if (typeof node !== 'object' || node === null) {
    return null;
  }

  const data = node as Record<string, unknown>;

  return {
    id: String(data.id || `layer-${Date.now()}`),
    name: String(data.name || 'Unnamed Layer'),
    type: (data.type as LayerData['type']) || 'shape',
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
    children: Array.isArray(data.children) 
      ? data.children.map(child => extractLayerData(child)).filter((l): l is LayerData => l !== null)
      : undefined
  };
}

/**
 * Finds layers by type
 */
export function findLayersByType(
  layers: LayerData[],
  type: LayerData['type']
): LayerData[] {
  const result: LayerData[] = [];

  for (const layer of layers) {
    if (layer.type === type) {
      result.push(layer);
    }

    if (layer.children) {
      result.push(...findLayersByType(layer.children, type));
    }
  }

  return result;
}

/**
 * Filters out locked or hidden layers
 */
export function filterAccessibleLayers(layers: LayerData[]): LayerData[] {
  const result: LayerData[] = [];

  for (const layer of layers) {
    if (layer.locked || layer.visible === false) {
      continue;
    }

    const accessibleLayer: LayerData = {
      ...layer,
      children: layer.children ? filterAccessibleLayers(layer.children) : undefined
    };

    result.push(accessibleLayer);
  }

  return result;
}

/**
 * Flattens layer tree into a single array
 */
export function flattenLayerTree(layers: LayerData[]): LayerData[] {
  const result: LayerData[] = [];

  for (const layer of layers) {
    result.push(layer);

    if (layer.children) {
      result.push(...flattenLayerTree(layer.children));
    }
  }

  return result;
}
