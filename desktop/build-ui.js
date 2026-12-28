// Builds the dashboard with same-origin API paths and copies it into ./ui
const { execSync } = require("child_process"), fs = require("fs"), path = require("path");
const dash = path.join(__dirname, "../client/dashboard");
const env = { ...process.env, VITE_AUTH_API_BASE: "/api/auth", VITE_ADMIN_API_BASE: "/api/admin", VITE_SYNTHESIS_API_BASE: "/api/synthesis" };
execSync("npm ci && npm run build", { cwd: dash, env, stdio: "inherit" });
fs.rmSync(path.join(__dirname, "ui"), { recursive: true, force: true });
fs.cpSync(path.join(dash, "dist"), path.join(__dirname, "ui"), { recursive: true });
