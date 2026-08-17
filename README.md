## BAT B2C Magento App Builder Archive App - TS/TSX Migration

This package is a TypeScript/TSX migration of the BAT B2C Adobe Commerce / Magento data archiving application.

### What this codebase includes
- Configuration-driven Admin UI converted from `App.jsx` and `MarketConfigForm.jsx` to TSX.
- Config Manager action converted to TypeScript and fixed so local-file logic runs inside `main()`.
- Runtime State based configuration store converted to TypeScript.
- Archive Orchestrator action converted to TypeScript.
- Commerce API adapter layer converted to TypeScript.
- Mock mode for development without Adobe Commerce.
- CSV generation.
- PII masking/tokenization/drop rules.
- Azure Blob archival service.
- Validation and checksum service.
- Reconciliation report generation.
- Optional PaaS purge service.
- SaaS report-only purge behavior.

### Important note
Adobe App Builder still runs on Node.js Runtime. This project uses TypeScript and TSX as source code while preserving Adobe App Builder structure and Runtime `main(params)` pattern.

### Run locally
```bash
npm install
cp .env.dist .env
npm run archive:local
```

### Run UI locally
```bash
cd web-src
npm install
npm run dev
```

### Build UI
```bash
cd web-src
npm run build
```

### Important environment values
```bash
CONFIG_SOURCE=file
USE_MOCK_COMMERCE=true
LOCAL_ARCHIVE_MODE=true
DRY_RUN=true
PURGE_ENABLED=false
AZURE_STORAGE_CONNECTION_STRING=
```

### For real Azure upload
```bash
DRY_RUN=false
LOCAL_ARCHIVE_MODE=false
AZURE_STORAGE_CONNECTION_STRING=<connection-string>
```

### For real Commerce calls
```bash
USE_MOCK_COMMERCE=false
COMMERCE_TOKEN_CEN_DE=<bearer-token>
```

### Notes
- Do not store real tokens in UI fields.
- Use token environment variable names in configuration.
- Keep actual tokens as secure runtime/action inputs or secrets.
- SaaS source purge is treated as report-only unless an approved API is available.
- PaaS purge calls the configured custom purge endpoint only after validation succeeds.
