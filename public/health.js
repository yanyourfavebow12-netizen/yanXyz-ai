export default function handler(_req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    configured: Boolean(process.env.GEMINI_API_KEY),
    provider: "Google Gemini",
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash"
  });
}
