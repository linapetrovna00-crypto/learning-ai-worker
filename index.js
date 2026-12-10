const ALLOWED_ORIGIN = "https://linapetrovna00-crypto.github.io";
const MODEL = "gemini-3.8-flash";

function corsHeaders(origin) {
  const allowed = origin === ALLOWED_ORIGIN ? origin : "null";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...corsHeaders(origin),
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    if (origin !== ALLOWED_ORIGIN) {
      return json({ error: "Origin not allowed" }, 403, origin);
    }

    if (request.method !== "POST") {
      return json({ error: "Use POST" }, 405, origin);
    }

    if (!env.GEMINI_API_KEY) {
      return json({ error: "Server is missing its Gemini API secret" }, 500, origin);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400, origin);
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) {
      return json({ error: "Message is empty" }, 400, origin);
    }
    if (message.length > 4000) {
      return json({ error: "Message is too long (maximum 4000 characters)" }, 413, origin);
    }

    const prompt = [
      "Ты — доброжелательный ИИ-помощник учебного приложения.",
      "Работай только с вымышленными учебными ситуациями, синтетическими диалогами и придуманными персонажами.",
      "Не проси пользователя присылать реальные переписки, скриншоты, имена, контакты или личные данные.",
      "Если пользователь сообщает, что текст взят из реальной переписки, не анализируй его; попроси заменить его полностью вымышленным примером.",
      "Отвечай на русском языке, ясно и доброжелательно.",
      "",
      "Учебное сообщение пользователя:",
      message
    ].join("\n");

    let upstream;
    try {
      upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 1200 },
          }),
        }
      );
    } catch {
      return json({ error: "Could not connect to Gemini. Try again later." }, 502, origin);
    }

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = result?.error?.message || `Gemini returned HTTP ${upstream.status}`;
      return json({ error: detail }, 502, origin);
    }

    const reply = (result?.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return json({ error: "Gemini returned an empty response" }, 502, origin);
    }

    return json({ reply }, 200, origin);
  },
};
