#!/usr/bin/env node
const { runKeywordHook } = require("../lib/hook-runner");

runKeywordHook({
  title: "GDD / design-sync warning",
  tags: ["design", "docs", "source-of-truth"],
  hits: ["gdd", "design", "combat", "economy", "quest", "onboarding", "tutorial", "progression", "narrative"],
  logFileName: "gdd-sync.log",
  matchedMessage: "Design-facing changes detected. Confirm the matching GDD, feature spec, or technical notes are also updated.",
});
