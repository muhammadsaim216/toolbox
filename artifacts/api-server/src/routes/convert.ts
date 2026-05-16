import { Router } from "express";
import multer from "multer";
import path from "path";
import XLSX from "xlsx";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

function csvToJson(csvText: string): Record<string, string>[] {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length === 0) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = values[i] ?? ""; });
    return row;
  });
}

function jsonToCsv(data: Record<string, unknown>[]): string {
  if (!Array.isArray(data) || data.length === 0) return "";
  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => {
      const val = String(row[h] ?? "");
      return val.includes(",") || val.includes('"') ? `"${val.replace(/"/g, '""')}"` : val;
    }).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

router.post("/convert/image", upload.single("file"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }
  const format = (req.body.format as string) || "png";
  const allowed = ["jpg", "jpeg", "png", "webp", "gif"];
  if (!allowed.includes(format)) { res.status(400).json({ error: "Unsupported format" }); return; }

  try {
    const sharp = (await import("sharp")).default;
    const outputFormat = format === "jpg" ? "jpeg" : format as "png" | "webp" | "gif" | "jpeg";
    const buf = await sharp(req.file.buffer)[outputFormat]().toBuffer();
    const mime = format === "jpg" || format === "jpeg" ? "image/jpeg" : `image/${format}`;
    res.setHeader("Content-Type", mime);
    res.setHeader("Content-Disposition", `attachment; filename="converted.${format === "jpeg" ? "jpg" : format}"`);
    res.send(buf);
  } catch (err) {
    req.log.error({ err }, "Image conversion failed");
    res.status(500).json({ error: "Image conversion failed" });
  }
});

router.post("/convert/image-resize", upload.single("file"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }
  const width = req.body.width ? parseInt(req.body.width as string, 10) : undefined;
  const height = req.body.height ? parseInt(req.body.height as string, 10) : undefined;
  const quality = req.body.quality ? Math.min(100, Math.max(1, parseInt(req.body.quality as string, 10))) : 85;

  try {
    const sharp = (await import("sharp")).default;
    const ext = path.extname(req.file.originalname).toLowerCase().slice(1) || "png";
    const outExt = ext === "jpg" ? "jpeg" : ext;
    let pipeline = sharp(req.file.buffer).resize(width || null, height || null, { fit: "inside", withoutEnlargement: true });
    if (outExt === "jpeg") pipeline = pipeline.jpeg({ quality });
    else if (outExt === "png") pipeline = pipeline.png({ compressionLevel: Math.round((100 - quality) / 11) });
    else if (outExt === "webp") pipeline = pipeline.webp({ quality });
    const buf = await pipeline.toBuffer();
    res.setHeader("Content-Type", `image/${outExt}`);
    res.setHeader("Content-Disposition", `attachment; filename="resized.${ext}"`);
    res.send(buf);
  } catch (err) {
    req.log.error({ err }, "Image resize failed");
    res.status(500).json({ error: "Image resize failed" });
  }
});

router.post("/convert/csv-to-xlsx", upload.single("file"), (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }
  try {
    const csvText = req.file.buffer.toString("utf8");
    const wb = XLSX.read(csvText, { type: "string" });
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.xlsx"');
    res.send(buf);
  } catch (err) {
    req.log.error({ err }, "CSV to XLSX failed");
    res.status(500).json({ error: "Conversion failed" });
  }
});

router.post("/convert/xlsx-to-csv", upload.single("file"), (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }
  try {
    const wb = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const csv = XLSX.utils.sheet_to_csv(sheet);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.csv"');
    res.send(csv);
  } catch (err) {
    req.log.error({ err }, "XLSX to CSV failed");
    res.status(500).json({ error: "Conversion failed" });
  }
});

router.post("/convert/json-to-csv", upload.single("file"), (req, res) => {
  try {
    let jsonText: string;
    if (req.file) {
      jsonText = req.file.buffer.toString("utf8");
    } else if (req.body.json) {
      jsonText = req.body.json as string;
    } else {
      res.status(400).json({ error: "No JSON provided" }); return;
    }

    const data = JSON.parse(jsonText);
    if (!Array.isArray(data)) { res.status(400).json({ error: "JSON must be an array of objects" }); return; }
    const csv = jsonToCsv(data as Record<string, unknown>[]);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.csv"');
    res.send(csv);
  } catch (err) {
    req.log.error({ err }, "JSON to CSV failed");
    res.status(500).json({ error: "Conversion failed — make sure your JSON is valid" });
  }
});

router.post("/convert/csv-to-json", upload.single("file"), (req, res) => {
  try {
    let csvText: string;
    if (req.file) {
      csvText = req.file.buffer.toString("utf8");
    } else if (req.body.csv) {
      csvText = req.body.csv as string;
    } else {
      res.status(400).json({ error: "No CSV provided" }); return;
    }

    const data = csvToJson(csvText);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.json"');
    res.send(JSON.stringify(data, null, 2));
  } catch (err) {
    req.log.error({ err }, "CSV to JSON failed");
    res.status(500).json({ error: "Conversion failed" });
  }
});

export default router;
