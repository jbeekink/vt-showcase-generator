# VT Showcase Generator - Standalone Project

## ✅ Extraction Complete

The VT Showcase Generator has been successfully extracted into its own standalone project folder with complete modularity and the ability to read from the template-resources directory.

## 📁 Project Structure

```
template-resources/
├── vt-showcase-generator/          # 🆕 Standalone project
│   ├── package.json                # Independent dependencies
│   ├── README.md                   # Full documentation
│   ├── .gitignore
│   └── src/
│       ├── index.js                # Main entry point
│       ├── config/
│       │   └── showcase-config.js  # Centralized configuration
│       ├── utils/
│       │   └── retry-utils.js      # Retry logic with backoff
│       ├── validators/
│       │   └── url-validator.js    # URL validation
│       ├── services/
│       │   ├── file-discovery.js   # Template scanning
│       │   ├── screenshot-service.js # Screenshots w/ retry
│       │   └── scss-compiler.js    # SCSS compilation
│       ├── processors/
│       │   └── data-processor.js   # Statistics & grouping
│       └── generators/
│           └── html-generator.js   # HTML generation
│
├── templates-vt/                   # Source templates (reads from here)
├── _vt-showcase/                   # Output (generates here)
│   ├── index.html
│   ├── css/
│   ├── scss/
│   └── thumbnails/
│
├── node-scripts/                   # Original scripts
│   ├── generate-vt-showcase.js     # Old monolithic version (still works)
│   ├── config/                     # 🆕 Modular code (can be removed)
│   ├── utils/                      # 🆕 Modular code (can be removed)
│   └── ...
│
└── package.json                    # Updated to use new project
```

## 🚀 Usage

### From Template Resources Root

```bash
# New modular version (recommended)
yarn showcase templates-vt/

# Old monolithic version (fallback)
yarn showcase:old templates-vt/
```

### From Standalone Project

```bash
cd vt-showcase-generator

# Install dependencies (first time only)
yarn install

# Run with various options
yarn showcase                                      # Shortcut
yarn start --path ../templates-vt/                 # Full control
yarn start --path ../templates-vt/ --skip-css-build # Skip CSS
```

## 🎯 Key Features

### Standalone Benefits
✅ **Independent Dependencies** - Own package.json, no conflicts
✅ **Modular Architecture** - 10 focused modules vs 1 monolith
✅ **Easy Testing** - Each module can be tested independently
✅ **Clear Documentation** - Dedicated README with examples
✅ **Version Control** - Can be versioned separately

### Functional Improvements
🔄 **Retry Logic** - 3 attempts with exponential backoff (2s, 4s, 8s)
⏱️ **Increased Timeouts** - 45s page timeout (was 30s)
🎯 **Smart Error Handling** - Retries 5xx, doesn't retry 4xx
📊 **Consistent Results** - Same sites produce same errors across runs

## 🔗 How It Reads Template Resources

The standalone project maintains access to template-resources via relative paths:

```javascript
// In src/config/showcase-config.js
const templateResourcesRoot = path.resolve(__dirname, '..', '..', '..');
// Resolves to: vt-showcase-generator/src/config -> src -> vt-showcase-generator -> template-resources
```

This allows:
- ✅ Reading templates from `../templates-vt/`
- ✅ Reading SCSS from `../_vt-showcase/scss/`
- ✅ Writing output to `../_vt-showcase/`
- ✅ Caching thumbnails in `../_vt-showcase/thumbnails/`

## 🧹 Cleanup Options

You can now optionally remove the duplicated modular code from `node-scripts/`:

```bash
# Optional: Remove new modular folders (keep old monolithic script)
rm -rf node-scripts/config/
rm -rf node-scripts/utils/
rm -rf node-scripts/validators/
rm -rf node-scripts/services/
rm -rf node-scripts/processors/
rm -rf node-scripts/generators/

# Keep node-scripts/generate-vt-showcase.js as backup if desired
```

Or keep both versions for gradual migration:
- **New**: `yarn showcase` → uses standalone project
- **Old**: `yarn showcase:old` → uses monolithic script

## 📊 Comparison

| Aspect | Old (Monolithic) | New (Standalone) |
|--------|-----------------|------------------|
| **File Count** | 1 file (455 lines) | 10 modules (clean separation) |
| **Dependencies** | Shared with parent | Independent |
| **Retry Logic** | ❌ None | ✅ 3 retries w/ backoff |
| **Timeouts** | 30s fixed | 45s configurable |
| **Error Handling** | Basic | Advanced categorization |
| **Testability** | Difficult | Easy (per module) |
| **Documentation** | Comments only | Full README |
| **Maintainability** | Complex | Simple |

## 🎓 Migration Guide

### For Developers

**Before:**
```bash
cd template-resources
node node-scripts/generate-vt-showcase.js --path templates-vt/
```

**After:**
```bash
# Option 1: From template-resources root
cd template-resources
yarn showcase templates-vt/

# Option 2: From standalone project
cd template-resources/vt-showcase-generator
yarn showcase
```

### For CI/CD

Update your scripts in `.github/workflows/` or Jenkins:

```yaml
# Before
- run: yarn showcase templates-vt/

# After (same command, different implementation)
- run: yarn showcase templates-vt/
```

No changes needed! The `yarn showcase` command has been updated to use the new project.

## 🐛 Troubleshooting

### "Cannot find module"
```bash
cd vt-showcase-generator
yarn install
```

### Output in wrong location
The standalone project always outputs to `../vt-showcase/` relative to its location.
This ensures consistency whether run from template-resources root or the standalone folder.

### Old script still running
Check `package.json`:
```json
"showcase": "cd vt-showcase-generator && node src/index.js --fromscript --path ../templates-vt/"
```

## 📝 Next Steps

1. ✅ Standalone project created and working
2. ✅ Dependencies installed
3. ✅ Paths configured correctly
4. ✅ Output generates in correct location
5. ⏭️ Optional: Remove old modular code from `node-scripts/`
6. ⏭️ Optional: Remove old monolithic script from `node-scripts/generate-vt-showcase.js`
7. ⏭️ Update team documentation

## 🎉 Summary

The VT Showcase Generator is now a fully independent, modular project that:
- Lives in its own directory
- Has its own dependencies
- Can read from template-resources
- Generates output in the expected location
- Provides robust retry logic
- Fixes the inconsistent error reporting issue

All while maintaining backward compatibility with existing workflows!
