require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Inisialisasi Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Menganalisa pesan dari user dan mengekstrak entitas lamaran kerja
 * @param {string} message - Pesan teks dari WhatsApp
 * @param {string} currentDate - Tanggal hari ini
 * @returns {Promise<Object>} - Mengembalikan object dengan format { intent, data }
 */
async function parseJobMessage(message, currentDate) {
    // Memilih model (Ternyata versi 1.5 sudah ditarik/unsupported untuk API key ini. Berpindah ke gemini-2.0-flash yang aktif saat ini)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
Anda adalah AI asisten untuk membantu mengekstrak informasi lamaran pekerjaan dari pesan pengguna (Bahasa Indonesia).
Tanggal hari ini adalah: ${currentDate}.

Tugas Anda adalah:
1. Pahami isi teks pesan pengguna.
2. Tentukan tujuan pesannya (Intent):
   - "ADD": Jika user menginformasikan lamaran kerja baru (contoh keyword: daftar, lamar, apply, baru).
   - "UPDATE": Jika user ingin mengupdate status lamaran yang sudah ada (contoh keyword: update, status, sekarang, sudah, lolos, masuk tahap).
   - "SUMMARY": Jika user meminta ringkasan, rangkuman, total, atau summary dari lamaran kerja mereka.
   - "OTHER": Jika pesan tidak berkaitan dengan rekrutmen atau lamaran kerja.
3. Ekstrak entitas dari pesan menjadi format JSON dengan struktur berikut:
{
  "intent": "ADD" atau "UPDATE" atau "SUMMARY" atau "OTHER",
  "data": {
    "Tanggal": "...",
    "Perusahaan": "...",
    "Posisi": "...",
    "Estimasi_Gaji": "...",
    "Status": "...",
    "Catatan": "..."
  }
}

Aturan ekstraksi "data":
- "Tanggal": Isi dengan tanggal terjadinya peristiwa. Jika user bilang "hari ini", isi dengan "${currentDate}".
- "Perusahaan": Nama perusahaan tempat melamar (wajib diisi jika ADD atau UPDATE).
- "Posisi": Posisi pekerjaan yang dilamar (string kosong jika tidak ada).
- "Estimasi_Gaji": Jika user menyebut angka gaji, masukkan ke sini, e.g. "8-10 juta".
- "Status": Status lamaran. Jika ADD, biasanya "Applied", "Berkas", "Tertunda", atau sesuai teks (contohnya "interview"). Jika UPDATE, ekstrak status terbarunya (misalkan "User Interview", "Lolos", "Ditolak", dll).
- "Catatan": Jika ada teks tambahan yang tidak masuk field lain, gabungkan di sini.
- Jika ada field yang tidak disebutkan di chat, isi dengan string kosong "".

Pastikan output yang Anda berikan MURNI JSON valid, tanpa format markdown, tanpa tag \`\`\`json. Valid JSON Object.

Pesan Pengguna: "${message}"
`;

    try {
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Membersihkan output dari tag markdown jika Gemini masih keras kepala
        let cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const jsonResult = JSON.parse(cleanedJson);
        return jsonResult;
    } catch (error) {
        console.error("Error saat memanggil Gemini API:", error);
        throw error;
    }
}

module.exports = { parseJobMessage };
