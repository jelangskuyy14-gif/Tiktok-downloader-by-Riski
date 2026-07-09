const form = document.getElementById("downloadForm");
const input = document.getElementById("videoUrl");
const formMessage = document.getElementById("formMessage");
const resultCard = document.getElementById("resultCard");
const resultTitle = document.getElementById("resultTitle");
const resultBadge = document.getElementById("resultBadge");
const videoTitle = document.getElementById("videoTitle");
const videoAuthor = document.getElementById("videoAuthor");
const videoStatus = document.getElementById("videoStatus");
const resultNote = document.getElementById("resultNote");
const openOriginalBtn = document.getElementById("openOriginalBtn");
const openEmbedBtn = document.getElementById("openEmbedBtn");
const copyLinkBtn = document.getElementById("copyLinkBtn");

function isTikTokUrl(value) {
  return /tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com/i.test(value);
}

function setLinkState(element, href, disabled = false) {
  element.href = href || "#";
  element.setAttribute("aria-disabled", disabled ? "true" : "false");
}

function renderResult(data = {}, note = "", mode = "Respons backend") {
  resultTitle.textContent = "Hasil dari backend";
  resultBadge.textContent = mode;
  videoTitle.textContent = data.title || "Tidak ada judul";
  videoAuthor.textContent = data.author || "Tidak ada author";
  videoStatus.textContent = data.provider || "Backend aktif";
  resultNote.textContent = note || "Respons berhasil diterima dari server.";

  setLinkState(openOriginalBtn, data.sourceUrl, !data.sourceUrl);
  setLinkState(openEmbedBtn, data.embedUrl, !data.embedUrl);
  resultCard.classList.remove("hidden");
}

async function copyCurrentLink() {
  const value = openOriginalBtn.getAttribute("href");

  if (!value || value === "#") {
    formMessage.textContent = "Belum ada link hasil yang bisa disalin.";
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    formMessage.textContent = "Link asli berhasil disalin.";
  } catch (_error) {
    formMessage.textContent = "Gagal menyalin link. Coba salin manual dari tombol hasil.";
  }
}

copyLinkBtn.addEventListener("click", copyCurrentLink);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = input.value.trim();

  if (!url) {
    formMessage.textContent = "Silakan masukkan link TikTok terlebih dahulu.";
    resultCard.classList.add("hidden");
    return;
  }

  if (!isTikTokUrl(url)) {
    formMessage.textContent =
      "Link belum terlihat seperti URL TikTok. Coba masukkan link video TikTok yang valid.";
    resultCard.classList.add("hidden");
    return;
  }

  formMessage.textContent = "Sedang memproses link melalui backend...";
  resultCard.classList.add("hidden");

  try {
    const response = await fetch("/api/download", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      formMessage.textContent = result.error || "Terjadi kesalahan saat memproses link.";
      resultCard.classList.add("hidden");
      return;
    }

    formMessage.textContent = result.message || "Link berhasil diproses oleh backend.";
    renderResult(result.data, result.note, result.data?.provider || "Respons backend");
  } catch (_error) {
    formMessage.textContent = "Backend tidak dapat dihubungi. Pastikan server Node.js sedang berjalan.";
    resultCard.classList.add("hidden");
  }
});
