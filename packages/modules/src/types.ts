// Access-model contracts (phase-2-app-plane: four axes, one core). A thing in the app plane
// (module, menu item, section, field, action) declares what it `requires`; a per-request
// AccessContext says what the current customer/tenant has; `evaluateAccess` compares them.
import type { ComponentType } from 'react';

/** What a gated thing needs. Every axis is optional; an empty requirement is always allowed. */
export interface AccessRequirement {
  /** Needs a signed-in customer. */
  auth?: boolean;
  /** Needs this permission key (granted by the customer's role). */
  permission?: string;
  /** Needs this entitlement key (granted by purchase/unlock). */
  entitlement?: string;
  /** Needs this integration enabled for the tenant. */
  integration?: string;
}

/** The current customer's and tenant's access facts. Built by the caller; this package does no IO. */
export interface AccessContext {
  customer: { id: string; role?: string } | null;
  permissionKeys: string[];
  entitlementKeys: string[];
  enabledIntegrations: string[];
}

export const ACCESS_STATUS = {
  allowed: 'allowed',
  hidden: 'hidden',
  locked: 'locked',
  unavailable: 'unavailable',
} as const;

/**
 * allowed: render it. hidden: not for this viewer (signed out / role lacks it).
 * locked: viewer could unlock it (entitlement). unavailable: tenant lacks the integration.
 */
export type AccessStatus = (typeof ACCESS_STATUS)[keyof typeof ACCESS_STATUS];

export interface AccessResult {
  status: AccessStatus;
  /** Human-readable cause when not allowed (for logs/tests; never shown as copy). */
  reason?: string;
}

/** A registered module: a stable key, its access requirement, and its component. */
export interface ModuleDefinition {
  key: string;
  requires: AccessRequirement;
  component: ComponentType;
}

/** Helper that type-checks a module definition at its declaration site. */
export function defineModule(def: ModuleDefinition): ModuleDefinition {
  return def;
}
