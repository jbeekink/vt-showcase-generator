// ============================================================================
// SHOWCASE CONFIGURATION
// Centralized configuration for VT Showcase generator
// ============================================================================

const path = require('path');
const prompt = require('prompt-sync')({ sigint: true });

/**
 * Parse command-line arguments
 */
function parseArguments() {
  const args = process.argv.slice(2);

  const getArg = (flag) => {
    const idx = args.indexOf(flag);
    if (idx !== -1 && args.length > idx + 1) return args[idx + 1];
    return null;
  };

  return {
    rootDir: getArg('--path') || '.',
    fromScript: args.includes('--fromscript'),
    skipCssBuild: args.includes('--skip-css-build')
  };
}

/**
 * Get user preferences for thumbnail generation
 */
function getUserPreferences(fromScript) {
  const generateThumbnails = fromScript
    ? true
    : prompt('📸 Generate thumbnails? (Y/n): ').trim().toLowerCase() !== 'n';

  const refreshThumbnails = generateThumbnails && !fromScript
    ? prompt('🔄 Refresh existing thumbnails? (y/N): ').trim().toLowerCase() === 'y'
    : false;

  return { generateThumbnails, refreshThumbnails };
}

/**
 * Build all paths based on root directory
 */
function buildPaths(rootDir) {
  // Resolve paths from standalone project location
  // src/config -> src -> vt-showcase-generator -> template-resources
  const templateResourcesRoot = path.resolve(__dirname, '..', '..', '..');
  const outputDir = '_vt-showcase';

  return {
    rootDir,
    outputDir,
    outputHtml: path.join(outputDir, 'index.html'),
    cssDir: path.join(outputDir, 'css'),
    scssDir: path.join(outputDir, 'scss'),
    thumbnailDir: 'thumbnails',

    // Absolute paths - output to template-resources folder
    scriptDir: templateResourcesRoot,
    scssSourceDir: path.join(templateResourcesRoot, outputDir, 'scss'),
    cssOutputDir: path.join(templateResourcesRoot, outputDir, 'css'),
    showcaseOutputDir: path.join(templateResourcesRoot, outputDir),
    absThumbnailDir: path.join(templateResourcesRoot, outputDir, 'thumbnails'),
    absCssDir: path.join(templateResourcesRoot, outputDir, 'css'),
    absScssDir: path.join(templateResourcesRoot, outputDir, 'scss')
  };
}

/**
 * Screenshot and cluster configuration
 */
const SCREENSHOT_CONFIG = {
  cluster: {
    maxConcurrency: 5,
    timeout: 60000, // Cluster timeout
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  },

  page: {
    viewport: { width: 1280, height: 800 },
    timeout: 45000, // Increased from 30s to 45s
    waitUntil: 'networkidle2',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
    headers: { 'Accept-Language': 'en-US,en;q=0.9' }
  },

  retry: {
    maxRetries: 3,
    baseDelay: 2000, // 2 seconds
    exponentialBackoff: true,
    retryableErrors: ['TIMEOUT', 'NO_RESPONSE', 'ECONNREFUSED'],
    retryableStatusCodes: [500, 502, 503, 504]
  }
};

/**
 * File discovery configuration
 */
const FILE_DISCOVERY_CONFIG = {
  globPattern: '**/newsroom/vt/locale/*/js/src/general.js',
  ignorePattern: ['**/_*/**'],
  urlRegex: /newsroomURL:\s*'([^']+)'/
};

/**
 * HTML generation configuration
 */
const HTML_CONFIG = {
  placeholderSvg: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23f0f0f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' font-family='Arial, sans-serif' font-size='24' fill='%23999'%3ENo Screenshot Available%3C/text%3E%3C/svg%3E`
};

/**
 * Initialize and export configuration
 */
function initConfig() {
  const args = parseArguments();
  const paths = buildPaths(args.rootDir);
  const preferences = getUserPreferences(args.fromScript);

  return {
    ...args,
    ...preferences,
    paths,
    screenshot: SCREENSHOT_CONFIG,
    fileDiscovery: FILE_DISCOVERY_CONFIG,
    html: HTML_CONFIG
  };
}

module.exports = { initConfig, SCREENSHOT_CONFIG, FILE_DISCOVERY_CONFIG, HTML_CONFIG };
