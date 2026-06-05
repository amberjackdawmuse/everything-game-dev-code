#!/usr/bin/env node
const path = require("path");
const {
  appendText,
  flattenEventText,
  readEvent,
  result,
  textIncludesAny,
} = require("./utils");

function getWorkspace() {
  return process.env.WORKSPACE_ROOT || process.cwd();
}

function logEntry(logFile, hookName, payload) {
  appendText(
    logFile,
    `[${new Date().toISOString()}] ${hookName} :: ${JSON.stringify(payload)}\n`
  );
}

function errorResult(title, tags, error) {
  result({
    ok: false,
    status: "error",
    title,
    message: error && error.message ? error.message : "Unexpected hook failure.",
    severity: "error",
    tags,
  });
}

function runKeywordHook({
  title,
  tags,
  hits,
  logFileName,
  matchedMessage,
  okMessage = "No hook action needed.",
  matchedStatus = "attention",
  matchedSeverity = "warning",
  excerptLength = 400,
}) {
  (async function main() {
    const event = await readEvent();
    const source = flattenEventText(event);
    const matched = textIncludesAny(source, hits);
    const finalMessage = matched ? matchedMessage : okMessage;

    const workspace = getWorkspace();
    const logFile = path.join(workspace, ".game-dev", logFileName);
    logEntry(logFile, title, {
      title,
      message: finalMessage,
      tags,
      sample: source.slice(0, excerptLength),
    });

    result({
      ok: true,
      status: matched ? matchedStatus : "ok",
      title,
      message: finalMessage,
      severity: matched ? matchedSeverity : "info",
      tags,
      data: {
        matched,
        trigger_count: matched
          ? hits.filter((item) =>
              source.toLowerCase().includes(String(item).toLowerCase())
            ).length
          : 0,
      },
    });
  })().catch((error) => errorResult(title, tags, error));
}

function runCaptureHook({
  title,
  tags,
  pattern,
  logFileName,
  capturedMessage,
  okMessage,
  capturedSeverity = "info",
  excerptLength = 500,
  extraData = {},
  extraLogFields = {},
}) {
  (async function main() {
    const event = await readEvent();
    const source = flattenEventText(event);
    const workspace = getWorkspace();
    const logFile = path.join(workspace, ".game-dev", logFileName);
    const matched = pattern.test(source);

    if (matched) {
      appendText(
        logFile,
        `[${new Date().toISOString()}] ${JSON.stringify({
          source_excerpt: source.slice(0, excerptLength),
          ...extraLogFields,
        })}\n`
      );
    }

    result({
      ok: true,
      status: matched ? "captured" : "ok",
      title,
      message: matched ? capturedMessage : okMessage,
      severity: matched ? capturedSeverity : "info",
      tags,
      data: { captured: matched, ...extraData },
    });
  })().catch((error) => errorResult(title, tags, error));
}

function runHook(title, tags, fn) {
  (async function main() {
    const event = await readEvent();
    const source = flattenEventText(event);
    const workspace = getWorkspace();
    await fn({ event, source, workspace });
  })().catch((error) => errorResult(title, tags, error));
}

module.exports = {
  errorResult,
  getWorkspace,
  logEntry,
  runCaptureHook,
  runHook,
  runKeywordHook,
};
