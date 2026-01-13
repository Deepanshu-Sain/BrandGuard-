/**
 * Violations List Component
 * Displays violations sorted by severity with layer mapping
 */

import React from 'react';
import type { Violation } from '../core/violations';

export interface ViolationsListProps {
  violations: Violation[];
  selectedLayerId: string | null;
  onFix: (violationId: string) => Promise<void>;
}

export function ViolationsList(props: ViolationsListProps): JSX.Element {
  if (props.violations.length === 0) {
    return (
      <div className="violations-list violations-empty">
        <div className="violations-empty-icon">✓</div>
        <div className="violations-empty-text">No violations found</div>
        <div className="violations-empty-subtext">Your design is compliant!</div>
      </div>
    );
  }

  return (
    <div className="violations-list">
      {props.violations.map((violation, index) => (
        <ViolationItem
          key={`${violation.layerId}-${violation.type}-${index}`}
          violation={violation}
          isSelected={violation.layerId === props.selectedLayerId}
          onFix={props.onFix}
        />
      ))}
    </div>
  );
}

interface ViolationItemProps {
  violation: Violation;
  isSelected: boolean;
  onFix: (violationId: string) => Promise<void>;
}

function ViolationItem(props: ViolationItemProps): JSX.Element {
  const [isFixing, setIsFixing] = React.useState(false);

  const handleFix = async (): Promise<void> => {
    if (!props.violation.fixable) return;

    setIsFixing(true);
    try {
      await props.onFix(props.violation.layerId);
    } finally {
      setIsFixing(false);
    }
  };

  const severityClass = `violation-severity-${props.violation.severity}`;
  const icon = getViolationIcon(props.violation.type);

  return (
    <div className={`violation-item ${severityClass} ${props.isSelected ? 'violation-selected' : ''}`}>
      <div className="violation-header">
        <div className="violation-icon">{icon}</div>
        <div className="violation-info">
          <div className="violation-type">{getViolationTypeLabel(props.violation.type)}</div>
          <div className="violation-layer">{props.violation.layerName}</div>
        </div>
        <div className="violation-severity-badge">
          {props.violation.severity}
        </div>
      </div>
      <div className="violation-message">{props.violation.message}</div>
      {props.violation.fixable && (
        <button
          className="violation-fix-button"
          onClick={handleFix}
          disabled={isFixing}
        >
          {isFixing ? 'Fixing...' : 'Fix'}
        </button>
      )}
    </div>
  );
}

function getViolationIcon(type: Violation['type']): string {
  switch (type) {
    case 'OFF_BRAND_COLOR':
      return '🎨';
    case 'UNAUTHORIZED_FONT':
      return '🔤';
    case 'LOW_CONTRAST':
      return '👁️';
    case 'BANNED_WORD':
      return '⚠️';
    default:
      return '❌';
  }
}

function getViolationTypeLabel(type: Violation['type']): string {
  switch (type) {
    case 'OFF_BRAND_COLOR':
      return 'Off-Brand Color';
    case 'UNAUTHORIZED_FONT':
      return 'Unauthorized Font';
    case 'LOW_CONTRAST':
      return 'Low Contrast';
    case 'BANNED_WORD':
      return 'Banned Word';
    default:
      return 'Unknown Violation';
  }
}
