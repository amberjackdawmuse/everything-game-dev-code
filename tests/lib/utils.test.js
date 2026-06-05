#!/usr/bin/env node
const assert = require("assert");
const path = require("path");
const fs = require("fs");
const os = require("os");

const {
  safeJsonParse,
  normalizeText,
  textIncludesAny,
  flattenEventText,
  ensureDir,
  writeJson,
  appendText,
} = require("../../scripts/lib/utils");

// --- safeJsonParse ---

assert.deepStrictEqual(safeJsonParse('{"a":1}'), { a: 1 }, "parses valid JSON");
assert.deepStrictEqual(safeJsonParse("not json"), {}, "returns default fallback for invalid JSON");
assert.deepStrictEqual(safeJsonParse("not json", []), [], "returns custom fallback for invalid JSON");
assert.deepStrictEqual(safeJsonParse("[1,2]"), [1, 2], "parses JSON arrays");
assert.deepStrictEqual(safeJsonParse("null"), null, "parses JSON null");
assert.deepStrictEqual(safeJsonParse('""'), "", "parses empty JSON string");

// --- normalizeText ---

assert.strictEqual(normalizeText("a\r\nb"), "a\nb", "converts CRLF to LF");
assert.strictEqual(normalizeText("a\nb"), "a\nb", "leaves LF unchanged");
assert.strictEqual(normalizeText(""), "", "handles empty string");
assert.strictEqual(normalizeText(null), "", "coerces null to empty string");
assert.strictEqual(normalizeText(undefined), "", "coerces undefined to empty string");
assert.strictEqual(normalizeText(42), "42", "coerces numbers to string");

// --- textIncludesAny ---

assert.strictEqual(textIncludesAny("Hello World", ["hello"]), true, "case-insensitive match");
assert.strictEqual(textIncludesAny("Hello World", ["foo"]), false, "no match returns false");
assert.strictEqual(textIncludesAny("Hello World", ["foo", "world"]), true, "matches any pattern");
assert.strictEqual(textIncludesAny("", ["anything"]), false, "empty text matches nothing");
assert.strictEqual(textIncludesAny("some text", []), false, "empty patterns matches nothing");
assert.strictEqual(textIncludesAny("abc\r\ndef", ["abc\ndef"]), true, "normalizes CRLF in source");

// --- flattenEventText ---

assert.strictEqual(flattenEventText({ a: "line1", b: "line2" }), "line1\nline2", "joins object values");
assert.strictEqual(flattenEventText("single"), "single", "handles single string");
assert.strictEqual(flattenEventText(null), "", "returns empty for null");

// --- ensureDir ---

const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "utils-test-"));
const nestedDir = path.join(tmpBase, "a", "b", "c");
ensureDir(nestedDir);
assert.ok(fs.existsSync(nestedDir), "creates nested directories");
ensureDir(nestedDir); // idempotent
assert.ok(fs.existsSync(nestedDir), "idempotent on existing directory");

// --- writeJson ---

const jsonFile = path.join(tmpBase, "sub", "data.json");
writeJson(jsonFile, { key: "value" });
assert.ok(fs.existsSync(jsonFile), "writeJson creates file");
const written = JSON.parse(fs.readFileSync(jsonFile, "utf8"));
assert.deepStrictEqual(written, { key: "value" }, "writeJson writes correct JSON");

// --- appendText ---

const appendFile = path.join(tmpBase, "sub2", "log.txt");
appendText(appendFile, "first\n");
appendText(appendFile, "second\n");
const appended = fs.readFileSync(appendFile, "utf8");
assert.strictEqual(appended, "first\nsecond\n", "appendText appends correctly");

// cleanup
fs.rmSync(tmpBase, { recursive: true, force: true });

console.log("PASS lib/utils.test.js");
