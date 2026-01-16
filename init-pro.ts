#!/usr/bin/env node

/**
 * Industrial Basic Express + TypeScript Scaffold
 * Specification:
 * - Express 5 (Native Async)
 * - TypeScript ESM (NodeNext)
 * - Clean Architecture (Feature-based)
 * - Production-ready structure
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const args = process.argv.slice(2);
const projectName = args.find((a) => !a.startsWith("--"));
const shouldInstall = args.includes("--install");

if (!projectName) {
    console.error("Usage: node init-pro.js <project-name> [--install]");
    process.exit(1);
}

if (projectName.match(/[\\/]/) || projectName === ".." || projectName.trim() !== projectName) {
    console.error("Invalid project name.");
    process.exit(1);
}

const projectPath = path.join(process.cwd(), projectName);

if (fs.existsSync(projectPath)) {
    console.error(`Error: Directory "${projectName}" already exists.`);
    process.exit(1);
}

const createFile = (filePath, content) => {
    const absolutePath = path.join(projectPath, filePath);
    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, content.trim() + "\n", "utf8");
};

console.log(`Initializing project: ${projectName}...`);
fs.mkdirSync(projectPath, { recursive: true });

// -----------------------------------------------------------------------------
// Configuration & Root Files
// -----------------------------------------------------------------------------

const packageJson = {
    name: projectName,
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
        dev: "tsx watch src/server.ts",
        build: "tsc",
        start: "node dist/server.js",
        lint: "eslint src/**/*.ts",
        format: "prettier --write ."
    },
    dependencies: {
        express: "^5.1.0",
        helmet: "^8.0.0",
        cors: "^2.8.5",
        "http-status-codes": "^2.3.0",
        dotenv: "^16.4.0"
    },
    devDependencies: {
        typescript: "^5.7.0",
        tsx: "^4.19.0",
        "@types/node": "^22.10.0",
        "@types/express": "^5.0.0",
        "@types/cors": "^2.8.17",
        eslint: "^9.0.0",
        prettier: "^3.0.0"
    }
};

const tsconfigJson = {
    compilerOptions: {
        target: "ES2022",
        lib: ["ES2022"],
        module: "NodeNext",
        moduleResolution: "NodeNext",
        rootDir: "src",
        outDir: "dist",
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        resolveJsonModule: true
    },
    include: ["src/**/*"],
    exclude: ["node_modules", "dist"]
};

const gitignore = `
node_modules
dist
.env
.DS_Store
coverage
`;

const envExample = `
PORT=3000
NODE_ENV=development
cors_ORIGIN=*
`;

// -----------------------------------------------------------------------------
// Source Code
// -----------------------------------------------------------------------------

const serverTs = `
import app from "./app.js";
import { vars } from "./config/vars.js";

const { port, env } = vars;

app.listen(port, () => {
  console.log(\`[server]: Server running on port \${port} (\${env})\`);
});
`;

const appTs = `
import express from "express";
import helmet from "helmet";
import cors from "cors";
import router from "./api/v1/router.js";
import { vars } from "./config/vars.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFoundHandler.js";

const app = express();

// Security & Standard Middleware
app.use(helmet());
app.use(cors({ origin: vars.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/v1", router);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
`;

// Config
const configVarsTs = `
import dotenv from "dotenv";

dotenv.config();

export const vars = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
  corsOrigin: process.env.CORS_ORIGIN || "*"
};
`;

// Middlewares
const errorHandlerTs = `
import type { Request, Response, NextFunction } from "express";
import { StatusCodes } from "http-status-codes";

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    message: err.message || "Internal Server Error",
  });
};
`;

const notFoundHandlerTs = `
import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(StatusCodes.NOT_FOUND).json({
    message: "Resource not found",
  });
};
`;

// Feature: Hello
const helloControllerTs = `
import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import * as service from "./hello.service.js";

export const sayHello = (req: Request, res: Response) => {
  const name = req.query.name as string | undefined;
  const message = service.buildGreeting(name);
  res.status(StatusCodes.OK).json({ message });
};
`;

const helloServiceTs = `
export const buildGreeting = (name?: string): string => {
  return \`Hello, \${name || "world"}!\`;
};
`;

const helloRoutesTs = `
import { Router } from "express";
import * as controller from "./hello.controller.js";

const helloRoutes = Router();

helloRoutes.get("/", controller.sayHello);

export default helloRoutes;
`;

// Main Router
const v1RouterTs = `
import { Router } from "express";
import helloRoutes from "./hello/hello.routes.js";

const router = Router();

router.use("/hello", helloRoutes);

export default router;
`;

// -----------------------------------------------------------------------------
// Write Execution
// -----------------------------------------------------------------------------

createFile("package.json", JSON.stringify(packageJson, null, 2));
createFile("tsconfig.json", JSON.stringify(tsconfigJson, null, 2));
createFile(".gitignore", gitignore);
createFile(".env.example", envExample);

// Source structure
createFile("src/server.ts", serverTs);
createFile("src/app.ts", appTs);
createFile("src/config/vars.ts", configVarsTs);
createFile("src/middleware/errorHandler.ts", errorHandlerTs);
createFile("src/middleware/notFoundHandler.ts", notFoundHandlerTs);
createFile("src/api/v1/router.ts", v1RouterTs);

// Feature: Hello
createFile("src/api/v1/hello/hello.controller.ts", helloControllerTs);
createFile("src/api/v1/hello/hello.service.ts", helloServiceTs);
createFile("src/api/v1/hello/hello.routes.ts", helloRoutesTs);

console.log("✅ Project initialized successfully.");
console.log(`\\nNext steps:`);
console.log(`  cd ${projectName}`);

if (shouldInstall) {
    console.log("Installing dependencies...");
    execSync("npm install", { cwd: projectPath, stdio: "inherit" });
    console.log("✅ Dependencies installed.");
} else {
    console.log(`  npm install`);
}

console.log(`  npm run dev`);
