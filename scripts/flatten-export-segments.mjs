import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

function walkAndCopy(baseDir, currentDir, prefixParts) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      walkAndCopy(baseDir, fullPath, [...prefixParts, entry.name]);
    } else if (entry.isFile() && entry.name.endsWith(".txt")) {
      const targetName = [...prefixParts, entry.name].join(".");
      const targetPath = path.join(baseDir, targetName);
      if (!fs.existsSync(targetPath)) {
        fs.copyFileSync(fullPath, targetPath);
      }
    }
  }
}

function scanOutDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      walkAndCopy(dir, fullPath, [entry.name]);
    } else if (entry.name !== "_next" && entry.name !== "images") {
      scanOutDir(fullPath);
    }
  }
}

scanOutDir(OUT_DIR);
