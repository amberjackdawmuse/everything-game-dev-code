#!/usr/bin/env node
const { runKeywordHook } = require("../lib/hook-runner");

runKeywordHook({
  title: "Performance-budget warning",
  tags: ["performance", "budget", "profiling"],
  hits: ["tick", "update loop", "particle", "shader", "post-process", "streaming", "niagara", "vfx", "animation", "gc", "alloc", "ai wave", "pathfinding"],
  logFileName: "performance-budget.log",
  matchedMessage: "Potential performance-sensitive change detected. Confirm budget ownership, representative benchmarks, and profiling plan.",
});
