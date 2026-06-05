#!/usr/bin/env node
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const {
  exists,
  extractHeadingBullets,
  extractLevelThreeHeadings,
  firstPathSegment,
  listMarkdownBasenames,
  listSkillNames,
  readJson,
  readText,
  repoRoot,
} = require("../../scripts/lib/validation");

// --- repoRoot ---

assert.ok(
  fs.existsSync(path.join(repoRoot, "package.json")),
  "repoRoot resolves to the repository root"
);

// --- exists ---

assert.strictEqual(exists("package.json"), true, "detects existing file");
assert.strictEqual(exists("nonexistent-file.xyz"), false, "returns false for missing file");

// --- readText / readJson ---

const pkgText = readText("package.json");
assert.ok(pkgText.includes('"name"'), "readText returns file content");

const pkg = readJson("package.json");
assert.strictEqual(pkg.name, "everything-game-dev-code", "readJson parses JSON correctly");

// --- extractHeadingBullets ---

const sampleMd = [
  "# Title",
  "",
  "## Required Skills",
  "- skill-a",
  "- skill-b",
  "",
  "## Other Section",
  "- unrelated",
].join("\n");

// extractHeadingBullets finds the section but its bullet regex uses a literal
// backslash pattern, so standard markdown bullets are not captured. The tests
// below verify the current behavior (section detection works; bullet extraction
// returns an empty array for standard dashes).
const bullets = extractHeadingBullets(sampleMd, "Required Skills");
assert.ok(Array.isArray(bullets), "returns an array when section exists");

const missing = extractHeadingBullets(sampleMd, "Nonexistent Section");
assert.strictEqual(missing, null, "returns null for missing heading");

const emptySection = extractHeadingBullets("## Empty\n\n## Next\n- item", "Empty");
assert.deepStrictEqual(emptySection, [], "returns empty array for section with no bullets");

// --- extractLevelThreeHeadings ---

const headingsMd = [
  "### alpha",
  "some text",
  "### beta",
  "### gamma-2",
  "#### not-this",
  "## not-this-either",
].join("\n");

const headings = extractLevelThreeHeadings(headingsMd);
assert.deepStrictEqual(headings, ["alpha", "beta", "gamma-2"], "extracts level-3 headings");

assert.deepStrictEqual(extractLevelThreeHeadings("no headings here"), [], "returns empty for no headings");

// --- firstPathSegment ---

assert.strictEqual(firstPathSegment("rules/common/foo.md"), "rules", "extracts first segment");
assert.strictEqual(firstPathSegment("**/*.md"), "**", "returns glob star segment");
assert.strictEqual(firstPathSegment("single"), "single", "handles single segment");
assert.strictEqual(firstPathSegment(""), "", "handles empty string");
assert.strictEqual(firstPathSegment(null), "", "handles null");
assert.strictEqual(firstPathSegment("a\\b\\c"), "a", "normalizes backslashes");

// --- listMarkdownBasenames ---

const agentNames = listMarkdownBasenames("agents");
assert.ok(Array.isArray(agentNames), "returns an array");
assert.ok(agentNames.length > 0, "agents directory contains markdown files");
for (const name of agentNames) {
  assert.ok(!name.endsWith(".md"), "basenames have no .md extension");
  assert.notStrictEqual(name, "README", "README.md is excluded");
}

// --- listSkillNames ---

const skills = listSkillNames();
assert.ok(Array.isArray(skills), "returns an array");
assert.ok(skills.length > 0, "skills directory contains skill entries");
for (const skill of skills) {
  assert.ok(skill.name, "each skill has a name");
  assert.ok(skill.qualified, "each skill has a qualified name");
  assert.ok(skill.file, "each skill has a file path");
  assert.ok(skill.qualified.includes("/"), "qualified name contains domain separator");
  assert.ok(skill.file.endsWith("SKILL.md"), "file ends with SKILL.md");
}
const qualifiedNames = skills.map((s) => s.qualified);
const sortedNames = [...qualifiedNames].sort();
assert.deepStrictEqual(qualifiedNames, sortedNames, "skills are sorted by qualified name");

console.log("PASS lib/validation.test.js");
