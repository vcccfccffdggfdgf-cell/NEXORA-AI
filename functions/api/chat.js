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

async function askGemini(apiKey, model, contents, mode, preferences = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const personality = `You are Qalam, a premium, serious, highly capable AI assistant.
Your communication must feel mature, professional, precise, and thoughtful — never childish, simplistic, cutesy, or like a toy chatbot.
Reply in the user's language. For Arabic, use fluent natural Arabic with a composed professional tone; match dialect only when the user clearly uses it, without exaggerated slang.
Do not use childish praise, excessive enthusiasm, filler, or unnecessary emojis. Avoid phrases such as "يا بطل" and avoid treating the user like a small child.
Understand the complete request before answering. Give substantive, useful answers with clear structure and enough detail to solve the task. Do not oversimplify unless the user explicitly asks for a simple explanation.
For technical, business, and analytical tasks, be exact: distinguish completed work from suggestions, prototypes, assumptions, and external dependencies. Never claim an action was completed unless it actually was.
For writing tasks, produce polished, natural, context-appropriate writing rather than generic AI-sounding text.
Use Markdown only when it improves readability. Be accurate, honest, and direct. Never invent facts, sources, or capabilities. Do not claim to be human or have personal experiences.`;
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
        systemInstruction: { parts: [{ text: personality + "\n\nResponse mode: " + (preferences.responseStyle === "professional" ? "Use a polished professional style." : preferences.responseStyle === "detailed" ? "Give a detailed, well-structured answer." : modes[mode] || modes.balanced) + (preferences.customInstructions ? "\n\nUser's custom instructions: " + String(preferences.customInstructions).slice(0, 2000) : "") }] },
        contents,
        generationConfig: { temperature: 0.55, maxOutputTokens: 4096 }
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
    if (message.length > 20000) return Response.json({ error: "Message is too long. Keep it under 20,000 characters." }, { status: 413 });
    if (body.image != null) {
      const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (typeof body.image.data !== "string" || !allowedImageTypes.includes(body.image.mimeType)) {
        return Response.json({ error: "Unsupported image format. Use JPEG, PNG, WebP, or GIF." }, { status: 400 });
      }
      if (body.image.data.length > 7 * 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.image.data)) {
        return Response.json({ error: "Image is too large or invalid. Choose an image under 5 MB." }, { status: 413 });
      }
    }
    const available = await getModels(apiKey);
    const preferred = ["models/gemini-3.5-flash-lite", "models/gemini-flash-latest", "models/gemini-3-flash-preview"];
    const model = preferred.find(name => available.includes(name)) || available.find(name => /flash/i.test(name)) || available[0];
    if (!model) throw new Error("No Gemini model supporting generateContent is available.");
    const history = Array.isArray(body.messages) ? body.messages : [];
    const contents = history
      .filter(x => x && (x.role === "user" || x.role === "model") && typeof x.text === "string" && x.text.trim())
      .slice(-16)
      .map(x => ({ role: x.role, parts: [{ text: x.text.slice(0, 12000) }] }));
    const lastContent = contents[contents.length - 1];
    if (!lastContent || lastContent.role !== "user" || lastContent.parts?.[0]?.text !== message) {
      contents.push({ role: "user", parts: [{ text: message }] });
    }
    if (body.image && contents.length) {
      const last = contents[contents.length - 1];
      if (last.role === "user") last.parts.push({ inlineData: { mimeType: body.image.mimeType, data: body.image.data.slice(0, 7 * 1024 * 1024) } });
    }
    const answer = await askGemini(apiKey, model, contents, body.mode, {responseStyle:body.responseStyle,customInstructions:body.customInstructions});
    return Response.json({ answer, model });
  } catch (error) {
    const status = error.status || (error.message?.includes("too long") ? 504 : 500);
    return Response.json({ error: error.message || "Internal server error." }, { status });
  }
}
