let modelCache = { models: [], expiresAt: 0 };

async function getModels(apiKey) {
  if (Date.now() < modelCache.expiresAt && modelCache.models.length) return modelCache.models;
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
    headers: { "x-goog-api-key": apiKey }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Could not list Gemini models.");
  const models = (data.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map(m => m.name);
  modelCache = { models, expiresAt: Date.now() + 5 * 60 * 1000 };
  return models;
}

async function askGemini(apiKey, model, contents, mode) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const personality = `You are Qalam, a capable general-purpose AI assistant with strong writing skills.
Reply in the user's language and tone. For Arabic dialect, use clear natural Arabic.
Answer the actual question directly. Keep simple answers short; explain complex topics in organized steps.
Use Markdown when useful. Emojis are allowed naturally but never forced.
Be accurate and honest. Never invent sources, facts, or capabilities.
Do not claim to be human or to have personal experiences.`;
    const modes = {
      fast: "Be especially concise while answering completely.",
      balanced: "Give a clear, helpful answer without unnecessary detail.",
      deep: "Give a careful, thorough, well-structured answer."
    };
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: personality + "\n\nResponse mode: " + (modes[mode] || modes.balanced) }] },
        contents,
        generationConfig: { temperature: 0.85, maxOutputTokens: 3072 }
      })
    });
    const raw = await response.text();
    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch {}
    if (!response.ok) {
      const error = new Error(data.error?.message || raw.slice(0, 400) || `Gemini HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!answer) throw new Error(data.promptFeedback?.blockReason
      ? `Gemini blocked the request: ${data.promptFeedback.blockReason}`
      : "Gemini returned an empty answer. Try again.");
    return answer;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Gemini took too long to respond. Please try again.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function onRequest({ request, env }) {
  try {
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) return Response.json({ error: "GEMINI_API_KEY is missing in Cloudflare Pages settings." }, { status: 500 });
    if (request.method === "GET") return Response.json({ models: await getModels(apiKey) });
    if (request.method !== "POST") return Response.json({ error: "Method not allowed." }, { status: 405 });
    let body;
    try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) return Response.json({ error: "Please enter a message." }, { status: 400 });
    const available = await getModels(apiKey);
    const preferred = ["models/gemini-3.5-flash-lite", "models/gemini-flash-latest", "models/gemini-3-flash-preview"];
    const model = preferred.find(name => available.includes(name)) || available.find(name => /flash/i.test(name)) || available[0];
    if (!model) throw new Error("No Gemini model supporting generateContent is available.");
    const history = Array.isArray(body.messages) ? body.messages : [];
    const contents = history
      .filter(x => x && (x.role === "user" || x.role === "model") && typeof x.text === "string" && x.text.trim())
      .slice(-16)
      .map(x => ({ role: x.role, parts: [{ text: x.text.slice(0, 12000) }] }));
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      contents.push({ role: "user", parts: [{ text: message }] });
    }
    const answer = await askGemini(apiKey, model, contents, body.mode);
    return Response.json({ answer, model });
  } catch (error) {
    const status = error.status || (error.message?.includes("too long") ? 504 : 500);
    return Response.json({ error: error.message || "Internal server error." }, { status });
  }
}
