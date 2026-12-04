const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method tidak diizinkan." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AI belum dikonfigurasi. Developer perlu mengatur GEMINI_API_KEY di Vercel Environment Variables."
    });
  }

  try {
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error: "Format percakapan tidak valid." });
    }

    const contents = [];
    for (const item of messages) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
        return res.status(400).json({ error: "Pesan tidak valid." });
      }
      const content = item.content.trim().slice(0, 6000);
      if (!content) continue;
      contents.push({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: content }]
      });
    }

    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Pesan terakhir harus berasal dari pengguna." });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "Kamu adalah yanXyz AI, asisten yang ramah, jelas, membantu, dan menjawab dalam bahasa yang digunakan pengguna. Berikan jawaban terstruktur dan jangan mengarang fakta." }]
        },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      }),
      signal: AbortSignal.timeout(45000)
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Gemini API error:", upstream.status, data?.error?.message || "Unknown error");
      const message = upstream.status === 429
        ? "Kuota AI sedang habis atau terlalu banyak permintaan. Coba lagi nanti."
        : upstream.status === 401 || upstream.status === 403
          ? "Konfigurasi API server tidak valid atau belum memiliki izin."
          : "Layanan AI sedang bermasalah. Coba lagi sebentar.";
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: message });
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "").join("").trim();

    if (!answer) return res.status(502).json({ error: "AI tidak memberikan jawaban. Silakan coba lagi." });
    return res.status(200).json({ reply: answer });
  } catch (error) {
    console.error("Vercel chat function error:", error.message);
    return res.status(error.name === "TimeoutError" ? 504 : 500).json({
      error: error.name === "TimeoutError"
        ? "Permintaan AI terlalu lama. Coba lagi."
        : "Terjadi kesalahan pada server."
    });
  }
}
