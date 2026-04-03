require('dotenv').config();
const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');

// Inisialisasi authentikasi menggunakan Service Account
const serviceAccountAuth = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Memperbaiki format newline dari .env
    scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
    ],
});

let doc;

async function initSheet() {
    if (!doc) {
        doc = new GoogleSpreadsheet(process.env.GOOGLE_SPREADSHEET_ID, serviceAccountAuth);
        await doc.loadInfo();
        console.log(`Berhasil memuat Spreadsheet: ${doc.title}`);
    }
    return doc;
}

/**
 * Helpers / Utils untuk memastika sheet valid.
 */
async function getSheet() {
    const document = await initSheet();
    // Secara default, ambil worksheet yang pertama
    return document.sheetsByIndex[0];
}

/**
 * Menambahkan baris baru untuk data lamaran
 * @param {Object} jobData 
 */
async function addJobApplication(jobData) {
    const sheet = await getSheet();
    
    // Struktur baris yang akan dimasukkan ke spreadsheet. Pastikan header sesuai.
    // Kolom: Tanggal, Perusahaan, Posisi, Estimasi Gaji, Status, Catatan, Last Update
    const newRow = {
        'Tanggal': jobData.Tanggal || '',
        'Perusahaan': jobData.Perusahaan || '',
        'Posisi': jobData.Posisi || '',
        'Estimasi Gaji': jobData.Estimasi_Gaji || '',
        'Status': jobData.Status || '',
        'Catatan': jobData.Catatan || '',
        'Last Update': jobData.Last_Update || ''
    };

    await sheet.addRow(newRow);
    return true;
}

/**
 * Mengupdate data lamaran berdasarkan nama Perusahaan
 * @param {string} filterCompany - Nama perusahaan untuk dicari (case insensitive)
 * @param {Object} updateData - Data yang akan diperbarui (saat ini dominan Status & Last Update)
 * @returns {Object|null} - Mengembalikan data sebelumnya atau null jika gagal
 */
async function updateJobApplication(filterCompany, updateData) {
    const sheet = await getSheet();
    
    // Tarik semua baris dari sheet. (limitasi performa: tarik seluruh data. Cukup aman untuk tracker pribadi)
    const rows = await sheet.getRows();
    
    let targetRow = null;

    // Cari baris terakhir yang cocok dengan nama perusahaan (last matched row)
    for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i];
        const companyName = row.get('Perusahaan');
        
        if (companyName && companyName.toLowerCase().includes(filterCompany.toLowerCase())) {
            targetRow = row;
            break;
        }
    }

    if (!targetRow) {
        return null; // Tidak menemukan baris yang cocok
    }

    // Update fields
    if (updateData.Status) {
        targetRow.assign({ 'Status': updateData.Status });
    }
    if (updateData.Last_Update) {
        targetRow.assign({ 'Last Update': updateData.Last_Update });
    }

    await targetRow.save();

    return {
        Perusahaan: targetRow.get('Perusahaan'),
        Status: targetRow.get('Status')
    };
}

/**
 * Membaca seluruh data dari spreadsheet dan menghitung statistik lamaran
 * @returns {Object} - Objek berisi statistik total, interview, reject, dan offer
 */
async function getJobSummary() {
    const sheet = await getSheet();
    const rows = await sheet.getRows();

    let summary = {
        total: rows.length,
        interview: 0,
        reject: 0,
        offer: 0
    };

    for (const row of rows) {
        const status = row.get('Status')?.toLowerCase() || '';
        
        // Cek keyword status
        if (status.includes('interview')) {
            summary.interview++;
        } else if (status.includes('reject') || status.includes('ditolak') || status.includes('gagal')) {
            summary.reject++;
        } else if (status.includes('offer') || status.includes('offering') || status.includes('diterima')) {
            summary.offer++;
        }
    }

    return summary;
}

module.exports = {
    addJobApplication,
    updateJobApplication,
    getJobSummary
};
