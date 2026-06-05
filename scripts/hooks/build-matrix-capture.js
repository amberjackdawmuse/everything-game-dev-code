#!/usr/bin/env node
const { getActiveProfile } = require("../lib/profile-resolution");
const { runCaptureHook } = require("../lib/hook-runner");

const profile = getActiveProfile();

runCaptureHook({
  title: "Build matrix capture",
  tags: ["build", "ci", "release"],
  pattern: /build|package|export|cook|test|ci|deploy|archive/i,
  logFileName: "build-matrix.log",
  capturedMessage: "Captured build/test/export context for later debugging and release analysis.",
  okMessage: "No build-like activity detected.",
  extraData: { active_profile: profile },
  extraLogFields: { active_profile: profile },
});
