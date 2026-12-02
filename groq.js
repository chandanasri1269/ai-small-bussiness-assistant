const GROQ_API_BASE = "https://api.groq.com/openai/v1";
const MODEL_CACHE_MS = 5 * 60 * 1000;

class GroqError extends Error {
  constructor(status, publicMessage, code) {
    super(publicMessage);
    this.name = "GroqError";
    this.status = status;
    this.publicMessage = publicMessage;
    this.code = code;
  }
}

function apiError(responseStatus, model) {
  if (responseStatus === 401 || responseStatus === 403) {
    return new GroqError(401, "Groq rejected the configured API key. Check GROQ_API_KEY in .env.", "invalid_key");
  }
  if (responseStatus === 429) {
    return new GroqError(429, "Groq is rate-limiting requests. Please wait a moment and try again.", "rate_limited");
  }
  if (responseStatus === 404) {
    return new GroqError(400, `The configured Groq model "${model}" is unavailable. Check GROQ_MODEL in .env.`, "model_unavailable");
  }
  return new GroqError(502, `Groq is temporarily unavailable (HTTP ${responseStatus}). Please try again shortly.`, "provider_error");
}

function createGroqClient({ apiKey, model = "openai/gpt-oss-20b", fetchImpl = globalThis.fetch } = {}) {
  let modelIds;
  let modelCacheExpires = 0;

  function requireKey() {
    if (!apiKey || !apiKey.trim()) {
      throw new GroqError(503, "Groq is not configured yet. Add GROQ_API_KEY to .env and restart the backend.", "missing_key");
    }
  }

  async function request(path, init = {}) {
    try {
      return await fetchImpl(`${GROQ_API_BASE}/${path}`, {
        ...init,
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          ...(init.headers || {})
        },
        signal: AbortSignal.timeout(25000)
      });
    } catch (error) {
      if (error.name === "TimeoutError" || error.name === "AbortError") {
        throw new GroqError(504, "Groq took too long to respond. Please try again.", "timeout");
      }
      throw new GroqError(502, "Could not reach Groq. Check your internet connection and try again.", "network_error");
    }
  }

  async function readPayload(response) {
    try {
      return await response.json();
    } catch {
      if (!response.ok) throw apiError(response.status, model);
      throw new GroqError(502, "Groq returned an unreadable response. Please try again.", "invalid_response");
    }
  }

  async function verifyModel() {
    requireKey();
    if (modelIds && Date.now() < modelCacheExpires) {
      if (!modelIds.has(model)) {
        throw apiError(404, model);
      }
      return;
    }
    const response = await request("models", { method: "GET" });
    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, model);
    if (!payload || !Array.isArray(payload.data)) {
      throw new GroqError(502, "Groq returned an invalid model list. Please try again.", "invalid_model_list");
    }
    modelIds = new Set(payload.data.filter((entry) => entry && typeof entry.id === "string").map((entry) => entry.id));
    modelCacheExpires = Date.now() + MODEL_CACHE_MS;
    if (!modelIds.has(model)) throw apiError(404, model);
  }

  async function complete(messages) {
    requireKey();
    await verifyModel();
    const response = await request("chat/completions", {
      method: "POST",
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 1100
      })
    });
    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, model);
    const answer = payload && payload.choices && payload.choices[0]
      && payload.choices[0].message && payload.choices[0].message.content;
    if (typeof answer !== "string" || !answer.trim()) {
      throw new GroqError(502, "Groq returned an empty answer. Please try again.", "empty_answer");
    }
    return answer.trim();
  }

  return { model, configured: Boolean(apiKey && apiKey.trim()), verifyModel, complete };
}

module.exports = { createGroqClient, GroqError, GROQ_API_BASE };
