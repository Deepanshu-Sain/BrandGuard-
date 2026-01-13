/**
 * Pattern Controls Component
 * UI for generating SVG patterns from selected layers
 */

import React, { useState } from 'react';

export interface PatternControlsProps {
  selectedLayerId: string | null;
  onGenerate: (layerId: string, patternType: 'grid' | 'brick' | 'scatter', scale: number, opacity: number) => Promise<void>;
}

export function PatternControls(props: PatternControlsProps): JSX.Element {
  const [patternType, setPatternType] = useState<'grid' | 'brick' | 'scatter'>('grid');
  const [scale, setScale] = useState(1.0);
  const [opacity, setOpacity] = useState(0.3);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (): Promise<void> => {
    if (!props.selectedLayerId) {
      alert('Please select a layer first');
      return;
    }

    setIsGenerating(true);
    try {
      await props.onGenerate(props.selectedLayerId, patternType, scale, opacity);
    } catch (error) {
      console.error('Error generating pattern:', error);
      alert('Failed to generate pattern');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="pattern-controls">
      <div className="pattern-control-group">
        <label className="pattern-control-label">Pattern Type</label>
        <select
          className="pattern-control-select"
          value={patternType}
          onChange={(e) => setPatternType(e.target.value as 'grid' | 'brick' | 'scatter')}
        >
          <option value="grid">Grid</option>
          <option value="brick">Brick</option>
          <option value="scatter">Scatter</option>
        </select>
      </div>

      <div className="pattern-control-group">
        <label className="pattern-control-label">
          Scale: {scale.toFixed(1)}x
        </label>
        <input
          type="range"
          className="pattern-control-slider"
          min="0.1"
          max="2.0"
          step="0.1"
          value={scale}
          onChange={(e) => setScale(parseFloat(e.target.value))}
        />
      </div>

      <div className="pattern-control-group">
        <label className="pattern-control-label">
          Opacity: {Math.round(opacity * 100)}%
        </label>
        <input
          type="range"
          className="pattern-control-slider"
          min="0"
          max="1"
          step="0.1"
          value={opacity}
          onChange={(e) => setOpacity(parseFloat(e.target.value))}
        />
      </div>

      <button
        className="pattern-generate-button"
        onClick={handleGenerate}
        disabled={!props.selectedLayerId || isGenerating}
      >
        {isGenerating ? 'Generating...' : 'Generate Pattern'}
      </button>

      {!props.selectedLayerId && (
        <div className="pattern-hint">
          Select an icon or logo layer to generate a pattern
        </div>
      )}
    </div>
  );
}
