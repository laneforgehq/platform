// @laneforge/adapters — ports (interfaces) for external systems plus their adapters.
export const ADAPTERS_PACKAGE_NAME = '@laneforge/adapters';

export {
  createStubFormSubmissionPort,
  type FormSubmission,
  type FormSubmissionPort,
  type FormSubmissionResult,
  type StubFormSubmissionOptions,
} from './form-submission';
