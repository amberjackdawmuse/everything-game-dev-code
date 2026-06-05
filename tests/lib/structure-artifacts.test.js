#!/usr/bin/env node
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  generateStructureOverview,
  generateStructureTree,
  repoRoot,
  walk,
} = require("../../scripts/lib/structure-artifacts");

// Access internal helpers via fresh require of the module file
const artifactsSource = fs.readFileSync(
  path.join(__dirname, "..", "..", "scripts", "lib", "structure-artifacts.js"),
  "utf8"
);

// --- repoRoot ---

assert.ok(
  fs.existsSync(path.join(repoRoot, "package.json")),
  "repoRoot resolves to the repository root"
);

// --- walk ---

const allFiles = walk(repoRoot);
assert.ok(Array.isArray(allFiles), "walk returns an array");
assert.ok(allFiles.length > 0, "walk finds files in the repo");
assert.ok(allFiles.includes("package.json"), "walk includes package.json");
assert.ok(allFiles.includes("README.md"), "walk includes README.md");

for (const relPath of allFiles) {
  assert.ok(!relPath.includes(".git/"), "walk excludes .git directory");
  assert.ok(!relPath.includes("node_modules/"), "walk excludes node_modules");
  assert.ok(!relPath.startsWith(".git/"), "walk does not start with .git/");
}

assert.ok(
  allFiles.every((f) => !f.includes("\\")),
  "walk normalizes paths to forward slashes"
);

// Test walk on a temp directory for controlled assertions
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "walk-test-"));
fs.mkdirSync(path.join(tmpDir, "alpha"), { recursive: true });
fs.mkdirSync(path.join(tmpDir, "beta"), { recursive: true });
fs.writeFileSync(path.join(tmpDir, "root.txt"), "root", "utf8");
fs.writeFileSync(path.join(tmpDir, "alpha", "a.txt"), "a", "utf8");
fs.writeFileSync(path.join(tmpDir, "beta", "b.txt"), "b", "utf8");
fs.mkdirSync(path.join(tmpDir, ".git"), { recursive: true });
fs.writeFileSync(path.join(tmpDir, ".git", "hidden.txt"), "hidden", "utf8");
fs.mkdirSync(path.join(tmpDir, "node_modules"), { recursive: true });
fs.writeFileSync(path.join(tmpDir, "node_modules", "pkg.js"), "pkg", "utf8");

const tmpFiles = walk(tmpDir);
assert.ok(tmpFiles.includes("root.txt"), "walk includes root-level files");
assert.ok(tmpFiles.includes("alpha/a.txt"), "walk includes files in subdirectories");
assert.ok(tmpFiles.includes("beta/b.txt"), "walk includes files in all subdirectories");
assert.ok(!tmpFiles.some((f) => f.includes(".git")), "walk excludes .git in custom dir");
assert.ok(!tmpFiles.some((f) => f.includes("node_modules")), "walk excludes node_modules in custom dir");

// Verify directory-first sorting: alpha/ files come before beta/ files, then root.txt
const alphaIdx = tmpFiles.indexOf("alpha/a.txt");
const betaIdx = tmpFiles.indexOf("beta/b.txt");
const rootIdx = tmpFiles.indexOf("root.txt");
assert.ok(alphaIdx < rootIdx, "directories are listed before files");
assert.ok(betaIdx < rootIdx, "directories are listed before files (beta)");
assert.ok(alphaIdx < betaIdx, "directories sorted alphabetically");

fs.rmSync(tmpDir, { recursive: true, force: true });

// --- generateStructureTree ---

const tree = generateStructureTree();
assert.ok(typeof tree === "string", "generateStructureTree returns a string");
assert.ok(tree.length > 0, "generateStructureTree returns non-empty content");
assert.ok(tree.includes("everything-game-dev-code"), "tree includes repo name");
assert.ok(tree.includes("package.json"), "tree includes package.json");
assert.ok(tree.includes("README.md"), "tree includes README.md");
assert.ok(tree.endsWith("\n"), "tree ends with newline");

// Verify tree uses box-drawing characters
assert.ok(tree.includes("├── ") || tree.includes("└── "), "tree uses box-drawing branch characters");

// --- generateStructureOverview ---

const overview = generateStructureOverview();
assert.ok(typeof overview === "string", "generateStructureOverview returns a string");
assert.ok(overview.includes("# Structure Overview"), "overview starts with heading");
assert.ok(overview.includes("## Current Count"), "overview includes count section");
assert.ok(overview.includes("Agents:"), "overview includes agent count");
assert.ok(overview.includes("Commands:"), "overview includes command count");
assert.ok(overview.includes("Skills:"), "overview includes skill count");
assert.ok(overview.includes("## Supported Engines"), "overview lists engines");
assert.ok(overview.includes("Unity") || overview.includes("unity"), "overview mentions Unity");
assert.ok(overview.includes("Godot") || overview.includes("godot"), "overview mentions Godot");
assert.ok(overview.includes("## Domains"), "overview lists domains");
assert.ok(overview.includes("## Documentation"), "overview lists documentation");

// --- Internal helpers via inline tests ---

// normalizePath
assert.ok(
  artifactsSource.includes("function normalizePath"),
  "module exports normalizePath internally"
);

// titleFromFilename — test via overview output containing titled templates
const docsDir = path.join(repoRoot, "docs", "templates");
if (fs.existsSync(docsDir)) {
  const templateFiles = fs.readdirSync(docsDir).filter((f) => f.endsWith(".md"));
  if (templateFiles.length > 0) {
    const sampleFile = templateFiles[0];
    const expectedTitle = sampleFile
      .replace(/\.md$/i, "")
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
    assert.ok(
      overview.includes(expectedTitle),
      `overview includes title '${expectedTitle}' derived from '${sampleFile}'`
    );
  }
}

console.log("PASS lib/structure-artifacts.test.js");
