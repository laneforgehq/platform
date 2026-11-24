// @laneforge/modules — the access core, <Gate> primitive and module registry.
export { evaluateAccess, canAccess, can } from './access';
export { Gate, type GateProps } from './gate';
export { moduleRegistry, moduleKeys, resolveModule } from './registry';
export {
  defineModule,
  ACCESS_STATUS,
  type AccessRequirement,
  type AccessContext,
  type AccessStatus,
  type AccessResult,
  type ModuleDefinition,
} from './types';
export { profileModule } from './modules/profile';
export { billingModule } from './modules/billing';
