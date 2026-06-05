#!/usr/bin/env node
const { runCaptureHook } = require("../lib/hook-runner");

runCaptureHook({
  title: "Crash-log capture",
  tags: ["crash", "triage", "stability"],
  pattern: /crash|exception|stack trace|callstack|fatal error|segmentation fault|nullreference|access violation/i,
  logFileName: "crash-log-capture.log",
  capturedMessage: "Captured crash-related context for triage clustering and follow-up.",
  okMessage: "No crash-related activity detected.",
  capturedSeverity: "warning",
  excerptLength: 1000,
});
