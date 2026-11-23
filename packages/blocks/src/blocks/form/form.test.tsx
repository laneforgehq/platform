import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { renderBlocks } from '../../render';
import { Form } from './form';
import { FORM_ACTION_PATH, formSchema } from './schema';

const fields = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'message', label: 'Message', type: 'textarea' },
] as const;

describe('Form', () => {
  it('renders a POST form to the platform route with each field', () => {
    const html = renderToStaticMarkup(
      <Form heading="Contact" fields={[...fields]} submitLabel="Send" />,
    );
    expect(html).toContain('<form ');
    expect(html).toContain('method="post"');
    expect(html).toContain(`action="${FORM_ACTION_PATH}"`);
    expect(html).toContain('name="name"');
    expect(html).toContain('required=""');
    expect(html).toContain('type="email"');
    expect(html).toContain('<textarea name="message"');
    expect(html).toContain('>Send</button>');
  });

  it('rejects duplicate or unsafe field names and unknown types', () => {
    const base = { submitLabel: 'Go' };
    const f = (name: string, type = 'text') => ({ name, label: 'L', type });
    expect(formSchema.safeParse({ ...base, fields: [f('a'), f('a')] }).success).toBe(false);
    expect(formSchema.safeParse({ ...base, fields: [f('a b')] }).success).toBe(false);
    expect(formSchema.safeParse({ ...base, fields: [f('a', 'file')] }).success).toBe(false);
    expect(formSchema.safeParse({ ...base, fields: [f('a')] }).success).toBe(true);
  });

  it('resolves via the registry', () => {
    const nodes = renderBlocks([
      { type: 'form', props: { fields: [...fields], submitLabel: 'Send' } },
    ]);
    expect(nodes).toHaveLength(1);
  });
});
