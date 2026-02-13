// ============================================================================
// SCSS COMPILER SERVICE
// Compile SCSS to CSS for the showcase
// ============================================================================

const fs = require('fs');
const path = require('path');

/**
 * Initialize required directories
 *
 * @param {Object} paths - Paths configuration
 */
function initializeDirectories(paths) {
  fs.mkdirSync(paths.absThumbnailDir, { recursive: true });
  fs.mkdirSync(paths.absCssDir, { recursive: true });
  fs.mkdirSync(paths.absScssDir, { recursive: true });
}

/**
 * Compile SCSS to CSS
 *
 * @param {Object} paths - Paths configuration
 * @param {boolean} skipCssBuild - Whether to skip CSS build
 */
function compileScss(paths, skipCssBuild = false) {
  if (skipCssBuild) {
    console.log('⏭️ Skipping CSS build (--skip-css-build flag detected)');
    return;
  }

  console.log('🎨 Compiling SCSS...');

  try {
    const sassCompiler = require('sass');
    const scssMainFile = path.join(paths.scssSourceDir, 'showcase.scss');

    if (fs.existsSync(scssMainFile)) {
      const result = sassCompiler.compile(scssMainFile, { style: 'compressed' });
      fs.mkdirSync(paths.cssOutputDir, { recursive: true });
      fs.writeFileSync(
        path.join(paths.cssOutputDir, 'showcase.css'),
        result.css
      );
      console.log('✅ SCSS compiled successfully');
    } else {
      console.log('⚠️ SCSS file not found at:', scssMainFile);
    }
  } catch (err) {
    console.warn('⚠️ SCSS compilation failed:', err.message);
  }
}

/**
 * Write HTML file to disk
 *
 * @param {string} htmlContent - HTML content to write
 * @param {Object} paths - Paths configuration
 * @returns {string} - Path to written file
 */
function writeHtmlFile(htmlContent, paths) {
  const htmlOutputPath = path.join(paths.showcaseOutputDir, 'index.html');
  fs.mkdirSync(path.dirname(htmlOutputPath), { recursive: true });
  fs.writeFileSync(htmlOutputPath, htmlContent);
  console.log(`✅ VT Showcase generated: ${htmlOutputPath}`);
  return htmlOutputPath;
}

module.exports = {
  initializeDirectories,
  compileScss,
  writeHtmlFile
};
