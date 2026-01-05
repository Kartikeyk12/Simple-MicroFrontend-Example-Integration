# Angular Micro-Frontend POC (Native Federation) 🚧

**Status:** Work in Progress (Active POC)

This repository is intentionally evolving. Patterns, APIs, and integration approaches are being validated incrementally.

## Overview

This repository contains a proof-of-concept micro-frontend architecture built with **Angular 17** using `@angular-architects/native-federation` (ESM-based Module Federation).

The primary goal of this POC is to explore real-world micro-frontend integration patterns in Angular beyond basic remote loading — focusing on communication, contracts, and shared responsibilities between a shell and remotes.

## What's Implemented

### ✅ Current Capabilities

- **Shell / Host application**
  - Dynamically loads remote MFEs at runtime
  - Resolves remotes via a federation manifest

- **Remote MFE**
  - Exposes a standalone Angular component
  - Emits business events to the shell

- **Loose Coupling**
  - No compile-time imports between shell and remote
  - Communication via browser-native mechanisms

## 🚧 In Progress / Planned Work

The following items are actively being explored and are not finalized yet:

### 1️⃣ Common Service Sharing (WIP)

Investigating safe patterns for sharing:

- Authentication / user context
- App-level configuration
- Feature flags or global state

**Key concerns:**

- Singleton guarantees
- Version compatibility
- Avoiding hidden runtime coupling

### 2️⃣ Parent → Child (Shell → Remote) Deep Integration (WIP)

Moving beyond event-only communication:

- Explicit inputs from Shell to Remote
- Controlled lifecycle hooks
- Clear ownership boundaries

**Goal:** Enable composition, not tight coupling.

### 3️⃣ Stronger Integration Contracts (Planned)

- Typed event payloads
- Clear public APIs for remotes
- Reduced reliance on global window events

## Tech Stack

- **Angular 17.x** (Standalone APIs)
- **@angular-architects/native-federation**
- Native ESM federation (no webpack runtime)
- **es-module-shims**
- Import map support for modern browsers

## Repository Structure

```
form-mfe/        → Remote micro-frontend (exposes a component)
shell-app-0/    → Shell / host application
```

## Prerequisites

- **Node.js 18+** (LTS recommended)
- **npm 9+** (or compatible package manager)

## Installation

Install dependencies separately for each project:

```bash
cd form-mfe && npm install
cd ../shell-app-0 && npm install
```

## Running Locally (Development)

Start the remote first, then the shell:

```bash
# Terminal 1
cd form-mfe
npm start      # http://localhost:4301

# Terminal 2
cd shell-app-0
npm start      # http://localhost:4300
```

Open the shell application:

👉 **http://localhost:4300**

The shell dynamically loads the remote using the federation manifest.

## Port Configuration

Ports can be adjusted in `angular.json`:

- **Remote (form-mfe)**
  - `architect.serve.options.port` → `4301`

- **Shell (shell-app-0)**
  - `architect.serve-original.options.port` → `4300`

## Federation Setup

### Remote Exposure

```javascript
// form-mfe/federation.config.js
exposes: {
  './Component': './src/app/form/form.component.ts',
}
```

### Runtime Manifest (Shell)

```json
// shell-app-0/src/assets/federation.manifest.json
{
  "formMfe": "http://localhost:4301/remoteEntry.json"
}
```

The shell resolves remotes by key, allowing environment-specific URLs without rebuilding.

## Communication Pattern (Current)

### Remote → Shell (Event-Based)

Remote dispatches a business event:

```typescript
window.dispatchEvent(
  new CustomEvent('formSubmitted', {
    detail: formData,
    bubbles: true,
    composed: true
  })
);
```

Shell listens and re-enters Angular zone:

```typescript
window.addEventListener('formSubmitted', (event: any) => {
  this.ngZone.run(() => {
    this.receivedData = event.detail;
    this.cdr.detectChanges();
  });
});
```

⚠️ **This approach is intentionally simple and expected to evolve as stronger contracts are introduced.**

## Build

Build each project independently:

```bash
cd form-mfe && npm run build
cd ../shell-app-0 && npm run build
```

### Output

- **form-mfe/dist/form-mfe/**
  - `remoteEntry.json`
  - `importmap.json`
  - JS chunks

- **shell-app-0/dist/shell-app-0/**
  - Shell application bundle

## Production Preview

You can serve the build artifacts using any static server:

```bash
npx http-server dist/
```

**Ensure:**

- The shell can reach the remote's `remoteEntry.json`
- Manifest URLs match the deployed environment

## Deployment Notes

- Host remote assets (`form-mfe/dist/form-mfe`) publicly
- Update `federation.manifest.json` in the shell
- Configure CORS if shell and remote are on different domains

## Troubleshooting

### Remote not loading (404 on remoteEntry.json)

- Verify remote is running or deployed
- Check manifest URL

### Angular version conflicts

- Align Angular versions across shell and remotes

### Change detection not updating

- Ensure event handling runs inside `NgZone`

### Port already in use

- Update ports in `angular.json`

## Important Notes

- ⚠️ **This is not production-ready**
- APIs and patterns may change
- The focus is on learning, trade-offs, and architecture clarity

## License

MIT
