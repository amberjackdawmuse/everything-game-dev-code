#!/usr/bin/env node
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  detectProfileFromPaths,
  ENGINE_PROFILES,
  getActiveProfile,
  getProfileInfo,
  getWorkspaceRoot,
  isValidProfile,
} = require("../../scripts/lib/profile-resolution");

// --- ENGINE_PROFILES ---

assert.deepStrictEqual(
  ENGINE_PROFILES,
  ["unity", "unreal", "godot"],
  "ENGINE_PROFILES lists all three engines"
);

// --- isValidProfile ---

assert.strictEqual(isValidProfile("unity"), true, "unity is valid");
assert.strictEqual(isValidProfile("unreal"), true, "unreal is valid");
assert.strictEqual(isValidProfile("godot"), true, "godot is valid");
assert.strictEqual(isValidProfile("html"), false, "html is not a valid engine profile");
assert.strictEqual(isValidProfile(""), false, "empty string is not valid");
assert.strictEqual(isValidProfile("Unity"), false, "case-sensitive match");

// --- detectProfileFromPaths ---

assert.strictEqual(detectProfileFromPaths("Assets/Scripts/Player.cs"), "unity", "detects Unity from Assets/");
assert.strictEqual(detectProfileFromPaths("file.unity"), "unity", "detects Unity from .unity extension");
assert.strictEqual(detectProfileFromPaths("ProjectSettings/foo"), "unity", "detects Unity from ProjectSettings/");

assert.strictEqual(detectProfileFromPaths("game.uproject"), "unreal", "detects Unreal from .uproject");
assert.strictEqual(detectProfileFromPaths("/Content/Maps/Level1"), "unreal", "detects Unreal from /Content/");
assert.strictEqual(detectProfileFromPaths("mesh.uasset"), "unreal", "detects Unreal from .uasset");
assert.strictEqual(detectProfileFromPaths("level.umap"), "unreal", "detects Unreal from .umap");

assert.strictEqual(detectProfileFromPaths("project.godot"), "godot", "detects Godot from project.godot");
assert.strictEqual(detectProfileFromPaths("scene.tscn"), "godot", "detects Godot from .tscn");
assert.strictEqual(detectProfileFromPaths("resource.tres"), "godot", "detects Godot from .tres");

assert.strictEqual(detectProfileFromPaths("main.js"), "", "returns empty for unrecognized paths");
assert.strictEqual(detectProfileFromPaths(""), "", "returns empty for empty string");
assert.strictEqual(detectProfileFromPaths(null), "", "returns empty for null");

// --- getWorkspaceRoot ---

const origWorkspaceRoot = process.env.WORKSPACE_ROOT;
process.env.WORKSPACE_ROOT = "/custom/path";
assert.strictEqual(getWorkspaceRoot(), "/custom/path", "reads WORKSPACE_ROOT env var");
delete process.env.WORKSPACE_ROOT;
assert.strictEqual(getWorkspaceRoot(), process.cwd(), "falls back to cwd when env var is unset");
if (origWorkspaceRoot !== undefined) {
  process.env.WORKSPACE_ROOT = origWorkspaceRoot;
}

// --- getActiveProfile ---

const origProfile = process.env.GAME_DEV_PROFILE;
const origWsRoot = process.env.WORKSPACE_ROOT;

process.env.GAME_DEV_PROFILE = "unity";
assert.strictEqual(getActiveProfile(), "unity", "reads GAME_DEV_PROFILE env var");

process.env.GAME_DEV_PROFILE = "  Unreal  ";
assert.strictEqual(getActiveProfile(), "unreal", "trims and lowercases env var");

// Test fallback to profile.json
delete process.env.GAME_DEV_PROFILE;
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "profile-test-"));
process.env.WORKSPACE_ROOT = tmpDir;
const gameDevDir = path.join(tmpDir, ".game-dev");
fs.mkdirSync(gameDevDir, { recursive: true });
fs.writeFileSync(
  path.join(gameDevDir, "profile.json"),
  JSON.stringify({ active_profile: "godot" }),
  "utf8"
);
assert.strictEqual(getActiveProfile(), "godot", "reads profile from profile.json");

// Test fallback to install-state.json
fs.unlinkSync(path.join(gameDevDir, "profile.json"));
fs.writeFileSync(
  path.join(gameDevDir, "install-state.json"),
  JSON.stringify({ active_engine: "unreal" }),
  "utf8"
);
assert.strictEqual(getActiveProfile(), "unreal", "reads profile from install-state.json");

// Test no profile anywhere
fs.unlinkSync(path.join(gameDevDir, "install-state.json"));
assert.strictEqual(getActiveProfile(), "", "returns empty when no profile is configured");

// cleanup
fs.rmSync(tmpDir, { recursive: true, force: true });
if (origProfile !== undefined) {
  process.env.GAME_DEV_PROFILE = origProfile;
} else {
  delete process.env.GAME_DEV_PROFILE;
}
if (origWsRoot !== undefined) {
  process.env.WORKSPACE_ROOT = origWsRoot;
} else {
  delete process.env.WORKSPACE_ROOT;
}

// --- getProfileInfo ---

const origProfile2 = process.env.GAME_DEV_PROFILE;
const origWsRoot2 = process.env.WORKSPACE_ROOT;

process.env.GAME_DEV_PROFILE = "unity";
process.env.WORKSPACE_ROOT = "/test/root";
const info = getProfileInfo();
assert.strictEqual(info.active_profile, "unity", "getProfileInfo returns active profile");
assert.strictEqual(info.is_engine_profile, true, "getProfileInfo flags valid engine profile");
assert.strictEqual(info.workspace_root, "/test/root", "getProfileInfo includes workspace root");

const customInfo = getProfileInfo("html");
assert.strictEqual(customInfo.active_profile, "html", "getProfileInfo accepts explicit profile");
assert.strictEqual(customInfo.is_engine_profile, false, "getProfileInfo flags invalid profile");

if (origProfile2 !== undefined) {
  process.env.GAME_DEV_PROFILE = origProfile2;
} else {
  delete process.env.GAME_DEV_PROFILE;
}
if (origWsRoot2 !== undefined) {
  process.env.WORKSPACE_ROOT = origWsRoot2;
} else {
  delete process.env.WORKSPACE_ROOT;
}

console.log("PASS lib/profile-resolution.test.js");
