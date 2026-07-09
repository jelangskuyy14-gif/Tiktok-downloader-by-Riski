const express = require("express");
const path = require("path");
const helmet = require("helmet");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;
const APP_NAME = "tiktok downloader by Riski";
const MAX_URL_LENGTH = 500;
const REQUEST_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 60;

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(compression());
app.use(express.json({ limit: "10kb" }));
app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

const apiLimiter = rateLimit({
  windowMs: REQUEST_WINDOW_MS,
  max: MAX_REQUESTS_PER_WINDOW,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error:
      "Terlalu banyak request dari koneksi ini. Coba lagi beberapa menit lagi."
  }
});

app.use("/api", apiLimiter);

function isTikTokUrl(value = "") {
  return /tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com/i.test(value);
}

function normalizeTikTokUrl(value = "") {
  return value.trim();
}

function looksLikeHttpUrl(value = "") {
  try {
    const parsedUrl = new URL(value);
    return ["http:", "https:"].includes(parsedUrl.protocol);
  } catch (_error) {
    return false;
  }
}

function extractVideoId(value = "") {
  const match = value.match(/\/video\/(\d+)/i);
  return match ? match[1] : null;
}

async function fetchTikTokOEmbed(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0",
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Backend aktif",
    appName: APP_NAME,
    audience: "Publik kecil hingga sekitar 20 user",
    timestamp: new Date().toISOString()
  });
});

app.post("/api/download", async (req, res) => {
  const rawUrl = req.body?.url;
  const url = normalizeTikTokUrl(rawUrl);

  if (!url) {
    return res.status(400).json({
      success: false,
      error: "Link TikTok wajib diisi."
    });
  }

  if (typeof rawUrl !== "string") {
    return res.status(400).json({
      success: false,
      error: "Format request tidak valid."
    });
  }

  if (url.length > MAX_URL_LENGTH) {
    return res.status(400).json({
      success: false,
      error: "Link terlalu panjang. Gunakan URL TikTok yang normal."
    });
  }

  if (!looksLikeHttpUrl(url)) {
    return res.status(400).json({
      success: false,
      error: "Link harus dimulai dengan http:// atau https://"
    });
  }

  if (!isTikTokUrl(url)) {
    return res.status(400).json({
      success: false,
      error: "URL harus berupa link TikTok yang valid."
    });
  }

  const videoId = extractVideoId(url);

  try {
    const oembed = await fetchTikTokOEmbed(url);

    return res.json({
      success: true,
      message: "Link TikTok berhasil diproses oleh backend.",
      data: {
        sourceUrl: url,
        embedUrl: oembed.embed_product_id
          ? `https://www.tiktok.com/embed/v2/${oembed.embed_product_id}`
          : url,
        title: oembed.title || `Video TikTok ${videoId || ""}`.trim(),
        author: oembed.author_name || "Kreator TikTok",
        thumbnail: oembed.thumbnail_url || "",
        provider: "TikTok oEmbed",
        videoId: videoId || oembed.embed_product_id || null
      },
      appName: APP_NAME,
      note:
        "Backend publik kecil sudah aktif dan berhasil mengambil metadata. Untuk download MP4/MP3 langsung, Anda masih perlu menyambungkan endpoint ini ke layanan pemroses video yang Anda pilih."
    });
  } catch (_error) {
    return res.json({
      success: true,
      message: "Backend aktif. Metadata eksternal sedang tidak tersedia, jadi sistem memakai mode cadangan.",
      data: {
        sourceUrl: url,
        embedUrl: videoId ? `https://www.tiktok.com/embed/v2/${videoId}` : url,
        title: `Video TikTok ${videoId || "Siap Diproses"}`,
        author: "TikTok User",
        thumbnail: "",
        provider: "Fallback backend",
        videoId
      },
      appName: APP_NAME,
      note:
        "Server publik kecil Anda berjalan normal. Jika ingin unduhan file MP4/MP3 otomatis, tambahkan integrasi backend ke API atau service pemroses video yang sesuai."
    });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      error: "Body JSON tidak valid."
    });
  }

  return res.status(500).json({
    success: false,
    error: "Terjadi kesalahan pada server."
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`${APP_NAME} berjalan di http://127.0.0.1:${PORT}`);
});
