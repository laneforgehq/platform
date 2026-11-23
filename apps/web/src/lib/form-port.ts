// The FormSubmissionPort the web app uses. Swapping the provider (email, CRM…) happens here only.
import 'server-only';

import { createStubFormSubmissionPort } from '@laneforge/adapters';

export const formSubmissionPort = createStubFormSubmissionPort();
