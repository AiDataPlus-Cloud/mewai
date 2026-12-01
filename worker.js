/**
 * MewAi Cloudflare Worker — secure Cohere proxy
 * Set secrets: COHERE_API_KEY
 * Set variable: COHERE_MODEL (optional, defaults below)
 * Set variable: ALLOWED_ORIGIN (your deployed site origin; optional)
 */
const MODEL_DEFAULT = "command-a-plus-05-2026";
const SYSTEM = "You are MewAi, a warm, helpful bilingual Hindi-English assistant. Reply in the language the user uses. Be clear, accurate, respectful, and concise unless detail is requested. Never claim to have performed actions you did not perform.";

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "*";
    const corsOrigin = allowed === "*" || origin === allowed ? (origin || "*") : "null";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": corsOrigin,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
        "access-control-max-age": "86400",
        "vary": "Origin"
      }});
    }

    if (allowed !== "*" && origin !== allowed) return json({ error: "Origin not allowed." }, 403, "null");
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, corsOrigin);
    if (!env.COHERE_API_KEY) return json({ error: "Server is missing COHERE_API_KEY secret." }, 500, corsOrigin);

    const route = url.pathname.replace(/\/+$/, "");
    if (route !== "/api/chat" && route !== "/api/image-prompt") return json({ error: "Not found." }, 404, corsOrigin);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400, corsOrigin); }

    const model = env.COHERE_MODEL || MODEL_DEFAULT;
    let messages;
    if (route === "/api/chat") {
      const input = Array.isArray(body.messages) ? body.messages : [];
      const clean = input.slice(-12).filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
      if (!clean.length || clean[clean.length - 1].role !== "user") return json({ error: "Send a user message." }, 400, corsOrigin);
      messages = [{ role: "system", content: SYSTEM }, ...clean];
    } else {
      const userPrompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 2500) : "";
      if (!userPrompt) return json({ error: "Write what image you want." }, 400, corsOrigin);
      messages = [
        { role: "system", content: "Turn the user's image idea into one vivid, detailed image-generation prompt. Include subject, composition, lighting, style, colors, background and quality. Output ONLY the prompt, no explanation, no quotes. Preserve the user's intended subject. Do not add text or watermark unless requested." },
        { role: "user", content: userPrompt }
      ];
    }

    try {
      const upstream = await fetch("https://api.cohere.com/v2/chat", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.COHERE_API_KEY,
          "Content-Type": "application/json",
          "X-Client-Name": "MewAi"
        },
        body: JSON.stringify({ model, stream: false, messages, temperature: route === "/api/image-prompt" ? 0.7 : 0.4 })
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return json({ error: data.message || data.error || ("Cohere request failed (" + upstream.status + ").") }, upstream.status >= 500 ? 502 : upstream.status, corsOrigin);
      }
      const text = (data.message?.content || []).filter(x => x.type === "text").map(x => x.text || "").join("\n").trim();
      if (!text) return json({ error: "Cohere returned an empty response." }, 502, corsOrigin);
      return json(route === "/api/image-prompt" ? { prompt: text } : { reply: text }, 200, corsOrigin);
    } catch (e) {
      return json({ error: "Could not connect to Cohere. Please try again." }, 502, corsOrigin);
    }
  }
};
