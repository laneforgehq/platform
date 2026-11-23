import * as migration_20261123_021226_initial from './20261123_021226_initial';

export const migrations = [
  {
    up: migration_20261123_021226_initial.up,
    down: migration_20261123_021226_initial.down,
    name: '20261123_021226_initial'
  },
];
