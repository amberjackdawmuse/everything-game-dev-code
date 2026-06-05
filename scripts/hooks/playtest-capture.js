#!/usr/bin/env node
const { runCaptureHook } = require("../lib/hook-runner");

runCaptureHook({
  title: "Playtest capture",
  tags: ["playtest", "ux", "analysis"],
  pattern: /playtest|usability|session findings|first-time user|retention test/i,
  logFileName: "playtest-notes.log",
  capturedMessage: "Captured playtest-related context for later analysis and reporting.",
  okMessage: "No playtest-related activity detected.",
  extraLogFields: { note: "Playtest-related edit or note detected." },
});
