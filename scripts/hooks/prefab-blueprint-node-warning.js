#!/usr/bin/env node
const { runKeywordHook } = require("../lib/hook-runner");

runKeywordHook({
  title: "Prefab / Blueprint / node graph warning",
  tags: ["content-architecture", "ownership", "review"],
  hits: ["prefab", "blueprint", ".uasset", ".prefab", ".tscn", "node path", "nested prefab", "widget tree", "graph"],
  logFileName: "content-structure.log",
  matchedMessage: "Complex authored-structure changes detected. Check ownership, hidden coupling, override safety, and review impact.",
});
