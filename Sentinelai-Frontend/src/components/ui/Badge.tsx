import type { ReactNode } from 'react';
import type { Severity, HealthStatus } from '../../types/api';

type BadgeTone = Severity | HealthStatus | 'success' | 'warning' | 'neutral' | 'info';
export function Badge({
  children,
  tone = 'neutral',
  dot = false,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  return (
    <span className={`badge badge-${tone}`}>
      {dot && <i className="badge-dot" />}
      {children}
    </span>
  );
}
export function severityTone(severity: Severity): BadgeTone {
  return severity;
}
