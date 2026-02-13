// ============================================================================
// DATA PROCESSOR
// Process and group client data for HTML generation
// ============================================================================

const { isValidUrl } = require('../validators/url-validator');

/**
 * Calculate statistics from entries and errors
 *
 * @param {Map} entriesMap - Map of client entries
 * @param {Map} errorEntries - Map of error entries
 * @returns {Object} - Statistics object
 */
function calculateStatistics(entriesMap, errorEntries) {
  return {
    totalTemplates: entriesMap.size,
    totalErrors: errorEntries.size,
    totalLive: countLiveTemplates(entriesMap),
    totalPreview: countPreviewTemplates(entriesMap)
  };
}

/**
 * Count templates with live (non-preview) URLs
 *
 * @param {Map} entriesMap - Map of client entries
 * @returns {number} - Count of live templates
 */
function countLiveTemplates(entriesMap) {
  return Array.from(entriesMap.values()).filter(locales =>
    locales.some(({ newsroomUrl }) =>
      isValidUrl(newsroomUrl) && !newsroomUrl.includes('preview')
    )
  ).length;
}

/**
 * Count templates with preview URLs
 *
 * @param {Map} entriesMap - Map of client entries
 * @returns {number} - Count of preview templates
 */
function countPreviewTemplates(entriesMap) {
  return Array.from(entriesMap.values()).filter(locales =>
    locales.some(({ newsroomUrl }) =>
      isValidUrl(newsroomUrl) && newsroomUrl.includes('preview')
    )
  ).length;
}

/**
 * Group clients alphabetically and separate error clients
 *
 * @param {Map} entriesMap - Map of client entries
 * @param {Map} errorEntries - Map of error entries
 * @returns {Object} - Grouped clients, error clients, and sorted letters
 */
function groupClientsByLetter(entriesMap, errorEntries) {
  const groupedClients = {};
  const errorClients = [];

  for (const [finalClient, locales] of entriesMap.entries()) {
    const firstChar = finalClient.charAt(0).toUpperCase();

    if (errorEntries.has(finalClient)) {
      errorClients.push({
        finalClient,
        locales,
        errors: errorEntries.get(finalClient)
      });
    } else {
      if (!groupedClients[firstChar]) {
        groupedClients[firstChar] = [];
      }
      groupedClients[firstChar].push({ finalClient, locales });
    }
  }

  // Sort groups & clients inside them
  const sortedLetters = Object.keys(groupedClients).sort();
  sortedLetters.forEach((letter) => {
    groupedClients[letter].sort((a, b) =>
      a.finalClient.localeCompare(b.finalClient)
    );
  });

  return { groupedClients, errorClients, sortedLetters };
}

/**
 * Sort clients alphabetically within a group
 *
 * @param {Array} clients - Array of client objects
 * @returns {Array} - Sorted array
 */
function sortClients(clients) {
  return clients.sort((a, b) =>
    a.finalClient.localeCompare(b.finalClient)
  );
}

module.exports = {
  calculateStatistics,
  countLiveTemplates,
  countPreviewTemplates,
  groupClientsByLetter,
  sortClients
};
