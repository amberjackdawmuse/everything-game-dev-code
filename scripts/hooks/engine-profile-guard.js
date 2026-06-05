#!/usr/bin/env node
const { result } = require("../lib/utils");
const { detectProfileFromPaths, getActiveProfile, isValidProfile } = require("../lib/profile-resolution");
const { runHook } = require("../lib/hook-runner");

runHook("Engine profile guard", ["profile", "engine-isolation", "workflow"], ({ source }) => {
  const active = getActiveProfile();
  const detected = detectProfileFromPaths(source);
  const needsProfile = Boolean(detected);

  let status = "ok";
  let severity = "info";
  let message = "No engine profile issue detected.";

  if (needsProfile && !isValidProfile(active)) {
    status = "attention";
    severity = "warning";
    message = `Detected likely ${detected} work but no active GAME_DEV_PROFILE is set. Activate unity, unreal, or godot before continuing.`;
  } else if (needsProfile && active && active !== detected) {
    status = "attention";
    severity = "warning";
    message = `Detected likely ${detected} work but the active profile is ${active}. Verify that the correct engine layer is active before continuing.`;
  }

  result({
    ok: true,
    status,
    title: "Engine profile guard",
    message,
    severity,
    tags: ["profile", "engine-isolation", "workflow"],
    data: {
      active_profile: active,
      detected_profile: detected,
      needs_profile: needsProfile,
    },
  });
});
