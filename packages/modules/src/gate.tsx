// Thin, presentation-free gate: usable around a module, menu item, section, field or action.
import type { ReactNode } from 'react';
import { evaluateAccess } from './access';
import { ACCESS_STATUS } from './types';
import type { AccessContext, AccessRequirement } from './types';

export interface GateProps {
  requires: AccessRequirement;
  context: AccessContext;
  /** Rendered when the status is `locked` (e.g. an unlock prompt). Omitted -> nothing. */
  fallback?: ReactNode;
  /**
   * What to do when access is denied (`hidden`/`unavailable`): `'hide'` (default) renders nothing;
   * `'disable'` still renders the children but inert and aria-disabled — for a field or action that
   * should be visible-but-unusable rather than gone.
   */
  mode?: 'hide' | 'disable';
  children?: ReactNode;
}

export function Gate({ requires, context, fallback = null, mode = 'hide', children }: GateProps) {
  const { status } = evaluateAccess(requires, context);
  if (status === ACCESS_STATUS.allowed) return <>{children}</>;
  if (status === ACCESS_STATUS.locked) return <>{fallback}</>;
  // hidden / unavailable
  if (mode === 'disable') {
    return (
      <span
        aria-disabled="true"
        data-gate-disabled="true"
        style={{ opacity: 0.5, pointerEvents: 'none' }}
      >
        {children}
      </span>
    );
  }
  return null;
}
