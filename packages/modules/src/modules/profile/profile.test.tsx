import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { profileModule } from './index';

describe('profileModule', () => {
  it('has its key, requires auth, and renders', () => {
    expect(profileModule.key).toBe('profile');
    expect(profileModule.requires).toEqual({ auth: true });
    const Component = profileModule.component;
    expect(renderToStaticMarkup(<Component />)).toContain('data-module="profile"');
  });
});
