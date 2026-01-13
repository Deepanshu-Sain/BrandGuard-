/**
 * Score Display Component
 * Visualizes Design Health Score with breakdown
 */

import React from 'react';
import type { DesignHealthScore } from '../core/scoring';

export interface ScoreDisplayProps {
  score: DesignHealthScore | null;
}

export function ScoreDisplay(props: ScoreDisplayProps): JSX.Element {
  if (!props.score) {
    return (
      <div className="score-display">
        <div className="score-loading">Calculating score...</div>
      </div>
    );
  }

  const { total, breakdown } = props.score;
  const scoreColor = getScoreColor(total);
  const scoreLabel = getScoreLabel(total);

  return (
    <div className="score-display">
      <div className="score-main">
        <div className={`score-number score-${scoreColor}`}>
          {total}
        </div>
        <div className="score-label">{scoreLabel}</div>
      </div>

      <div className="score-breakdown">
        <div className="score-category">
          <div className="score-category-header">
            <span className="score-category-name">Brand Compliance</span>
            <span className="score-category-value">{breakdown.brandCompliance}/40</span>
          </div>
          <div className="score-category-bar">
            <div
              className="score-category-fill"
              style={{ width: `${(breakdown.brandCompliance / 40) * 100}%` }}
            />
          </div>
        </div>

        <div className="score-category">
          <div className="score-category-header">
            <span className="score-category-name">Accessibility</span>
            <span className="score-category-value">{breakdown.accessibility}/25</span>
          </div>
          <div className="score-category-bar">
            <div
              className="score-category-fill"
              style={{ width: `${(breakdown.accessibility / 25) * 100}%` }}
            />
          </div>
        </div>

        <div className="score-category">
          <div className="score-category-header">
            <span className="score-category-name">Layout</span>
            <span className="score-category-value">{breakdown.layout}/15</span>
          </div>
          <div className="score-category-bar">
            <div
              className="score-category-fill"
              style={{ width: `${(breakdown.layout / 15) * 100}%` }}
            />
          </div>
        </div>

        <div className="score-category">
          <div className="score-category-header">
            <span className="score-category-name">Copy/Tone</span>
            <span className="score-category-value">{breakdown.copyTone}/10</span>
          </div>
          <div className="score-category-bar">
            <div
              className="score-category-fill"
              style={{ width: `${(breakdown.copyTone / 10) * 100}%` }}
            />
          </div>
        </div>

        <div className="score-category">
          <div className="score-category-header">
            <span className="score-category-name">Asset Integrity</span>
            <span className="score-category-value">{breakdown.assetIntegrity}/10</span>
          </div>
          <div className="score-category-bar">
            <div
              className="score-category-fill"
              style={{ width: `${(breakdown.assetIntegrity / 10) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function getScoreColor(score: number): 'green' | 'yellow' | 'red' {
  if (score >= 80) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 50) return 'Needs Improvement';
  return 'Critical Issues';
}
