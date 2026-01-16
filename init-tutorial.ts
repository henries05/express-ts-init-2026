#!/usr/bin/env node
/**
 * Modern Express + TypeScript scaffold (2026-friendly)
 * - Express 5 (latest/default)
 * - TypeScript ESM (NodeNext)
 * - TSX runner (dev: tsx watch)
 *
 * Usage:
 *   node create-express-ts-modern.js my-app --install
 *   cd my-app
 *   npm run dev
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const args = process.argv.slice(2);
const projectName = args.find((a) => !a.startsWith("--"));
const shouldInstall = args.includes("--install");

if (!projectName) {
  console.error("Usage: node create-express-ts-modern.js <project-name> [--install]");
  process.exit(1);
}

// Basic safety: prevent creating folders outside cwd
if (
  projectName.includes("..") ||
  projectName.includes("/") ||
  projectName.includes("\\") ||
  projectName.trim() !== projectName
) {
  console.error('Invalid project name. Use a simple name without "/", "\\", or ".."');
  process.exit(1);
}

const projectPath = path.join(process.cwd(), projectName);
if (fs.existsSync(projectPath)) {
  console.error(`Directory "${projectName}" already exists.`);
  process.exit(1);
}

function writeFile(filePath: string, content: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

console.log(`Creating project: ${projectName}`);
fs.mkdirSync(projectPath, { recursive: true });

// -------------------- package.json --------------------
const packageJson = {
  name: projectName,
  version: "1.0.0",
  private: true,
  type: "module",
  scripts: {
    dev: "tsx watch src/server.ts",
    build: "tsc",
    start: "node dist/server.js"
  },
  dependencies: {
    express: "^5.1.0"
  },
  devDependencies: {
    typescript: "^5.7.3",
    tsx: "^4.19.2",
    "@types/node": "^22.10.7",
    "@types/express": "^5.0.6"
  }
};

// -------------------- tsconfig.json --------------------
// NodeNext + ESM giúp import/export “đúng thời” và VS Code hiểu tốt
const tsconfig = {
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
    types: ["node"]
  },
  include: ["src/**/*"],
  exclude: ["node_modules", "dist"]
};

// -------------------- .gitignore --------------------
const gitignore = `node_modules
dist
.env
.DS_Store
`;

// -------------------- Minimal project code --------------------
// constants
const httpConstantsTs = `// Named HTTP status codes (avoid magic numbers)
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400
} as const;
`;

// service
const helloServiceTs = `// Service = pure logic (like a Python function module)
export function buildGreeting(name?: string): string {
  const safeName = name?.trim() ? name.trim() : "world";
  return \`Hello, \${safeName}!\`;
}
`;

// controller
const helloControllerTs = `import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants.js";
import { buildGreeting } from "../services/helloService.js";

// Controller = read input -> call service -> send response
export function sayHello(req: Request, res: Response) {
  const name = req.query.name as string | undefined;
  const message = buildGreeting(name);
  return res.status(HTTP_STATUS.OK).json({ message });
}
`;

// routes
const helloRoutesTs = `import { Router } from "express";
import { sayHello } from "../controllers/helloController.js";

// Routes = map URL -> controller
const router = Router();

// GET /api/v1/hello?name=An
router.get("/hello", sayHello);

export default router;
`;

// routes index
const routesIndexTs = `import { Router } from "express";
import helloRoutes from "./helloRoutes.js";

const router = Router();
router.use(helloRoutes);

export default router;
`;

// app
const appTs = `import express from "express";
import v1Routes from "./api/v1/routes/index.js";

const app = express();
app.use(express.json());

// mount v1 routes
app.use("/api/v1", v1Routes);

export default app;
`;

// server
const serverTs = `import app from "./app.js";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.listen(PORT, () => {
  console.log(\`Server running at http://localhost:\${PORT}\`);
});
`;

// -------------------- Write files --------------------
writeFile(path.join(projectPath, "package.json"), JSON.stringify(packageJson, null, 2));
writeFile(path.join(projectPath, "tsconfig.json"), JSON.stringify(tsconfig, null, 2));
writeFile(path.join(projectPath, ".gitignore"), gitignore);

writeFile(path.join(projectPath, "src/constants/httpConstants.ts"), httpConstantsTs);

writeFile(path.join(projectPath, "src/api/v1/services/helloService.ts"), helloServiceTs);
writeFile(path.join(projectPath, "src/api/v1/controllers/helloController.ts"), helloControllerTs);
writeFile(path.join(projectPath, "src/api/v1/routes/helloRoutes.ts"), helloRoutesTs);
writeFile(path.join(projectPath, "src/api/v1/routes/index.ts"), routesIndexTs);

writeFile(path.join(projectPath, "src/app.ts"), appTs);
writeFile(path.join(projectPath, "src/server.ts"), serverTs);

console.log("✅ Skeleton created.");
console.log(`Next:\n  cd ${projectName}`);

if (shouldInstall) {
  console.log("Installing dependencies...");
  execSync("npm install", { cwd: projectPath, stdio: "inherit" });
  console.log("✅ Installed.");
}

console.log("Run:\n  npm run dev");
console.log("Test URL:\n  http://localhost:3000/api/v1/hello?name=An");
