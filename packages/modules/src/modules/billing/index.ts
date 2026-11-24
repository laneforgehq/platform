import { defineModule } from '../../types';
import { BillingModule } from './billing';

export const billingModule = defineModule({
  key: 'billing',
  requires: { auth: true, entitlement: 'billing-pro' },
  component: BillingModule,
});
