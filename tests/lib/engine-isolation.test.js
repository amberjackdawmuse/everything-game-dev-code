#!/usr/bin/env node
const assert = require('assert');
const { readManifests } = require('./helpers');

const { componentsDoc, modulesDoc, profilesDoc } = readManifests();

const components = new Map((componentsDoc.components || []).map(c => [c.id, c]));
const modules = modulesDoc.modules || {};

const engineModulePrefixes = {
  'engine:unity': ['rules/unity/', 'skills/unity/', 'agents/unity-', 'commands/unity-'],
  'engine:unreal': ['rules/unreal/', 'skills/unreal/', 'agents/unreal-', 'commands/unreal-'],
  'engine:godot': ['rules/godot/', 'skills/godot/', 'agents/godot-', 'commands/godot-'],
};

for (const [componentId, prefixes] of Object.entries(engineModulePrefixes)) {
  const component = components.get(componentId);
  assert.ok(component, `Missing engine component '${componentId}'.`);
  for (const moduleId of component.modules || []) {
    const moduleEntry = modules[moduleId];
    const globs = Array.isArray(moduleEntry) ? moduleEntry : (moduleEntry && moduleEntry.includes) || [];
    assert.ok(Array.isArray(globs), `Module '${moduleId}' must map to an array of globs.`);
    for (const glob of globs) {
      const matchesOwnEngine = prefixes.some(prefix => glob.includes(prefix));
      const matchesOtherEngine = Object.entries(engineModulePrefixes)
        .filter(([id]) => id !== componentId)
        .some(([, otherPrefixes]) => otherPrefixes.some(prefix => glob.includes(prefix)));

      assert.ok(
        !matchesOtherEngine,
        `Module '${moduleId}' for '${componentId}' includes another engine path: ${glob}`
      );

      if (glob.includes('rules/') || glob.includes('skills/') || glob.includes('agents/') || glob.includes('commands/')) {
        assert.ok(
          matchesOwnEngine || !glob.includes('unity/') && !glob.includes('unreal/') && !glob.includes('godot/'),
          `Module '${moduleId}' includes unexpected engine-scoped path: ${glob}`
        );
      }
    }
  }
}

for (const profile of profilesDoc.profiles || []) {
  const engineComponents = (profile.components || []).filter(id => id.startsWith('engine:'));
  assert.ok(engineComponents.length <= 1, `Profile '${profile.id}' breaks engine isolation.`);
}

console.log('PASS lib/engine-isolation.test.js');
