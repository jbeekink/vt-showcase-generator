// ============================================================================
// VT SHOWCASE GENERATOR - MAIN ENTRY POINT
// Modular showcase generator with robust retry logic
// ============================================================================

const { exec } = require('child_process');

// Import configuration
const { initConfig } = require('./config/showcase-config');

// Import services
const { discoverNewsroomFiles } = require('./services/file-discovery');
const { generateScreenshots } = require('./services/screenshot-service');
const { initializeDirectories, compileScss, writeHtmlFile } = require('./services/scss-compiler');

// Import validators
const { validateUrls } = require('./validators/url-validator');

// Import processors
const { calculateStatistics, groupClientsByLetter } = require('./processors/data-processor');

// Import generators
const { generateErrorSection, generateClientCards, generateIndexHtml } = require('./generators/html-generator');

/**
 * Open generated HTML in browser
 */
function openInBrowser(filePath) {
  const openCommand = process.platform === 'darwin' ? 'open' :
    process.platform === 'win32' ? 'start' : 'xdg-open';
  exec(`${openCommand} "${filePath}"`, (err) => {
    if (err) console.error('❌ Failed to open the showcase in browser:', err);
    else console.log('🌐 Opened VT Showcase in default browser.');
  });
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================
(async () => {
  try {
    // Initialize configuration
    const config = initConfig();
    const { paths } = config;

    // Initialize directories and compile SCSS
    initializeDirectories(paths);
    compileScss(paths, config.skipCssBuild);

    // Discover and parse files
    const entriesMap = await discoverNewsroomFiles(
      config.paths.rootDir,
      config.fileDiscovery
    );
    const errorEntries = validateUrls(entriesMap);

    // Generate screenshots
    await generateScreenshots(
      entriesMap,
      errorEntries,
      config.screenshot,
      paths,
      config.generateThumbnails,
      config.refreshThumbnails
    );

    // Process data
    const stats = calculateStatistics(entriesMap, errorEntries);
    const { groupedClients, errorClients, sortedLetters } = groupClientsByLetter(entriesMap, errorEntries);

    // Generate HTML
    const errorSectionHtml = generateErrorSection(errorClients, paths.thumbnailDir, paths.absThumbnailDir);
    const clientCardsHtml = generateClientCards(groupedClients, sortedLetters, paths.thumbnailDir, paths.absThumbnailDir);
    const htmlContent = generateIndexHtml(stats, sortedLetters, errorSectionHtml, clientCardsHtml);

    // Write and open
    const outputPath = writeHtmlFile(htmlContent, paths);
    openInBrowser(outputPath);

  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
})();
