/**
 * Main BrandGuard Panel Component
 */

import React, { useState, useEffect } from 'react';
import { ScoreDisplay } from './scoreDisplay';
import { ViolationsList } from './violationsList';
import { PatternControls } from './patternControls';
import type { DesignHealthScore } from '../core/scoring';
import type { Violation } from '../core/violations';
import type { BrandRules } from '../core/rules';
import './styles.css';

export interface PanelProps {
  score: DesignHealthScore | null;
  violations: Violation[];
  selectedLayerId: string | null;
  brandRules: BrandRules;
  onAutoFix: (violationId: string) => Promise<void>;
  onAutoFixAll: () => Promise<void>;
  onPatternGenerate: (layerId: string, patternType: 'grid' | 'brick' | 'scatter', scale: number, opacity: number) => Promise<void>;
  onBrandRulesUpdate: (rules: BrandRules) => void;
}

export function BrandGuardPanel(props: PanelProps): JSX.Element {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Subscribe to layer selection changes
    if (typeof window !== 'undefined') {
      const handleMessage = (event: MessageEvent): void => {
        if (event.data?.type === 'layer-select') {
          // Handle layer selection
        }
      };
      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, []);

  return (
    <div className="brandguard-panel">
      <header className="brandguard-header">
        <h1 className="brandguard-title">BrandGuard</h1>
        <p className="brandguard-subtitle">Design Governance Engine</p>
      </header>

      <div className="brandguard-content">
        <section className="brandguard-section">
          <ScoreDisplay score={props.score} />
        </section>

        <section className="brandguard-section">
          <div className="brandguard-section-header">
            <h2>Violations</h2>
            {props.violations.length > 0 && (
              <button
                className="brandguard-button brandguard-button-primary"
                onClick={() => {
                  setIsLoading(true);
                  props.onAutoFixAll().finally(() => setIsLoading(false));
                }}
                disabled={isLoading}
              >
                Fix All
              </button>
            )}
          </div>
          <ViolationsList
            violations={props.violations}
            selectedLayerId={props.selectedLayerId}
            onFix={props.onAutoFix}
          />
        </section>

        <section className="brandguard-section">
          <h2>Pattern Generator</h2>
          <PatternControls
            selectedLayerId={props.selectedLayerId}
            onGenerate={props.onPatternGenerate}
          />
        </section>
      </div>

      <footer className="brandguard-footer">
        <p className="brandguard-footer-text">
          Brand: {props.brandRules.brandName}
        </p>
      </footer>
    </div>
  );
}

// renderPanel is exported from main.tsx
