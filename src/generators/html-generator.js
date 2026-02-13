// ============================================================================
// HTML GENERATOR
// Generate HTML content for the showcase
// ============================================================================

const fs = require('fs');
const path = require('path');
const { isValidUrl, getUrlStatus } = require('../validators/url-validator');

/**
 * Generate error section HTML
 *
 * @param {Array} errorClients - Array of clients with errors
 * @param {string} thumbnailDir - Thumbnail directory path
 * @param {string} absThumbnailDir - Absolute thumbnail directory path
 * @returns {string} - HTML string
 */
function generateErrorSection(errorClients, thumbnailDir, absThumbnailDir) {
  if (errorClients.length === 0) return '';

  let html = `
    <details class="error-section" open>
        <summary>
            <h2 class="section-divider">⚠️ Templates with Errors (${errorClients.length})</h2>
        </summary>
        <div class="grid">`;

  for (const { finalClient, locales, errors } of errorClients) {
    const screenshotPath = path.join(thumbnailDir, `${finalClient}.png`);
    const absoluteScreenshotPath = path.join(absThumbnailDir, `${finalClient}.png`);
    const hasScreenshot = fs.existsSync(absoluteScreenshotPath);
    const errorTypes = [...new Set(errors.map(e => e.status))].join(', ');

    const labelsHTML = locales
      .map(({ langCode, newsroomUrl }) => {
        const errorInfo = errors.find(e => e.url === newsroomUrl);
        const statusClass = 'error';
        const statusLabel = errorInfo ? errorInfo.status : 'Error';
        return `<a href="${newsroomUrl}" target="_blank" class="lang-badge ${statusClass}" title="${statusLabel}">${langCode}</a>`;
      })
      .join(' ');

    html += `
        <div class="card error-card">
            <div class="error-overlay" title="Error: ${errorTypes}">
                ${hasScreenshot ? `<img src="${screenshotPath}" alt="Screenshot of ${finalClient}">` : ''}
            </div>
            <h3>${formatClientName(finalClient)}</h3>
            <p class="error-info">Errors: ${errorTypes}</p>
            <p>${labelsHTML}</p>
        </div>`;
  }

  html += `
        </div>
    </details>`;

  return html;
}

/**
 * Generate client cards HTML
 *
 * @param {Object} groupedClients - Clients grouped by letter
 * @param {Array} sortedLetters - Sorted array of letters
 * @param {string} thumbnailDir - Thumbnail directory path
 * @param {string} absThumbnailDir - Absolute thumbnail directory path
 * @returns {string} - HTML string
 */
function generateClientCards(groupedClients, sortedLetters, thumbnailDir, absThumbnailDir) {
  let html = '';

  for (const letter of sortedLetters) {
    html += `<h2 id="section-${letter}" class="section-divider">📁 ${letter}</h2><div class="grid">`;

    for (const { finalClient, locales } of groupedClients[letter]) {
      const screenshotPath = path.join(thumbnailDir, `${finalClient}.png`);
      const absoluteScreenshotPath = path.join(absThumbnailDir, `${finalClient}.png`);
      const hasScreenshot = fs.existsSync(absoluteScreenshotPath);
      const firstLocale = locales.find(({ newsroomUrl }) => isValidUrl(newsroomUrl));
      const mainUrl = firstLocale ? firstLocale.newsroomUrl : '#';

      const labelsHTML = locales
        .map(({ langCode, newsroomUrl }) => {
          const status = getUrlStatus(newsroomUrl);
          const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

          return `<a href="${newsroomUrl}" target="_blank" class="lang-badge ${status}" title="${statusLabel}: ${newsroomUrl}">${langCode}</a>`;
        })
        .join(' ');

      html += `
      <div class="card">
        <a href="${mainUrl}" target="_blank" ${mainUrl === '#' ? 'onclick="return false;"' : ''}>
          ${hasScreenshot ? `<img src="${screenshotPath}" alt="Screenshot of ${finalClient}">` : ''}
          <h3>${formatClientName(finalClient)}</h3>
          <p>${labelsHTML}</p>
        </a>
      </div>
    `;
    }

    html += '</div>';
  }

  return html;
}

/**
 * Generate complete index.html content
 *
 * @param {Object} stats - Statistics object
 * @param {Array} sortedLetters - Sorted array of letters
 * @param {string} clientCardsHtml - Client cards HTML
 * @param {string} errorSectionHtml - Error section HTML
 * @returns {string} - Complete HTML string
 */
function generateIndexHtml(stats, sortedLetters, clientCardsHtml, errorSectionHtml) {
  const indexNav = sortedLetters
    .map((letter) => `<a href="#section-${letter}" class="index-link">${letter}</a>`)
    .join(' ');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VT Showcase</title>
  <link rel="stylesheet" href="css/showcase.css" />
</head>
<body>
  <h1>VT Showcase</h1>
  <div class="stats">
    <span class="stat-item">📊 Total: <strong>${stats.totalTemplates}</strong></span>
    <span class="stat-item">✅ Live: <strong>${stats.totalLive}</strong></span>
    <span class="stat-item">🔶 Preview: <strong>${stats.totalPreview}</strong></span>
    <span class="stat-item">⚠️ Errors: <strong>${stats.totalErrors}</strong></span>
  </div>
  <div class="index">
    <strong>Jump to:</strong> ${indexNav}
  </div>
  ${errorSectionHtml}
  ${clientCardsHtml}
</body>
</html>
`;
}

/**
 * Format client name for display
 *
 * @param {string} clientName - Client name with __ separator
 * @returns {string} - Formatted name
 */
function formatClientName(clientName) {
  return clientName
    .replace(/__/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

module.exports = {
  generateErrorSection,
  generateClientCards,
  generateIndexHtml,
  formatClientName
};
