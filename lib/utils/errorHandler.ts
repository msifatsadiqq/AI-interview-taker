/**
 * Structured Error Handling Utility
 * Provides consistent error handling across all server actions
 */

interface ErrorContext {
  action: string;
  userId?: string;
  companyId?: string;
  resourceId?: string;
  metadata?: Record<string, any>;
}

interface ErrorResponse {
  success: false;
  error: string;
  code?: string;
  context: string;
  timestamp: string;
  stack?: string; // Only in development
}

/**
 * Handle errors in server actions with structured logging
 * @param error The error object
 * @param context Context about where the error occurred
 * @returns Structured error response
 */
export function handleActionError(
  error: unknown,
  context: ErrorContext
): ErrorResponse {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
  const errorStack = error instanceof Error ? error.stack : undefined;
  const timestamp = new Date().toISOString();

  // Structured logging (console in development, can be replaced with Sentry/LogRocket)
  const logData = {
    level: 'error',
    message: errorMessage,
    context: context.action,
    userId: context.userId,
    companyId: context.companyId,
    resourceId: context.resourceId,
    metadata: context.metadata,
    stack: errorStack,
    timestamp,
  };

  // Log to console (in production, send to monitoring service)
  console.error(`[${context.action}] Error:`, logData);

  // TODO: In production, send to error tracking service
  // if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
  //   Sentry.captureException(error, {
  //     tags: {
  //       action: context.action,
  //       userId: context.userId,
  //       companyId: context.companyId,
  //     },
  //     extra: context.metadata,
  //   });
  // }

  // Return user-friendly error response
  const response: ErrorResponse = {
    success: false,
    error: getUserFriendlyError(errorMessage),
    code: getErrorCode(error),
    context: context.action,
    timestamp,
  };

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development' && errorStack) {
    response.stack = errorStack;
  }

  return response;
}

/**
 * Convert technical error messages to user-friendly ones
 */
function getUserFriendlyError(errorMessage: string): string {
  // Firebase errors
  if (errorMessage.includes('permission-denied')) {
    return 'You do not have permission to perform this action';
  }
  if (errorMessage.includes('not-found')) {
    return 'The requested resource was not found';
  }
  if (errorMessage.includes('already-exists')) {
    return 'This resource already exists';
  }
  if (errorMessage.includes('unauthenticated')) {
    return 'Please sign in to continue';
  }

  // Network errors
  if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('network')) {
    return 'Network error. Please check your connection and try again';
  }

  // Validation errors
  if (errorMessage.includes('Invalid') || errorMessage.includes('required')) {
    return errorMessage; // These are already user-friendly
  }

  // Default fallback
  return 'An unexpected error occurred. Please try again';
}

/**
 * Extract error code from error object
 */
function getErrorCode(error: unknown): string | undefined {
  if (error && typeof error === 'object') {
    // Firebase error codes
    if ('code' in error && typeof error.code === 'string') {
      return error.code;
    }
    // HTTP status codes
    if ('status' in error && typeof error.status === 'number') {
      return `HTTP_${error.status}`;
    }
  }
  return undefined;
}

/**
 * Create a standardized success response
 */
export function createSuccessResponse<T = any>(
  data: T,
  message?: string
): { success: true; data: T; message?: string } {
  return {
    success: true,
    data,
    message,
  };
}

/**
 * Wrap async server actions with error handling
 */
export function withErrorHandling<TArgs extends any[], TReturn>(
  actionName: string,
  fn: (...args: TArgs) => Promise<TReturn>
) {
  return async (...args: TArgs): Promise<TReturn | ErrorResponse> => {
    try {
      return await fn(...args);
    } catch (error) {
      return handleActionError(error, { action: actionName });
    }
  };
}

/**
 * Error constants for common error messages
 */
export const ERROR_MESSAGES = {
  // Campaign errors
  CAMPAIGN_NOT_FOUND: 'Campaign not found or you do not have access',
  CAMPAIGN_CREATE_FAILED: 'Failed to create campaign. Please try again.',
  CAMPAIGN_UPDATE_FAILED: 'Failed to update campaign. Please try again.',
  CAMPAIGN_DELETE_FAILED: 'Failed to delete campaign. Please try again.',

  // Invitation errors
  INVITATION_SEND_FAILED: 'Failed to send invitation email',
  INVITATION_EXPIRED: 'This invitation link has expired',
  INVITATION_ALREADY_USED: 'This invitation has already been completed',
  INVITATION_NOT_FOUND: 'Invitation not found',

  // Candidate errors
  CANDIDATE_NOT_FOUND: 'Candidate not found',
  CANDIDATE_UPDATE_FAILED: 'Failed to update candidate profile',
  CANDIDATE_IMPORT_FAILED: 'Failed to import candidates. Please check your file.',

  // Auth errors
  UNAUTHORIZED: 'You are not authorized to perform this action',
  UNAUTHENTICATED: 'Please sign in to continue',
  COMPANY_ACCESS_DENIED: 'You do not have access to this company',
  PERMISSION_DENIED: 'You do not have permission to perform this action',

  // Company errors
  COMPANY_NOT_FOUND: 'Company not found',
  COMPANY_CREATE_FAILED: 'Failed to create company. Please try again.',
  COMPANY_UPDATE_FAILED: 'Failed to update company settings.',

  // File errors
  FILE_TOO_LARGE: 'File size exceeds maximum allowed size',
  FILE_INVALID_FORMAT: 'Invalid file format. Please upload a valid file.',
  FILE_UPLOAD_FAILED: 'Failed to upload file. Please try again.',

  // General
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
  VALIDATION_ERROR: 'Invalid input. Please check your data.',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later.',
} as const;
