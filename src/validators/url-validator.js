// ============================================================================
// URL VALIDATOR
// URL validation and categorization utilities
// ============================================================================

/**
 * Error types for URL validation and screenshot errors
 */
const ErrorTypes = {
  INVALID_URL: 'INVALID_URL',
  TIMEOUT: 'TIMEOUT',
  HTTP_404: '404',
  HTTP_403: '403',
  HTTP_500: '500',
  HTTP_502: '502',
  HTTP_503: '503',
  HTTP_504: '504',
  NO_RESPONSE: 'NO_RESPONSE',
  NETWORK_ERROR: 'NETWORK_ERROR'
};

/**
 * URL status types
 */
const UrlStatus = {
  LIVE: 'live',
  PREVIEW: 'preview',
  BROKEN: 'broken',
  ERROR: 'error'
};

/**
 * Check if a URL is valid (http/https, not empty, not relative)
 *
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid
 */
function isValidUrl(url) {
  return url &&
    url.trim() !== '' &&
    url.trim() !== '#' &&
    !url.trim().startsWith('./') &&
    url.startsWith('http');
}

/**
 * Check if a URL is broken (empty, #, or relative path)
 *
 * @param {string} url - URL to check
 * @returns {boolean} - True if broken
 */
function isBrokenUrl(url) {
  return !url ||
    url.trim() === '' ||
    url.trim() === '#' ||
    url.trim().startsWith('./');
}

/**
 * Determine URL status based on URL content
 *
 * @param {string} url - URL to categorize
 * @returns {string} - Status: 'live', 'preview', or 'broken'
 */
function getUrlStatus(url) {
  if (!isValidUrl(url)) {
    return UrlStatus.BROKEN;
  }

  if (url.includes('preview')) {
    return UrlStatus.PREVIEW;
  }

  return UrlStatus.LIVE;
}

/**
 * Validate URLs in entriesMap and collect broken URLs
 *
 * @param {Map} entriesMap - Map of client entries with locales
 * @returns {Map} - Map of error entries by client
 */
function validateUrls(entriesMap) {
  const errorEntries = new Map();

  for (const [finalClient, locales] of entriesMap.entries()) {
    const brokenUrls = locales.filter(({ newsroomUrl }) => isBrokenUrl(newsroomUrl));

    if (brokenUrls.length > 0) {
      if (!errorEntries.has(finalClient)) {
        errorEntries.set(finalClient, []);
      }

      brokenUrls.forEach(({ newsroomUrl }) => {
        errorEntries.get(finalClient).push({
          url: newsroomUrl || '(empty)',
          status: ErrorTypes.INVALID_URL
        });
      });
    }
  }

  return errorEntries;
}

/**
 * Get HTTP status code category
 *
 * @param {number} statusCode - HTTP status code
 * @returns {string} - Error type or null if not an error
 */
function categorizeHttpStatus(statusCode) {
  if (!statusCode) return ErrorTypes.NO_RESPONSE;

  if (statusCode === 404) return ErrorTypes.HTTP_404;
  if (statusCode === 403) return ErrorTypes.HTTP_403;
  if (statusCode === 500) return ErrorTypes.HTTP_500;
  if (statusCode === 502) return ErrorTypes.HTTP_502;
  if (statusCode === 503) return ErrorTypes.HTTP_503;
  if (statusCode === 504) return ErrorTypes.HTTP_504;

  if (statusCode >= 400 && statusCode < 500) return `${statusCode}`;
  if (statusCode >= 500) return `${statusCode}`;

  return null; // Success
}

module.exports = {
  isValidUrl,
  isBrokenUrl,
  getUrlStatus,
  validateUrls,
  categorizeHttpStatus,
  ErrorTypes,
  UrlStatus
};
