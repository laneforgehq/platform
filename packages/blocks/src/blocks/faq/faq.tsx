// FAQ block — questions and answers. SEO-critical: emits FAQPage JSON-LD (rich-result eligible)
// alongside semantic HTML, themed through tokens.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import { JsonLd, SCHEMA_ORG } from '../../json-ld';
import type { FaqProps } from './schema';

const section: CSSProperties = {
  padding: `${token.spacing('lg')} ${token.spacing('lg')}`,
  color: token.color('foreground'),
  fontFamily: token.font('fontFamilyBody'),
};
const title: CSSProperties = { fontFamily: token.font('fontFamilyHeading') };

export function Faq({ heading, items }: FaqProps) {
  const jsonLd = {
    '@context': SCHEMA_ORG,
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <section style={section}>
      {heading ? <h2 style={title}>{heading}</h2> : null}
      <dl>
        {items.map((item, i) => (
          <div key={i}>
            <dt style={{ fontWeight: 600 }}>{item.question}</dt>
            <dd style={{ margin: `0 0 ${token.spacing('md')} 0` }}>{item.answer}</dd>
          </div>
        ))}
      </dl>
      <JsonLd data={jsonLd} />
    </section>
  );
}
