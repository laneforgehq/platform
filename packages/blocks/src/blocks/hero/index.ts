import { defineBlock } from '../../types';
import { Hero } from './hero';
import { heroSchema, type HeroProps } from './schema';

export const heroBlock = defineBlock({ type: 'hero', schema: heroSchema, component: Hero });
export { Hero, heroSchema };
export type { HeroProps };
