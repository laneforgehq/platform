import { defineBlock } from '../../types';
import { ServiceGrid } from './service-grid';
import { serviceGridSchema, type ServiceGridProps } from './schema';

export const serviceGridBlock = defineBlock({
  type: 'service-grid',
  schema: serviceGridSchema,
  component: ServiceGrid,
});
export { ServiceGrid, serviceGridSchema };
export type { ServiceGridProps };
