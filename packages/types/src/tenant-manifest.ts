// The TenantManifest — the typed, config-first description of one tenant
// (platform-architecture §1/§3: "each tenant is a row + its config, theme tokens and
// enabled capabilities"). This is the contract the renderer, tenancy core and CMS share.

import type { IntegrationsConfig } from './integrations';
import type { ThemeTokens } from './theme';

/** Kebab-case tenant slug and primary identifier, e.g. 'bluemango' (conventions §3). */
export type TenantId = string;

/** A hostname that resolves to a tenant (apex, subdomain or custom domain). */
export type Domain = string;

/**
 * Kebab-case key of a feature module a tenant can switch on, e.g. 'booking', 'courses'.
 * The authoritative set is owned by the module registry in a later phase; typed as a string
 * here rather than inventing a closed union (conventions §8: don't invent a vocabulary).
 */
export type ModuleKey = string;

/** The full configuration for one tenant. */
export interface TenantManifest {
  tenantId: TenantId;
  /** Human-readable tenant/brand name, rendered as site content. */
  name: string;
  /** Every hostname that maps to this tenant; domain→tenant resolution keys off these. */
  domains: Domain[];
  /** Feature modules enabled for this tenant. */
  enabledModules: ModuleKey[];
  /** Per-tenant design tokens driving the themed design system. */
  theme: ThemeTokens;
  /** Pluggable capability configuration (credentials live in a vault, not here). */
  integrations: IntegrationsConfig;
}
