#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..", "..");

function readRepoJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relPath), "utf8"));
}

function readRepoText(relPath) {
  return fs.readFileSync(path.join(repoRoot, relPath), "utf8");
}

function repoExists(relPath) {
  return fs.existsSync(path.join(repoRoot, relPath));
}

function readManifests() {
  return {
    componentsDoc: readRepoJson("manifests/install-components.json"),
    modulesDoc: readRepoJson("manifests/install-modules.json"),
    profilesDoc: readRepoJson("manifests/install-profiles.json"),
  };
}

module.exports = {
  readManifests,
  readRepoJson,
  readRepoText,
  repoExists,
  repoRoot,
};
