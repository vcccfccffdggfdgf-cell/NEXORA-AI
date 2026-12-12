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
    const instructions = { fast: "Answer directly and concisely.", balanced: "Give a clear, helpful answer with enough explanation.", deep: "Reason carefully and provide a thorough, structured answer." };
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }, signal: controller.signal,
      body: JSON.stringify({ systemInstruction: { parts: [{ text: instructions[mode] || instructions.balanced }] }, contents, generationConfig: { temperature: 0.7, maxOutputTokens: 2048 } })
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