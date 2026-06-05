#!/usr/bin/env node
const { runKeywordHook } = require("../lib/hook-runner");

runKeywordHook({
  title: "Scene / map / mission integrity warning",
  tags: ["scene", "level", "mission", "integration"],
  hits: [".unity", ".umap", ".tscn", "scene", "prefab", "blueprint", "autoload", "level beat", "quest state", "mission flow"],
  logFileName: "scene-integrity.log",
  matchedMessage: "High-risk scene or mission-flow edits detected. Confirm reference integrity, transitions, and representative smoke coverage.",
});
