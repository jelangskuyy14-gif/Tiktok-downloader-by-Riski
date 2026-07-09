# tiktok downloader by Riski

Website TikTok downloader dengan tampilan modern hitam-ungu-putih, frontend statis, dan backend `Node.js + Express`.

## Cocok untuk

- publik kecil
- demo internal
- sekitar 10 sampai 20 user ringan

## Fitur saat ini

- halaman landing responsif
- form input link TikTok
- backend API `POST /api/download`
- validasi URL TikTok
- rate limit dasar untuk publik kecil
- header keamanan dasar dengan `helmet`
- kompresi respons dengan `compression`
- endpoint `GET /api/health`

## Catatan penting

Versi ini sudah punya backend dan bisa dipakai publik kecil. Namun tombol unduh MP4 atau MP3 langsung belum diaktifkan. Backend saat ini mengambil metadata video dan menampilkan hasil ke UI. Jika ingin unduhan file langsung, Anda perlu integrasi tambahan ke layanan pemroses video yang Anda pilih.

## Jalankan lokal

```bash
npm install
npm start
```

Lalu buka:

```bash
http://localhost:3000
```

## Deploy

Project ini cocok dideploy ke:

- Render
- Railway
- VPS Node.js

Start command:

```bash
npm start
```

## Struktur file

- `index.html`
- `style.css`
- `script.js`
- `server.js`
- `package.json`
