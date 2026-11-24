// The module registry: maps a module `key` → its definition. Adding a module = add its
// folder under modules/ and list it here.
import type { ModuleDefinition } from './types';
import { profileModule } from './modules/profile';
import { billingModule } from './modules/billing';

const definitions: ModuleDefinition[] = [profileModule, billingModule];

export const moduleRegistry: Record<string, ModuleDefinition> = Object.fromEntries(
  definitions.map((def) => [def.key, def]),
);

/** The set of known module keys. */
export const moduleKeys: string[] = definitions.map((def) => def.key);

/** Look up a module by key, or `undefined` if unknown. */
export function resolveModule(key: string): ModuleDefinition | undefined {
  return Object.hasOwn(moduleRegistry, key) ? moduleRegistry[key] : undefined;
}
