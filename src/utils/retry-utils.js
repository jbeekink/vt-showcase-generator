// ============================================================================
// RETRY UTILITIES
// Robust retry logic with exponential backoff for network operations
// ============================================================================

/**
 * Custom error class for retryable errors
 */
class RetryableError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = 'RetryableError';
    this.originalError = originalError;
    this.isRetryable = true;
  }
}

/**
 * Custom error class for non-retryable errors
 */
class NonRetryableError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = 'NonRetryableError';
    this.originalError = originalError;
    this.isRetryable = false;
  }
}

/**
 * Determine if an error should be retried
 */
function isRetryableError(error, retryableErrors, retryableStatusCodes) {
  if (error.isRetryable === false) return false;
  if (error.isRetryable === true) return true;

  const errorMessage = error.message || '';
  const errorCode = error.code || '';
  const statusCode = error.statusCode || error.status;

  // Check if error message contains retryable keywords
  const hasRetryableMessage = retryableErrors.some(keyword =>
    errorMessage.toLowerCase().includes(keyword.toLowerCase()) ||
    errorCode.toLowerCase().includes(keyword.toLowerCase())
  );

  // Check if status code is retryable (5xx errors)
  const hasRetryableStatus = statusCode && retryableStatusCodes.includes(statusCode);

  return hasRetryableMessage || hasRetryableStatus;
}

/**
 * Calculate delay with exponential backoff
 */
function calculateDelay(attempt, baseDelay, useExponentialBackoff) {
  if (!useExponentialBackoff) {
    return baseDelay;
  }

  // Exponential backoff: baseDelay * 2^(attempt-1)
  // attempt 1: 2s, attempt 2: 4s, attempt 3: 8s
  return baseDelay * Math.pow(2, attempt - 1);
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry an async operation with exponential backoff
 *
 * @param {Function} operation - Async function to retry
 * @param {Object} config - Configuration options
 * @param {number} config.maxRetries - Maximum number of retry attempts (default: 3)
 * @param {number} config.baseDelay - Base delay in ms between retries (default: 2000)
 * @param {boolean} config.exponentialBackoff - Use exponential backoff (default: true)
 * @param {Array<string>} config.retryableErrors - Error keywords to retry on
 * @param {Array<number>} config.retryableStatusCodes - HTTP status codes to retry on
 * @param {Function} config.onRetry - Callback when retrying (optional)
 * @returns {Promise<any>} - Result of the operation
 */
async function withRetry(operation, config = {}) {
  const {
    maxRetries = 3,
    baseDelay = 2000,
    exponentialBackoff = true,
    retryableErrors = ['TIMEOUT', 'NO_RESPONSE', 'ECONNREFUSED', 'ENOTFOUND'],
    retryableStatusCodes = [500, 502, 503, 504],
    onRetry = null
  } = config;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      // Check if we should retry
      const shouldRetry = attempt <= maxRetries &&
        isRetryableError(error, retryableErrors, retryableStatusCodes);

      if (!shouldRetry) {
        throw error;
      }

      // Calculate delay
      const delay = calculateDelay(attempt, baseDelay, exponentialBackoff);

      // Call onRetry callback if provided
      if (onRetry) {
        onRetry({
          attempt,
          maxRetries,
          delay,
          error: error.message
        });
      }

      // Wait before retrying
      await sleep(delay);
    }
  }

  // If we get here, all retries failed
  throw lastError;
}

/**
 * Wrap a promise with a timeout
 *
 * @param {Promise} promise - Promise to wrap
 * @param {number} timeoutMs - Timeout in milliseconds
 * @param {string} errorMessage - Error message if timeout occurs
 * @returns {Promise<any>} - Result of the promise or timeout error
 */
async function withTimeout(promise, timeoutMs, errorMessage = 'Operation timed out') {
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new RetryableError(errorMessage));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timeoutId);
    return result;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

module.exports = {
  RetryableError,
  NonRetryableError,
  withRetry,
  withTimeout,
  isRetryableError,
  calculateDelay,
  sleep
};
