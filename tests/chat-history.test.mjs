import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../chat-history.js", import.meta.url), "utf8");
const context = { window: {} };
vm.runInNewContext(source, context);
const build = context.window.QalamChatHistory.build;

test("request history excludes failed assistant responses", () => {
  const result = build([
    { role: "user", text: "Question" },
    { role: "assistant", text: "Answer", status: "complete" },
    { role: "assistant", text: "Temporary network failure", status: "disconnected" },
    { role: "assistant", text: "Server error", status: "failed" },
    { role: "system", text: "not a conversation turn" }
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), [
    { role: "user", text: "Question" },
    { role: "model", text: "Answer" }
  ]);
});

test("memory-off sends only the latest valid turn", () => {
  const result = build([
    { role: "user", text: "Earlier question" },
    { role: "assistant", text: "Earlier answer", status: "complete" },
    { role: "user", text: "Latest question" }
  ], false);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), [{ role: "user", text: "Latest question" }]);
});
