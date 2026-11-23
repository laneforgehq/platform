import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Faq } from './faq';

describe('Faq', () => {
  it('renders each question and answer', () => {
    const html = renderToStaticMarkup(
      <Faq items={[{ question: 'Open hours?', answer: '9 to 5.' }]} />,
    );
    expect(html).toContain('Open hours?');
    expect(html).toContain('9 to 5.');
  });

  it('emits FAQPage JSON-LD with a Question/Answer pair', () => {
    const html = renderToStaticMarkup(<Faq items={[{ question: 'Q1', answer: 'A1' }]} />);
    expect(html).toContain('FAQPage');
    expect(html).toContain('"@type":"Question"');
    expect(html).toContain('"@type":"Answer"');
  });
});
