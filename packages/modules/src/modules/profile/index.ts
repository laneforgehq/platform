import { defineModule } from '../../types';
import { ProfileModule } from './profile';

export const profileModule = defineModule({
  key: 'profile',
  requires: { auth: true },
  component: ProfileModule,
});
