/**
 * Extracts a user-friendly error message and optional field-level error map
 * from an Axios/network error without exposing internal stack traces.
 */
export function extractApiError(err, fallback = 'An unexpected error occurred. Please try again.') {
  if (!err?.response) {
    return {
      message: 'Network error. Please check your connection and try again.',
      fieldErrors: {},
      status: 0,
    };
  }

  const { status, data } = err.response;
  const fieldErrors = {};

  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && item?.message && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  let message = data?.message;
  if (!message) {
    if (status === 401) message = 'Your session has expired. Please sign in again.';
    else if (status === 403) message = 'You do not have permission to perform this action.';
    else if (status === 404) message = 'Requested resource was not found.';
    else if (status === 429) message = 'Too many requests. Please wait a moment and try again.';
    else if (status >= 500) message = 'Server error. Please try again later.';
    else message = fallback;
  }

  return {
    message,
    fieldErrors,
    status,
  };
}
