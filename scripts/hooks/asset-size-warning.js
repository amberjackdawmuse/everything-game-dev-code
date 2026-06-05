#!/usr/bin/env node
const { runKeywordHook } = require("../lib/hook-runner");

runKeywordHook({
  title: "Asset-size / content-weight warning",
  tags: ["asset-budget", "memory", "build-size"],
  hits: [".wav", ".png", ".tga", ".exr", ".fbx", ".uasset", ".mp4", "4k", "8k", "texture", "cinematic", "voice pack", "bundle", "addressables"],
  logFileName: "asset-size.log",
  matchedMessage: "Potentially heavy content change detected. Confirm import settings, compression, runtime use, and platform budget impact.",
});
