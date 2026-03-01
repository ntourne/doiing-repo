# Monorepo

A pnpm + TypeScript monorepo setup with separate directories for applications and shared packages.

## Structure

```
.
├── apps/               # Deployable applications
│   └── example-app/    # Example application (replace with your apps)
├── packages/           # Shared libraries and packages
│   └── utils/          # Shared utilities
├── package.json        # Root package.json
├── pnpm-workspace.yaml # pnpm workspace configuration (includes apps/* and packages/*)
├── tsconfig.json       # Root TypeScript configuration
└── tsconfig.base.json  # Base TypeScript configuration
```

## Philosophy

- **`apps/`**: Contains deployable applications (Next.js app, CLI tools, etc.)
  - Each app is a standalone package that can be deployed independently
  - Apps typically depend on shared packages
  - Apps are not meant to be imported by other packages

- **`packages/`**: Contains shared libraries and packages
  - Reusable code shared between apps
  - Can be imported by apps or other packages
  - Should be focused and have clear responsibilities

## Getting Started

### Install dependencies

```bash
pnpm install
```

### Build all packages and apps

```bash
pnpm build
```

### Run the example app

```bash
# Build first
pnpm build

# Run the app
pnpm --filter example-app start
```

## Development

### Build in watch mode

```bash
pnpm dev
```

### Clean build artifacts

```bash
pnpm clean
```

### Run a specific app or package

```bash
# Run a command in a specific app
pnpm --filter <app-name> <command>

# Example: start the web app
pnpm --filter web dev

# Example: run the CLI
pnpm --filter cli start
```

## Adding New Apps

### Next.js App

1. Create directory: `apps/web/`
2. Initialize Next.js:
   ```bash
   cd apps/web
   pnpm create next-app@latest . --typescript --tailwind --app
   ```
3. Add dependencies to shared packages in `package.json`:
   ```json
   {
     "dependencies": {
       "@monorepo/utils": "workspace:*"
     }
   }
   ```

### CLI Tool

1. Create directory: `apps/cli/`
2. Add `package.json`:
   ```json
   {
     "name": "cli",
     "version": "1.0.0",
     "type": "module",
     "bin": {
       "my-cli": "./dist/index.js"
     },
     "scripts": {
       "build": "tsc",
       "dev": "tsc --watch",
       "start": "node dist/index.js"
     },
     "dependencies": {
       "@monorepo/utils": "workspace:*"
     },
     "devDependencies": {
       "typescript": "^5.3.3",
       "@types/node": "^20.0.0"
     }
   }
   ```
3. Add `tsconfig.json` extending base config
4. Create `src/index.ts` with your CLI code

## Adding Shared Packages

1. Create a new directory in `packages/`
2. Add a `package.json` with the package name (use `@monorepo/` prefix):
   ```json
   {
     "name": "@monorepo/my-package",
     "version": "1.0.0",
     "type": "module",
     "main": "./dist/index.js",
     "types": "./dist/index.d.ts"
   }
   ```
3. Add a `tsconfig.json` that extends `../../tsconfig.base.json`
4. Create a `src/` directory with your TypeScript code

### Common shared packages

- `@monorepo/core` - Core business logic
- `@monorepo/utils` - Utility functions
- `@monorepo/types` - Shared TypeScript types
- `@monorepo/config` - Shared configuration
- `@monorepo/ui` - Shared UI components (for web apps)

## Inter-package Dependencies

To use one package in another:
1. Add it as a dependency in `package.json`: `"@monorepo/package-name": "workspace:*"`
2. Add a TypeScript reference in `tsconfig.json` (optional, for better IDE support):
   ```json
   {
     "references": [
       { "path": "../../packages/package-name" }
     ]
   }
   ```
3. Import and use it in your code:
   ```typescript
   import { something } from '@monorepo/package-name';
   ```
