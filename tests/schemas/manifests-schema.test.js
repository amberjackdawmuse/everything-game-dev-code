#!/usr/bin/env node
const assert = require('assert');
const path = require('path');
const { readRepoJson, repoExists, repoRoot } = require('../lib/helpers');

const schemaFiles = [
  'hooks.schema.json',
  'install-components.schema.json',
  'install-state.schema.json',
  'install-modules.schema.json',
  'install-profiles.schema.json',
  'package-manager.schema.json',
  'plugin.schema.json',
  'role-matrix.schema.json',
];

const manifestFiles = [
  'install-components.json',
  'install-modules.json',
  'install-profiles.json',
];

for (const file of schemaFiles) {
  assert.ok(repoExists(path.join('schemas', file)), `Missing schema file '${file}'.`);
  const parsed = readRepoJson(path.join('schemas', file));
  assert.strictEqual(typeof parsed, 'object', `Schema '${file}' must parse to an object.`);
  assert.ok(parsed.$schema, `Schema '${file}' should declare a $schema.`);
  assert.ok(parsed.type, `Schema '${file}' should declare a top-level type.`);
}

for (const file of manifestFiles) {
  assert.ok(repoExists(path.join('manifests', file)), `Missing manifest file '${file}'.`);
  const parsed = readRepoJson(path.join('manifests', file));
  assert.strictEqual(typeof parsed, 'object', `Manifest '${file}' must parse to an object.`);
  assert.strictEqual(typeof parsed.version, 'number', `Manifest '${file}' must declare a numeric version.`);
}

const schemaBackedDocuments = [
  {
    relPath: '.claude/package-manager.json',
    expectedSchema: '../schemas/package-manager.schema.json',
  },
  {
    relPath: '.claude-plugin/plugin.json',
    expectedSchema: '../schemas/plugin.schema.json',
  },
  {
    relPath: 'mcp-configs/mcp-servers.json',
    expectedSchema: '../schemas/plugin.schema.json',
  },
];

for (const { relPath, expectedSchema } of schemaBackedDocuments) {
  assert.ok(repoExists(relPath), `Missing schema-backed document '${relPath}'.`);
  const parsed = readRepoJson(relPath);
  assert.strictEqual(typeof parsed, 'object', `${relPath} must parse to an object.`);
  assert.strictEqual(
    parsed.$schema,
    expectedSchema,
    `${relPath} should reference '${expectedSchema}'.`
  );
}

console.log('PASS schemas/manifests-schema.test.js');
