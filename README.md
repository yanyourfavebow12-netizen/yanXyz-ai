# yanXyz AI

Website chatbot AI full-stack dengan UI minimalis modern. Pengunjung tidak perlu memasukkan API Key. Backend menggunakan Google Gemini API; kunci disimpan sebagai environment variable di server.

## Kebutuhan
- Node.js 20 atau lebih baru
- Koneksi internet pada server
- Gemini API key dari Google AI Studio (gunakan paket/free tier jika tersedia untuk akun dan wilayah Anda)

## Menjalankan di komputer sendiri
1. Ekstrak folder project.
2. Buka terminal di folder `yanxyz-ai`.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `GEMINI_API_KEY` di `.env` dengan kunci milik developer/server.
6. Jalankan `npm start`.
7. Buka `http://localhost:3000`.

## Deploy
Deploy folder ini ke hosting Node.js yang mendukung Node 20+. Atur environment variables di dashboard hosting:
- `GEMINI_API_KEY`: API key milik developer
- `GEMINI_MODEL`: opsional, default `gemini-2.5-flash`
- `PORT`: biasanya diatur otomatis oleh hosting

Jangan upload file `.env` ke GitHub dan jangan pernah menaruh API key di `public/app.js`, HTML, atau CSS.

## Catatan free tier
Free tier, model yang tersedia, kuota, dan batas penggunaan ditentukan Google dan dapat berubah. Aplikasi ini tidak menjanjikan kuota tanpa batas. Jika model default tidak tersedia untuk akun Anda, ubah `GEMINI_MODEL` ke model yang didukung pada dashboard/API Google AI Studio.

## Endpoint
- `GET /api/health` — status konfigurasi server
- `POST /api/chat` — mengirim riwayat pesan ke model AI

## Batasan versi awal
- Riwayat chat disimpan sementara di memori browser; belum tersimpan ke database.
- Tidak ada akun pengguna.
- Rate limit awal: 12 permintaan per menit per alamat IP.
