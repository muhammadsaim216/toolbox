import { Router } from "express";

const router = Router();

router.post("/tools/word-count", (req, res) => {
  const { text } = req.body as { text: string };
  if (typeof text !== "string") {
    res.status(400).json({ error: "text is required" });
    return;
  }

  const trimmed = text.trim();
  const words = trimmed === "" ? 0 : trimmed.split(/\s+/).filter(Boolean).length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const sentences = trimmed === "" ? 0 : (trimmed.match(/[^.!?]*[.!?]+/g) || []).length || (trimmed.length > 0 ? 1 : 0);
  const paragraphs = trimmed === "" ? 0 : trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length || (trimmed.length > 0 ? 1 : 0);
  const readingTimeMinutes = Math.max(0.1, words / 200);

  res.json({ words, characters, charactersNoSpaces, sentences, paragraphs, readingTimeMinutes: Math.round(readingTimeMinutes * 10) / 10 });
});

router.post("/tools/case-convert", (req, res) => {
  const { text, mode } = req.body as { text: string; mode: string };
  if (typeof text !== "string" || typeof mode !== "string") {
    res.status(400).json({ error: "text and mode are required" });
    return;
  }

  let result = text;
  switch (mode) {
    case "uppercase":
      result = text.toUpperCase();
      break;
    case "lowercase":
      result = text.toLowerCase();
      break;
    case "titlecase":
      result = text.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
      break;
    case "sentencecase":
      result = text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
      break;
    case "camelcase":
      result = text
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, c: string) => c.toUpperCase());
      break;
    case "snakecase":
      result = text
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_]/g, "")
        .toLowerCase();
      break;
    case "kebabcase":
      result = text
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9-]/g, "")
        .toLowerCase();
      break;
    default:
      res.status(400).json({ error: "invalid mode" });
      return;
  }

  res.json({ result });
});

router.post("/tools/base64", (req, res) => {
  const { text, mode } = req.body as { text: string; mode: string };
  if (typeof text !== "string" || typeof mode !== "string") {
    res.status(400).json({ error: "text and mode are required" });
    return;
  }

  if (mode === "encode") {
    const result = Buffer.from(text, "utf8").toString("base64");
    res.json({ result });
  } else if (mode === "decode") {
    try {
      const result = Buffer.from(text, "base64").toString("utf8");
      res.json({ result });
    } catch {
      res.status(400).json({ error: "Invalid base64 string" });
    }
  } else {
    res.status(400).json({ error: "mode must be encode or decode" });
  }
});

router.post("/tools/url-encode", (req, res) => {
  const { text, mode } = req.body as { text: string; mode: string };
  if (typeof text !== "string" || typeof mode !== "string") {
    res.status(400).json({ error: "text and mode are required" });
    return;
  }

  if (mode === "encode") {
    res.json({ result: encodeURIComponent(text) });
  } else if (mode === "decode") {
    try {
      res.json({ result: decodeURIComponent(text) });
    } catch {
      res.status(400).json({ error: "Invalid URL encoded string" });
    }
  } else {
    res.status(400).json({ error: "mode must be encode or decode" });
  }
});

router.post("/tools/json-format", (req, res) => {
  const { text } = req.body as { text: string };
  if (typeof text !== "string") {
    res.status(400).json({ error: "text is required" });
    return;
  }

  try {
    const parsed = JSON.parse(text);
    const result = JSON.stringify(parsed, null, 2);
    res.json({ result, valid: true, error: null });
  } catch (err) {
    const message = err instanceof SyntaxError ? err.message : "Invalid JSON";
    res.json({ result: text, valid: false, error: message });
  }
});

router.get("/tools/stats", (_req, res) => {
  res.json({
    totalTools: 12,
    categories: [
      { name: "Image Tools", count: 2 },
      { name: "Spreadsheet Tools", count: 4 },
      { name: "Text Tools", count: 4 },
      { name: "Developer Tools", count: 2 },
    ],
  });
});

export default router;
