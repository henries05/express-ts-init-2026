# Express + Typescript Modern Generators

A collection of scripts to scaffold modern (2025/2026 standards) Express.js + TypeScript projects instantly. These generators use `tsx` for execution and support native ESM & NodeNext.

## Repository Content

| Script | Purpose | Best For |
| :--- | :--- | :--- |
| `init.ts` | **Educational / Tutorial** <br> Generates a project with detailed comments explaining MVC concepts. | Teaching, Learning, Beginners |
| `init-pro.ts` | **Industrial / Production-Ready** <br> Generates a scalable Clean Architecture structure with security headers, config management, and no noise. | Professional Projects, Startups, Production |

## Prerequisites

- Node.js >= 20
- npm or yarn

## Usage

You can run these scripts directly using `npx` (no installation required).

### 1. Standard / Educational Scaffold

Generates a simple project with inline explanations.

```bash
# Basic usage
npx tsx init.ts my-learning-app

# Auto install dependencies
npx tsx init.ts my-learning-app --install
```

### 2. Professional / Industrial Scaffold

Generates a robust, feature-sliced architecture (Clean Architecture) ready for scaling.

```bash
# Basic usage
npx tsx init-pro.ts my-startup-api

# Auto install dependencies
npx tsx init-pro.ts my-startup-api --install
```

## Generated Stack (Both)

- **Runtime**: Node.js (CommonJS replaced by Native ESM)
- **Framework**: Express 5 (Native Async support)
- **Language**: TypeScript 5.7+ (NodeNext Module Resolution)
- **Dev Tooling**: `tsx` (High performance TypeScript execution)

## Industrial Version Features (`init-pro.ts`)

- **Security First**: `helmet` & `cors` pre-configured.
- **Config Management**: Centralized `src/config` loading `dotenv`.
- **Feature-Based Architecture**: Modular folder structure (`api/v1/feature-name`).
- **Standardized Errors**: Global Error Handler & 404 middleware using `http-status-codes`.
