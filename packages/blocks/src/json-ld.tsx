/** The schema.org JSON-LD context URL, shared by every block that emits structured data. */
export const SCHEMA_ORG = 'https://schema.org';

// Emit a schema.org JSON-LD <script>. `<` is escaped so block content can never close the
// script tag and inject markup when server-rendered via dangerouslySetInnerHTML.
export function JsonLd({ data }: { data: unknown }) {
  const html = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: html }} />;
}
