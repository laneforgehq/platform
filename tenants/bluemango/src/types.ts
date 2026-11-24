import type { IntegrationsConfig, ThemeTokens } from '@laneforge/types';

/** One block as authored in config: a kebab-case registry `type` plus its props. */
export interface BluemangoBlock {
  type: string;
  props: Record<string, unknown>;
}

export interface BluemangoPage {
  tenantId: string;
  path: string;
  title: string;
  seo: { metaTitle: string; metaDescription: string };
  blocks: BluemangoBlock[];
}

export interface BluemangoNavItem {
  label: string;
  href: string;
}

export interface BluemangoNavigation {
  tenantId: string;
  items: BluemangoNavItem[];
}

export interface BluemangoTenantRecord {
  name: string;
  slug: string;
  domains: { domain: string }[];
  enabledModules: string[];
  theme: ThemeTokens;
  integrations: IntegrationsConfig;
}

/** A tenant role and the permission keys it grants (fields/menus/actions gate on these). */
export interface BluemangoRole {
  tenantId: string;
  key: string;
  name: string;
  permissions: string[];
}

/** Everything the seed needs to materialise the bluemango tenant. */
export interface BluemangoTenant {
  tenant: BluemangoTenantRecord;
  pages: BluemangoPage[];
  navigation: BluemangoNavigation;
  roles: BluemangoRole[];
}
