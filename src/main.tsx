/**
 * React Entry Point
 * Mounts BrandGuard panel to DOM
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrandGuardPanel } from './ui/panel';
import { initializeBrandGuard } from './index';
import type { PanelProps } from './ui/panel';

// Global state for panel updates
let root: ReactDOM.Root | null = null;

/**
 * Renders the panel (called from index.ts)
 */
export function renderPanel(props: PanelProps): void {
  const container = document.getElementById('brandguard-root') || document.body;

  if (!root) {
    root = ReactDOM.createRoot(container);
  }

  root.render(
    <React.StrictMode>
      <BrandGuardPanel {...props} />
    </React.StrictMode>
  );
}

// Initialize on load
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    initializeBrandGuard().catch(error => {
      console.error('Failed to initialize BrandGuard:', error);
    });
  });
}
