import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { billingModule } from './index';

describe('billingModule', () => {
  it('has its key, requires an entitlement, and renders', () => {
    expect(billingModule.key).toBe('billing');
    expect(billingModule.requires.entitlement).toBe('billing-pro');
    const Component = billingModule.component;
    expect(renderToStaticMarkup(<Component />)).toContain('data-module="billing"');
  });
});
