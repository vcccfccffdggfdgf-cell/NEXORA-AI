(function (root) {
  "use strict";

  function build(messages, memoryEnabled = true) {
    if (!Array.isArray(messages)) return [];
    const recent = memoryEnabled ? messages.slice(-16) : messages.slice(-1);
    return recent
      .filter(item => item && ["user", "assistant"].includes(item.role) && typeof item.text === "string")
      .filter(item => item.role !== "assistant" || !["failed", "disconnected"].includes(item.status))
      .map(item => ({ role: item.role === "assistant" ? "model" : "user", text: item.text }));
  }

  root.QalamChatHistory = Object.freeze({ build });
})(typeof window === "undefined" ? globalThis : window);
