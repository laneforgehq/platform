import * as migration_20261123_021226_initial from './20261123_021226_initial';
import * as migration_20261123_190825_pages_navigation from './20261123_190825_pages_navigation';
import * as migration_20261124_160121_customers from './20261124_160121_customers';
import * as migration_20261124_185325_roles from './20261124_185325_roles';

export const migrations = [
  {
    up: migration_20261123_021226_initial.up,
    down: migration_20261123_021226_initial.down,
    name: '20261123_021226_initial',
  },
  {
    up: migration_20261123_190825_pages_navigation.up,
    down: migration_20261123_190825_pages_navigation.down,
    name: '20261123_190825_pages_navigation',
  },
  {
    up: migration_20261124_160121_customers.up,
    down: migration_20261124_160121_customers.down,
    name: '20261124_160121_customers',
  },
  {
    up: migration_20261124_185325_roles.up,
    down: migration_20261124_185325_roles.down,
    name: '20261124_185325_roles'
  },
];
