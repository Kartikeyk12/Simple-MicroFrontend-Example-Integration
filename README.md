## Angular Micro‑Frontend POC (Native Federation)

This repository contains a minimal micro‑frontend setup built with Angular 17 and @angular-architects/native-federation. It demonstrates:

- **Shell host** app (`shell-app-0`) loading a remote at runtime
- **Remote MFE** (`form-mfe`) exposing a standalone component
- **Event-based communication** from the MFE to the Shell using a CustomEvent (`formSubmitted`)

### Tech Stack
- **Angular** 17.x (standalone APIs)
- **@angular-architects/native-federation** (Module Federation for Angular with ESM)
- **es-module-shims** for import maps in browsers

### Repository Structure
- `form-mfe/` — Remote micro‑frontend exposing `./Component`
- `shell-app-0/` — Shell/host application consuming the remote

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm 9+ (or compatible package manager)

### Install Dependencies
Run installs in each project folder:

```bash
cd form-mfe && npm install
cd ../shell-app-0 && npm install
```

### Run Locally (Development)
Start the remote first, then the shell:

```bash
# Terminal 1
cd form-mfe
npm start      # serves on http://localhost:4301

# Terminal 2
cd shell-app-0
npm start      # serves on http://localhost:4300
```

Open the shell at `http://localhost:4300`. The shell loads the remote using the federation manifest.

Ports can be adjusted in each app’s `angular.json`:
- `form-mfe`: `architect.serve.options.port` → 4301 (default)
- `shell-app-0`: `architect.serve-original.options.port` → 4300 (default)

### How Federation Is Wired
- The remote `form-mfe` exposes its component via `federation.config.js`:

```12:14:form-mfe/federation.config.js
  exposes: {
    './Component': './src/app/form/form.component.ts',
  },
```

- The shell uses a manifest to locate remotes at runtime:

```1:3:shell-app-0/src/assets/federation.manifest.json
{
    "formMfe": "http://localhost:4301/remoteEntry.json"
}
```

You can reference the remote by its key (e.g., `formMfe`) in your shell code when loading modules via native federation utilities.

### Event‑Based Communication
The MFE dispatches a `formSubmitted` CustomEvent with the submitted data, and the Shell listens for it.

Remote (dispatching):
```26:40:form-mfe/src/app/form/form.component.ts
  onSubmit(): void {
    if (this.contactForm.valid) {
      const formData = this.contactForm.value;
      const event = new CustomEvent('formSubmitted', { 
        detail: formData,
        bubbles: true,
        composed: true 
      });
      window.dispatchEvent(event);
      this.submitted = true;
      // ...
    }
  }
```

Shell (listening):
```16:25:shell-app-0/src/app/app.component.ts
  constructor(private cdr: ChangeDetectorRef, private ngZone: NgZone){
    window.addEventListener('formSubmitted', (event: any) => {
      this.ngZone.run(() => {
        this.receivedData = event.detail;
        this.cdr.detectChanges();
      });
    });
  }
```

### Build
Build each project separately:

```bash
cd form-mfe && npm run build
cd ../shell-app-0 && npm run build
```

Outputs:
- `form-mfe/dist/form-mfe/` (contains `remoteEntry.json`, `importmap.json` and JS chunks)
- `shell-app-0/dist/shell-app-0/`

To preview a production build locally, serve the `dist` folders with any static server (e.g., `npx http-server`), ensuring the shell can reach the remote’s `remoteEntry.json` via the URL configured in the manifest.

### Deployment Notes
- Host the remote’s `dist/form-mfe` assets at a public URL. Ensure `remoteEntry.json` is reachable.
- Update the shell’s `src/assets/federation.manifest.json` to point to the deployed remote URL.
- If shell and remote are on different domains, configure CORS as needed for asset requests.

### Troubleshooting
- **Remote not loading (404 on remoteEntry.json)**: Verify the remote is running/built and the manifest URL is correct.
- **Version conflicts**: This setup shares Angular packages as singletons with strict versions. Align Angular versions across apps.
- **Port already in use**: Change the ports in each app’s `angular.json` or stop the conflicting process.
- **Change detection not updating in shell**: Ensure event handling runs inside `NgZone` (as shown above).

### Useful Scripts
In both `form-mfe` and `shell-app-0`:
- `npm start` — run dev server
- `npm run build` — production build
- `npm run watch` — watch build (development)

### License
MIT


