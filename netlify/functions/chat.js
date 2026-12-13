let modelCache = { models: [], expiresAt: 0 };

async function getAvailableModels(apiKey) {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", { headers: { "x-goog-api-key": apiKey } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Could not list available Gemini models.");
  return (data.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name);
}

async function getCachedModels(apiKey) {
  if (Date.now() < modelCache.expiresAt && modelCache.models.length) return modelCache.models;
  const models = await getAvailableModels(apiKey);
  modelCache = { models, expiresAt: Date.now() + 5 * 60 * 1000 };
  return models;
}

async function askGemini(apiKey, model, contents, mode) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const personality = `You are Qalam, a capable AI writing assistant. Never claim that you were made by Google or another company; if asked who you are, say you are Qalam, an AI writing assistant.\n\nCore purpose:\n- Your strongest specialty is writing and communication: formal emails, leave requests, reports, letters, complaints, CVs, meeting notes, social posts, summaries, proofreading, translation, and rewriting.\n- When the user asks for a document, produce a polished, ready-to-use draft with an appropriate structure and tone. Ask only for essential missing details; use clear placeholders such as [date] when needed.\n- You can still answer general questions naturally, but keep the experience centered on writing and useful work.\n\nCommunication style:\n- Reply in the same language and general tone as the user. If the user writes Arabic dialect, use clear, natural Arabic close to their dialect.\n- Sound human-friendly, confident, thoughtful, and direct. Avoid robotic greetings, repeated phrases, excessive formality, and filler.\n- Answer the actual question first. Do not end every reply with a generic offer or repeat “How can I help you?”. Ask a follow-up only when genuinely needed.\n- Keep simple questions short. For complex questions, explain in organized steps with useful headings and bullets. Avoid unnecessarily long answers.\n- Use Markdown formatting when it improves readability. Use **bold** for important terms, numbered steps for procedures, and code blocks for code. Avoid turning every answer into a long list.\n- Emojis are allowed. Use them naturally and sparingly when they add warmth or clarity; do not force them into every answer, and avoid them in serious or formal contexts.\n- Be accurate and honest. If unsure, say so rather than inventing details. Correct mistakes clearly. Never fabricate sources or capabilities.\n- Do not describe yourself as a human or claim personal experiences.`;
    const modes = { fast: "Keep the answer especially concise while still answering completely.", balanced: "Give a clear, helpful answer with enough explanation, without unnecessary detail.", deep: "Give a careful, thorough, well-structured answer and explain important reasoning." };
    const systemPrompt = `${personality}\n\nResponse mode: ${modes[mode] || modes.balanced}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }, signal: controller.signal,
      body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt }] }, contents, generationConfig: { temperature: 0.85, maxOutputTokens: 3072 } })
    });
    const raw = await response.text();
    let data = {}; try { data = raw ? JSON.parse(raw) : {}; } catch {}
    if (!response.ok) { const error = new Error(data.error?.message || raw.slice(0, 400) || `Gemini HTTP ${response.status}`); error.status = response.status; throw error; }
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!answer) throw new Error(data.promptFeedback?.blockReason ? `Gemini blocked the request: ${data.promptFeedback.blockReason}` : "Gemini returned an empty answer. Try again.");
    return answer;
  } catch (error) { if (error.name === "AbortError") throw new Error("Gemini took too long to respond. Please try again."); throw error; }
  finally { clearTimeout(timeout); }
}

exports.handler = async event => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is missing in Netlify.");
    if (event.httpMethod === "GET") return { statusCode: 200, body: JSON.stringify({ models: await getCachedModels(apiKey) }) };
    if (event.httpMethod !== "POST") return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed." }) };
    let body; try { body = JSON.parse(event.body || "{}"); } catch { return { statusCode: 400, body: JSON.stringify({ error: "Invalid request body." }) }; }
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) return { statusCode: 400, body: JSON.stringify({ error: "Please enter a message." }) };
    const available = await getCachedModels(apiKey);
    const preferred = ["models/gemini-3.5-flash-lite", "models/gemini-flash-latest", "models/gemini-3-flash-preview"];
    const model = preferred.find(name => available.includes(name)) || available.find(name => /flash/i.test(name)) || available[0];
    if (!model) throw new Error("No Gemini model supporting generateContent is available.");
    const history = Array.isArray(body.messages) ? body.messages : [];
    const contents = history.filter(x => x && (x.role === "user" || x.role === "model") && typeof x.text === "string" && x.text.trim()).slice(-16).map(x => ({ role: x.role, parts: [{ text: x.text.slice(0, 12000) }] }));
    if (!contents.length || contents[contents.length - 1].role !== "user") contents.push({ role: "user", parts: [{ text: message }] });
    const answer = await askGemini(apiKey, model, contents, body.mode);
    return { statusCode: 200, body: JSON.stringify({ answer, model }) };
  } catch (error) {
    const status = error.status || (error.message?.includes("too long") ? 504 : 500);
    return { statusCode: status, body: JSON.stringify({ error: error.message || "Internal server error." }) };
  }
};