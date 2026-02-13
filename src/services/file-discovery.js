// ============================================================================
// FILE DISCOVERY SERVICE
// Discover and parse newsroom configuration files
// ============================================================================

const fs = require('fs');
const path = require('path');
const fg = require('fast-glob');

/**
 * Discover newsroom general.js files and extract URLs
 *
 * @param {string} rootDir - Root directory to search
 * @param {Object} config - File discovery configuration
 * @returns {Promise<Map>} - Map of client entries with locales
 */
async function discoverNewsroomFiles(rootDir, config) {
  console.log(`📂 Scanning folder: ${rootDir}`);

  const files = await fg(config.globPattern, {
    cwd: rootDir,
    ignore: config.ignorePattern
  });

  if (!files.length) {
    console.log('⚠️ No newsroom general.js files found.');
    process.exit(0);
  }

  const entriesMap = new Map();

  for (const file of files) {
    const entry = parseNewsroomFile(file, rootDir, config.urlRegex);

    if (entry) {
      const { client, langCode, newsroomUrl } = entry;

      if (!entriesMap.has(client)) {
        entriesMap.set(client, []);
      }

      entriesMap.get(client).push({ langCode, newsroomUrl });
    }
  }

  console.log(`✅ Found ${entriesMap.size} clients with ${countTotalLocales(entriesMap)} locales`);

  return entriesMap;
}

/**
 * Parse a single newsroom file
 *
 * @param {string} file - Relative file path
 * @param {string} rootDir - Root directory
 * @param {RegExp} urlRegex - Regex to extract newsroomURL
 * @returns {Object|null} - Parsed entry or null
 */
function parseNewsroomFile(file, rootDir, urlRegex) {
  const relativePath = file.replace(/^templates-vt\//, '');
  const clientPart = relativePath.split('/newsroom')[0];

  // Skip folders starting with _
  if (clientPart.split('/').some(segment => segment.startsWith('_'))) {
    return null;
  }

  const client = buildClientName(clientPart);
  const langCode = extractLanguageCode(file);

  const fileContent = fs.readFileSync(path.join(rootDir, file), 'utf-8');
  const newsroomUrlMatch = fileContent.match(urlRegex);
  const newsroomUrl = newsroomUrlMatch?.[1];

  if (!newsroomUrl) {
    return null;
  }

  return { client, langCode, newsroomUrl };
}

/**
 * Build client name from path segments
 *
 * @param {string} clientPart - Client part of the path
 * @returns {string} - Formatted client name
 */
function buildClientName(clientPart) {
  const clientSegments = clientPart.split('/');

  if (clientSegments.length >= 2) {
    return `${clientSegments[0]}__${clientSegments[1]}`;
  }

  return clientSegments[0].charAt(0).toUpperCase() + clientSegments[0].slice(1);
}

/**
 * Extract language code from file path
 *
 * @param {string} file - File path
 * @returns {string} - Language code
 */
function extractLanguageCode(file) {
  const match = file.match(/newsroom\/vt\/locale\/([^/]+)/);
  return match?.[1] ?? 'unknown';
}

/**
 * Count total number of locales across all clients
 *
 * @param {Map} entriesMap - Map of client entries
 * @returns {number} - Total locale count
 */
function countTotalLocales(entriesMap) {
  let total = 0;
  for (const locales of entriesMap.values()) {
    total += locales.length;
  }
  return total;
}

module.exports = {
  discoverNewsroomFiles,
  parseNewsroomFile,
  buildClientName,
  extractLanguageCode,
  countTotalLocales
};
