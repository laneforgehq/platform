import * as migration_20261123_021226_initial from './20261123_021226_initial';
import * as migration_20261123_190825_pages_navigation from './20261123_190825_pages_navigation';

export const migrations = [
  {
    up: migration_20261123_021226_initial.up,
    down: migration_20261123_021226_initial.down,
    name: '20261123_021226_initial',
  },
  {
    up: migration_20261123_190825_pages_navigation.up,
    down: migration_20261123_190825_pages_navigation.down,
    name: '20261123_190825_pages_navigation'
  },
];
