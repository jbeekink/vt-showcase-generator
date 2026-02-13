// ============================================================================
// SCREENSHOT SERVICE
// Generate screenshots with retry logic and robust error handling
// ============================================================================

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const { Cluster } = require('puppeteer-cluster');
const { withRetry, RetryableError } = require('../utils/retry-utils');
const { isValidUrl, isBrokenUrl, categorizeHttpStatus, ErrorTypes } = require('../validators/url-validator');

puppeteer.use(StealthPlugin());

/**
 * Generate screenshots for all clients
 *
 * @param {Map} entriesMap - Map of client entries
 * @param {Map} errorEntries - Map of error entries (mutated)
 * @param {Object} config - Screenshot configuration
 * @param {Object} paths - Paths configuration
 * @param {boolean} generateThumbnails - Whether to generate thumbnails
 * @param {boolean} refreshThumbnails - Whether to refresh existing thumbnails
 */
async function generateScreenshots(entriesMap, errorEntries, config, paths, generateThumbnails, refreshThumbnails) {
  if (!generateThumbnails) {
    console.log('⏭️ Skipping thumbnail generation');
    return;
  }

  const cluster = await Cluster.launch({
    concurrency: Cluster.CONCURRENCY_CONTEXT,
    maxConcurrency: config.cluster.maxConcurrency,
    puppeteer,
    puppeteerOptions: {
      headless: config.cluster.headless,
      args: config.cluster.args,
    },
    timeout: config.cluster.timeout,
  });

  await cluster.task(async ({ page, data: { url, savePath, client } }) => {
    await captureScreenshotWithRetry(page, url, savePath, client, config, errorEntries);
  });

  // Queue screenshot tasks
  for (const [finalClient, locales] of entriesMap.entries()) {
    const screenshotFilename = `${finalClient}.png`;
    const savePath = path.resolve(paths.absThumbnailDir, screenshotFilename);
    const firstLocale = locales.find(({ newsroomUrl }) => isValidUrl(newsroomUrl));

    if (!firstLocale) {
      console.log(`⚠️ Skipping screenshot for ${finalClient} (no valid URL)`);
      if (!errorEntries.has(finalClient)) errorEntries.set(finalClient, []);
      const brokenLocales = locales.filter(({ newsroomUrl }) => isBrokenUrl(newsroomUrl));
      brokenLocales.forEach(({ newsroomUrl }) => {
        errorEntries.get(finalClient).push({
          url: newsroomUrl,
          status: ErrorTypes.INVALID_URL
        });
      });
      continue;
    }

    if (!fs.existsSync(savePath) || refreshThumbnails) {
      cluster.queue({
        url: firstLocale.newsroomUrl,
        savePath,
        client: finalClient
      });
    } else {
      console.log(`⚡ Using cached thumbnail for: ${firstLocale.newsroomUrl}`);
    }
  }

  await cluster.idle();
  await cluster.close();
}

/**
 * Capture screenshot with retry logic
 *
 * @param {Object} page - Puppeteer page object
 * @param {string} url - URL to screenshot
 * @param {string} savePath - Path to save screenshot
 * @param {string} client - Client name
 * @param {Object} config - Screenshot configuration
 * @param {Map} errorEntries - Error entries map (mutated)
 */
async function captureScreenshotWithRetry(page, url, savePath, client, config, errorEntries) {
  console.log(`📷 Screenshotting: ${url}`);

  try {
    await withRetry(
      async (attempt) => {
        if (attempt > 1) {
          console.log(`🔄 Retry attempt ${attempt - 1}/${config.retry.maxRetries} for ${url}`);
        }

        await captureScreenshot(page, url, savePath, config);
      },
      {
        maxRetries: config.retry.maxRetries,
        baseDelay: config.retry.baseDelay,
        exponentialBackoff: config.retry.exponentialBackoff,
        retryableErrors: config.retry.retryableErrors,
        retryableStatusCodes: config.retry.retryableStatusCodes,
        onRetry: ({ attempt, delay, error }) => {
          console.log(`⏳ Retrying in ${delay}ms (attempt ${attempt}/${config.retry.maxRetries}): ${error}`);
        }
      }
    );
  } catch (error) {
    // Screenshot failed after all retries
    const errorStatus = determineErrorStatus(error);
    console.error(`❌ Failed to screenshot ${url} after retries: ${errorStatus}`);

    if (!errorEntries.has(client)) {
      errorEntries.set(client, []);
    }
    errorEntries.get(client).push({ url, status: errorStatus });
  }
}

/**
 * Capture a single screenshot
 *
 * @param {Object} page - Puppeteer page object
 * @param {string} url - URL to screenshot
 * @param {string} savePath - Path to save screenshot
 * @param {Object} config - Screenshot configuration
 */
async function captureScreenshot(page, url, savePath, config) {
  // Configure page
  await page.setUserAgent(config.page.userAgent);
  await page.setExtraHTTPHeaders(config.page.headers);
  await page.setViewport(config.page.viewport);

  // Navigate to URL
  const response = await page.goto(url, {
    waitUntil: config.page.waitUntil,
    timeout: config.page.timeout
  });

  // Check response status
  if (!response) {
    throw new RetryableError('No response received from server');
  }

  const statusCode = response.status();

  // Handle HTTP errors
  if (statusCode >= 400) {
    const errorType = categorizeHttpStatus(statusCode);

    // 5xx errors are retryable, 4xx are not
    if (statusCode >= 500) {
      const error = new RetryableError(`Server error: ${statusCode}`);
      error.statusCode = statusCode;
      throw error;
    } else {
      const error = new Error(`Client error: ${statusCode}`);
      error.statusCode = statusCode;
      error.isRetryable = false;
      throw error;
    }
  }

  // Take screenshot
  await page.screenshot({ path: savePath, fullPage: false });
}

/**
 * Determine error status from error object
 *
 * @param {Error} error - Error object
 * @returns {string} - Error status string
 */
function determineErrorStatus(error) {
  if (error.statusCode) {
    return categorizeHttpStatus(error.statusCode);
  }

  if (error.message.includes('timeout')) {
    return ErrorTypes.TIMEOUT;
  }

  if (error.message.includes('No response')) {
    return ErrorTypes.NO_RESPONSE;
  }

  if (error.message.includes('ECONNREFUSED') ||
    error.message.includes('ENOTFOUND') ||
    error.message.includes('net::ERR')) {
    return ErrorTypes.NETWORK_ERROR;
  }

  return 'ERROR';
}

module.exports = {
  generateScreenshots,
  captureScreenshotWithRetry,
  captureScreenshot,
  determineErrorStatus
};
