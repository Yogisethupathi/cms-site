import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const apps = [
  { name: "backend", port: 5000, cwd: path.join(__dirname, "backend") },
  { name: "frontend", port: 5173, cwd: path.join(__dirname, "frontend") },
  { name: "admin", port: 5174, cwd: path.join(__dirname, "admin") },
  { name: "superadmin", port: 5175, cwd: path.join(__dirname, "superadmin") },
  { name: "developer", port: 5176, cwd: path.join(__dirname, "developer") },
];

console.log("\x1b[1m\x1b[36m%s\x1b[0m", "Starting Backend + all 4 CMS Applications concurrently...\n");
console.log("  → Backend API:     http://localhost:5000");
console.log("  → Frontend:        http://localhost:5173");
console.log("  → Admin Panel:     http://localhost:5174");
console.log("  → Super Admin:     http://localhost:5175");
console.log("  → Developer Panel: http://localhost:5176\n");

const runningProcesses = [];

apps.forEach(({ name, port, cwd }) => {
  const isWin = process.platform === "win32";
  const npmCmd = isWin ? "npm.cmd" : "npm";

  const proc = spawn(npmCmd, ["run", "dev"], {
    cwd,
    stdio: "pipe",
    shell: true,
  });

  runningProcesses.push(proc);

  const prefix = `[${name}]`;
  const color =
    name === "frontend"
      ? "\x1b[32m"
      : name === "admin"
      ? "\x1b[34m"
      : name === "superadmin"
      ? "\x1b[33m"
      : "\x1b[35m";

  proc.stdout.on("data", (data) => {
    const lines = data.toString().trim().split("\n");
    lines.forEach((line) => {
      if (line.trim()) {
        console.log(`${color}${prefix}\x1b[0m ${line}`);
      }
    });
  });

  proc.stderr.on("data", (data) => {
    const lines = data.toString().trim().split("\n");
    lines.forEach((line) => {
      if (line.trim()) {
        console.error(`${color}${prefix}\x1b[0m ${line}`);
      }
    });
  });

  proc.on("close", (code) => {
    console.log(`${color}${prefix}\x1b[0m process exited with code ${code}`);
  });
});

function cleanup() {
  console.log("\nShutting down all development servers...");
  runningProcesses.forEach((proc) => {
    try {
      if (proc && proc.pid) {
        if (process.platform === "win32") {
          spawn("taskkill", ["/pid", proc.pid.toString(), "/T", "/F"], { stdio: "ignore" });
        } else {
          proc.kill("SIGTERM");
        }
      }
    } catch (e) {}
  });
  process.exit();
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
process.on("exit", cleanup);
