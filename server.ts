import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import * as cheerio from "cheerio";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for scraping
  app.post("/api/scrape", async (req, res) => {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      const response = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        },
        timeout: 10000,
      });

      const $ = cheerio.load(response.data);
      const pdfs: { title: string; url: string }[] = [];

      $("a").each((_, element) => {
        const href = $(element).attr("href");
        if (!href) return;

        const isPdfLink = href.toLowerCase().endsWith(".pdf");
        const isDownloadHandler = href.toLowerCase().includes("download.cfm");

        if (isPdfLink || isDownloadHandler) {
          let title = $(element).text().trim();
          const row = $(element).closest("tr");
          const rowText = row.length ? row.text().trim().replace(/\s+/g, " ") : "";

          // For download.cfm, only include if the row mentions .pdf or it's clearly a document
          if (isDownloadHandler && !isPdfLink && !rowText.toLowerCase().includes(".pdf")) {
            // Skip if it doesn't look like a PDF
            return;
          }

          // If title is empty or just an icon, try to find it in the row
          if (!title || title.length < 3) {
            if (row.length) {
              // Try to find something that looks like a filename or a title
              const pdfMatch = rowText.match(/([a-zA-Z0-9_-]+\.pdf)/i);
              if (pdfMatch) {
                const parts = rowText.split(pdfMatch[0]);
                title = parts[1]?.trim().split("  ")[0] || pdfMatch[0];
                // If it's still messy or too short, use the filename + some context
                if (title.length < 5) title = rowText.substring(0, 150);
              } else {
                title = rowText.substring(0, 150);
              }
            }
          }

          if (!title) title = path.basename(href);
          if (title.length > 200) title = title.substring(0, 197) + "...";

          let absoluteUrl = href;
          try {
            absoluteUrl = new URL(href, url).href;
          } catch (e) {
            console.error("Error parsing URL:", href, e);
          }

          pdfs.push({ title, url: absoluteUrl });
        }
      });

      // Remove duplicates
      const uniquePdfs = Array.from(new Set(pdfs.map(p => p.url)))
        .map(u => pdfs.find(p => p.url === u)!);

      // Find pagination links
      const nextPages: { label: string; url: string }[] = [];
      $("a").each((_, element) => {
        const href = $(element).attr("href");
        const label = $(element).text().trim();
        if (href && href.includes("QDOCS_cursor=")) {
          let absoluteUrl = href;
          try {
            absoluteUrl = new URL(href, url).href;
          } catch (e) {}
          
          // Only add if not already in nextPages
          if (!nextPages.find(p => p.url === absoluteUrl)) {
            nextPages.push({ label: label || "Next", url: absoluteUrl });
          }
        }
      });

      res.json({ pdfs: uniquePdfs, nextPages });
    } catch (error: any) {
      console.error("Scraping error:", error.message);
      res.status(500).json({ error: "Failed to scrape the website: " + error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
