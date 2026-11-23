import { defineBlock } from '../../types';
import { Form } from './form';
import {
  formSchema,
  FORM_ACTION_PATH,
  FORM_FIELD_TYPES,
  FIELD_NAME_PATTERN,
  type FormProps,
  type FormFieldType,
} from './schema';

export const formBlock = defineBlock({ type: 'form', schema: formSchema, component: Form });
export { Form, formSchema, FORM_ACTION_PATH, FORM_FIELD_TYPES, FIELD_NAME_PATTERN };
export type { FormProps, FormFieldType };
