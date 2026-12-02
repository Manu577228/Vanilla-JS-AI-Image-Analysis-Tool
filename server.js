import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const MODEL = process.env.GEMINI_MODEL || "gemini-4-hydrogen";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ANALYSIS_PROMPT =
  "Analyze this image in detail. Describe important visible objects, activities, context, colors, and notable visual features in clear paragraphs. Do not assume identities or sensitive attributes of people. State when information is uncertain.";

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

async function analyze(req, res) {
  const type = req.headers["content-type"]?.split(";")[0]?.trim().toLowerCase();
  if (!ALLOWED_TYPES.has(type)) {
    return sendJson(res, 415, { error: "Upload a JPEG, PNG, WebP or GIF image." });
  }
  const declaredLength = Number(req.headers["content-length"] || 0);
  if (declaredLength > MAX_IMAGE_BYTES) {
    return sendJson(res, 413, { error: "Image exceeds the 10 MB upload limit." });
  }

  const chunks = [];
  let size = 0;
  try {
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_IMAGE_BYTES) {
        return sendJson(res, 413, { error: "Image exceeds the 10 MB upload limit." });
      }
      chunks.push(chunk);
    }
  } catch {
    return sendJson(res, 400, { error: "Unable to read the image upload." });
  }
  if (size === 0) return sendJson(res, 400, { error: "Select a non-empty image." });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return sendJson(res, 503, { error: "Gemini API key is not configured. Set GEMINI_API_KEY in .env." });

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(MODEL) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: ANALYSIS_PROMPT },
              { inline_data: { mime_type: type, data: Buffer.concat(chunks).toString("base64") } }
            ]
          }],
          generationConfig: { maxOutputTokens: 2048 }
        }),
        signal: AbortSignal.timeout(45000)
      }
    );
    if (!response.ok) {
      console.error("Gemini HTTP status:", response.status);
      return sendJson(res, response.status === 429 ? 429 : 502, {
        error: "Gemini analysis failed. Check model availability, API access and quota."
      });
    }
    const data = await response.json();
    const analysis = data.candidates?.[0]?.content?.parts
      ?.filter(part => typeof part.text === "string" && !part.thought)
      .map(part => part.text)
      .join("\n")
      .trim();
    if (!analysis) return sendJson(res, 502, { error: "Gemini returned no analysis." });
    return sendJson(res, 200, { analysis });
  } catch (error) {
    console.error("Gemini request failed:", error?.name || "unknown error");
    return sendJson(res, 502, { error: "Unable to reach Gemini. Try again shortly." });
  }
}

createServer(async (req, res) => {
  const path = new URL(req.url || "/", "http://localhost").pathname;
  if (req.method === "GET" && (path === "/" || path === "/index.html")) {
    try {
      const html = await readFile(new URL("./index.html", import.meta.url));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "X-Content-Type-Options": "nosniff" });
      return res.end(html);
    } catch {
      return sendJson(res, 500, { error: "Unable to load the application." });
    }
  }
  if (req.method === "GET" && path === "/api/health") {
    return sendJson(res, 200, { service: "ai-image-analysis", status: "ok", configured: Boolean(process.env.GEMINI_API_KEY), model: MODEL });
  }
  if (path !== "/api/analyze") return sendJson(res, 404, { error: "Not found." });
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed." });
  return analyze(req, res);
}).listen(PORT, HOST, () => console.log(`Listening on http://${HOST}:${PORT}`));
