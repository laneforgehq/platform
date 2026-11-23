// Form block — a presentational HTML <form> that POSTs (urlencoded, works without JS) to the
// platform route FORM_ACTION_PATH. The block knows nothing about delivery: apps/web's route
// handler validates the submission and calls the FormSubmissionPort (packages/adapters).
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import { FORM_ACTION_PATH, type FormProps } from './schema';

const section: CSSProperties = {
  padding: `${token.spacing('lg')} ${token.spacing('lg')}`,
  color: token.color('foreground'),
  fontFamily: token.font('fontFamilyBody'),
};
const title: CSSProperties = { fontFamily: token.font('fontFamilyHeading') };
const row: CSSProperties = { display: 'block', marginBottom: token.spacing('md') };
const control: CSSProperties = {
  display: 'block',
  width: '100%',
  padding: token.spacing('sm'),
  boxSizing: 'border-box',
  borderRadius: token.radius('md'),
};
const button: CSSProperties = {
  padding: `${token.spacing('sm')} ${token.spacing('md')}`,
  background: token.color('primary'),
  color: token.color('background'),
  border: 0,
  borderRadius: token.radius('md'),
  fontFamily: token.font('fontFamilyBody'),
  cursor: 'pointer',
};

export function Form({ heading, fields, submitLabel }: FormProps) {
  return (
    <section style={section}>
      {heading ? <h2 style={title}>{heading}</h2> : null}
      <form method="post" action={FORM_ACTION_PATH}>
        {fields.map((field) => (
          <label key={field.name} style={row}>
            {field.label}
            {field.required ? <span aria-hidden="true"> *</span> : null}
            {field.type === 'textarea' ? (
              <textarea name={field.name} required={field.required} rows={5} style={control} />
            ) : (
              <input
                type={field.type}
                name={field.name}
                required={field.required}
                style={control}
              />
            )}
          </label>
        ))}
        <button type="submit" style={button}>
          {submitLabel}
        </button>
      </form>
    </section>
  );
}
