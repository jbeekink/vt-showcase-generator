# VT Showcase Generator

A modular, standalone tool for generating visual showcases of VT templates with robust retry logic and error tracking.

## Features

- 📸 **Automated Screenshot Generation** with Puppeteer
- 🔄 **Retry Logic** with exponential backoff (3 retries, 2s base delay)
- ⚡ **Smart Caching** - reuses existing thumbnails
- 🎯 **Error Categorization** - distinguishes between 4xx, 5xx, timeouts, and network errors
- 📊 **Statistics Dashboard** - tracks live, preview, and error states
- 🎨 **SCSS Compilation** - automated CSS generation
- 🔍 **Modular Architecture** - clean separation of concerns

## Installation

```bash
cd vt-showcase-generator
yarn install
# or
npm install
```

## Usage

### Basic Usage

```bash
# From vt-showcase-generator directory
yarn start --path ../templates-vt/

# Or using npm
npm start -- --path ../templates-vt/
```

### Using Shortcuts

```bash
# Shortcut defined in package.json
yarn showcase
```

### CLI Flags

- `--path <dir>` - Path to templates directory (default: `.`)
- `--fromscript` - Skip interactive prompts (auto-answer yes to thumbnail generation)
- `--skip-css-build` - Skip SCSS compilation (faster for CSS-only changes)

### Examples

```bash
# Generate with prompts
yarn start --path ../templates-vt/

# Skip prompts, generate everything
yarn start --path ../templates-vt/ --fromscript

# Skip CSS build for faster iteration
yarn start --path ../templates-vt/ --fromscript --skip-css-build

# From template-resources root (using old script)
cd ..
yarn showcase templates-vt/
```

## Project Structure

```
vt-showcase-generator/
├── package.json
├── README.md
└── src/
    ├── index.js                 # Main entry point
    ├── config/
    │   └── showcase-config.js   # Centralized configuration
    ├── utils/
    │   └── retry-utils.js       # Retry logic with backoff
    ├── validators/
    │   └── url-validator.js     # URL validation & categorization
    ├── services/
    │   ├── file-discovery.js    # Template file scanning
    │   ├── screenshot-service.js # Screenshot generation w/ retry
    │   └── scss-compiler.js     # SCSS compilation
    ├── processors/
    │   └── data-processor.js    # Statistics & grouping
    └── generators/
        └── html-generator.js    # HTML generation
```

## Output

Generates showcase in `../vt-showcase/`:

```
template-resources/
└── _vt-showcase/
    ├── index.html          # Main showcase page
    ├── css/
    │   └── showcase.css    # Compiled styles
    ├── scss/               # Source SCSS files
    └── thumbnails/         # Screenshot cache
```

## Configuration

### Timeouts

- **Page timeout**: 45 seconds (increased from 30s)
- **Cluster timeout**: 60 seconds
- **Retry attempts**: 3 with exponential backoff (2s, 4s, 8s)

### Retry Logic

Automatically retries on:
- `TIMEOUT` - Request took longer than 45s
- `NO_RESPONSE` - No server response
- `5xx errors` - Server-side errors (500, 502, 503, 504)
- `ECONNREFUSED` / `ENOTFOUND` - Network errors

Does **not** retry on:
- `4xx errors` - Client errors (404, 403, etc.)
- `INVALID_URL` - Malformed URLs

## How It Fixes Inconsistent Errors

The previous script had non-deterministic error reporting because:
1. **Single attempt** - one timeout = permanent failure
2. **30s timeout** - borderline for slow sites
3. **No retry logic** - transient network issues caused failures

This version:
1. **3 retry attempts** with exponential backoff
2. **45s timeout** per attempt (more lenient)
3. **Smart categorization** - retries only when appropriate
4. **Deterministic results** - same sites produce consistent errors

## Development

### Adding New Modules

```javascript
// 1. Create module in appropriate directory
// src/services/new-service.js

// 2. Export functions
module.exports = { myFunction };

// 3. Import in index.js
const { myFunction } = require('./services/new-service');
```

### Modifying Configuration

Edit `src/config/showcase-config.js`:

```javascript
const SCREENSHOT_CONFIG = {
  page: {
    timeout: 45000, // Adjust timeout
  },
  retry: {
    maxRetries: 3,     // Adjust retry count
    baseDelay: 2000,   // Adjust delay
  }
};
```

## Migrating from Old Script

The old `node-scripts/generate-vt-showcase.js` still works, but the new structure offers:
- Better maintainability (10 focused modules vs 1 monolith)
- Robust retry logic
- Clearer error handling
- Easier testing
- Independent project structure

To migrate your workflow:

```bash
# Old way (still works)
cd template-resources
yarn showcase templates-vt/

# New way
cd vt-showcase-generator
yarn showcase
```

## Troubleshooting

### "No newsroom files found"

Check your `--path` argument points to the templates directory:

```bash
yarn start --path ../templates-vt/
```

### CSS not compiling

Ensure SCSS files exist in `../vt-showcase/scss/` or use `--skip-css-build`:

```bash
yarn start --path ../templates-vt/ --skip-css-build
```

### Puppeteer install issues

```bash
# Clear cache and reinstall
rm -rf node_modules
yarn install
```

## License

ISC
