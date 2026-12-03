import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import type { ApiError } from './api-client';

// One entry of a backend 400 VALIDATION_FAILED `details` list.
type ValidationIssue = { path: string; message: string };

function isValidationIssueList(details: unknown): details is ValidationIssue[] {
  return (
    Array.isArray(details) &&
    details.every(
      (issue: unknown) =>
        typeof issue === 'object' &&
        issue !== null &&
        'path' in issue &&
        'message' in issue &&
        typeof issue.path === 'string' &&
        typeof issue.message === 'string',
    )
  );
}

// Shows server errors where they belong: under the matching field when the server names one,
// otherwise as one message for the whole form (read it from errors.root.server).
export function applyApiErrorToForm<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): void {
  const issues = isValidationIssueList(error.details) ? error.details : [];
  let shownOnField = false;

  for (const issue of issues) {
    const field = fields.find((name) => name === issue.path);
    if (field) {
      setError(field, { message: issue.message });
      shownOnField = true;
    }
  }
  if (!shownOnField) {
    setError('root.server', { message: error.message });
  }
}
