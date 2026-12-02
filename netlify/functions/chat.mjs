const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    let payload = {};
    try {
      payload = await req.json();
    } catch {
      payload = {};
    }
    const { message } = payload || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return json({ error: "Pesan tidak boleh kosong." }, 400);
    }

    if (message.length > 10000) {
      return json({ error: "Pesan terlalu panjang." }, 400);
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return json({ error: "GEMINI_API_KEY belum dipasang." }, 500);
    }

    const baseUrl = (
      process.env.GOOGLE_GEMINI_BASE_URL ||
      "https://generativelanguage.googleapis.com"
    ).replace(/\/+$/, "");

    const response = await fetch(
      `${baseUrl}/v1beta/models/gemini-2.5-flash:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return json(
        { error: data.error?.message || "Gemini API gagal." },
        response.status
      );
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("") || "AI tidak memberikan jawaban.";

    return json({ reply });
  } catch (error) {
    return json({ error: "Terjadi kesalahan pada server." }, 500);
  }
};
