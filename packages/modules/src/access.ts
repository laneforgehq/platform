// The pure access core. No IO, no React.
import { ACCESS_STATUS } from './types';
import type { AccessContext, AccessRequirement, AccessResult } from './types';

/**
 * Evaluate a requirement against a context. Precedence (first failing check wins):
 *   1. `auth` required and no customer              -> hidden
 *   2. `integration` required, tenant lacks it      -> unavailable
 *   3. `permission` required, not in permissionKeys -> hidden (role lacks it)
 *   4. `entitlement` required, not in entitlementKeys -> locked (can be unlocked)
 *   5. otherwise                                    -> allowed
 * Permission/entitlement requirements do not imply sign-in; set `auth: true` explicitly.
 */
export function evaluateAccess(requires: AccessRequirement, context: AccessContext): AccessResult {
  if (requires.auth && context.customer === null) {
    return { status: ACCESS_STATUS.hidden, reason: 'authentication required' };
  }
  if (requires.integration && !context.enabledIntegrations.includes(requires.integration)) {
    return {
      status: ACCESS_STATUS.unavailable,
      reason: `integration "${requires.integration}" not enabled for tenant`,
    };
  }
  if (requires.permission && !context.permissionKeys.includes(requires.permission)) {
    return { status: ACCESS_STATUS.hidden, reason: `missing permission "${requires.permission}"` };
  }
  if (requires.entitlement && !context.entitlementKeys.includes(requires.entitlement)) {
    return {
      status: ACCESS_STATUS.locked,
      reason: `missing entitlement "${requires.entitlement}"`,
    };
  }
  return { status: ACCESS_STATUS.allowed };
}

/** True iff the requirement evaluates to `allowed`. */
export function canAccess(requires: AccessRequirement, context: AccessContext): boolean {
  return evaluateAccess(requires, context).status === ACCESS_STATUS.allowed;
}

/** Alias matching the spec's `can(…)` name. */
export const can = canAccess;
