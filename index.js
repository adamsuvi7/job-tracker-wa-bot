require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { parseJobMessage } = require('./ai');
const { addJobApplication, updateJobApplication, getJobSummary } = require('./sheets');

// Helper fungsi untuk tanggal format YYYY-MM-DD HH:MM:SS
function getCurrentDateTime() {
    const now = new Date();
    return now.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
}

function getCurrentDate() {
    const now = new Date();
    return now.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' });
}

// Inisialisasi Telegram Bot Client
const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
    console.error("FATAL ERROR: TELEGRAM_BOT_TOKEN tidak ditemukan di file .env");
    process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

console.log('Bot Telegram berhasil berjalan dan siap menerima pesan!');

// Menyimpan Set ID pesan agar tidak memproses pesan yang sama berulang kali (meski jarang di Telegram)
const processedMessageIds = new Set();

bot.on('message', async (msg) => {
    const chatId = msg.chat.id.toString();
    const messageId = msg.message_id;
    const incomingText = msg.text ? msg.text.trim() : '';

    // Sebagai Tracker Privat, Bot HANYA membalas pesan dari Chat ID milik Anda sendiri!
    const myChatId = process.env.MY_CHAT_ID;
    
    if (!myChatId) {
        console.warn("\n[WARNING] MY_CHAT_ID belum di-set di .env. Bot akan merespons siapa saja (TIDAK AMAN UNTUK PUBLIK).");
    } else if (chatId !== myChatId) {
        console.log(`Pesan ditolak dari Chat ID tidak dikenal: ${chatId}`);
        return; // Abaikan pesan dari orang lain
    }

    if (!incomingText) return;

    // Cegah duplikasi proses
    if (processedMessageIds.has(messageId)) {
        return;
    }
    processedMessageIds.add(messageId);

    try {
        console.log(`\n[+] Menerima Pesan Telegram: "${incomingText}"`);

        // 1. Panggil Gemini AI untuk parsing teks -> JSON
        const parsedData = await parseJobMessage(incomingText, getCurrentDate());
        
        console.log(`[AI Intention]: ${parsedData.intent}`);
        console.log(`[AI Extracted]:`, parsedData.data);

        if (parsedData.intent === 'ADD') {
            // 2a. Insert Data ke Google Spreadsheet
            const jobData = parsedData.data;
            jobData.Last_Update = getCurrentDateTime();
            
            // Jika tanggal kosong dari Gemini (misal tidak terdeteksi context hari ini), gunakan hari ini
            if (!jobData.Tanggal) jobData.Tanggal = getCurrentDate();

            await addJobApplication(jobData);
            
            const replyMessage = `✅ Lamaran berhasil dicatat:\n🏢 Perusahaan: ${jobData.Perusahaan || '-'}\n👨‍💻 Posisi: ${jobData.Posisi || '-'}\n📌 Status: ${jobData.Status || '-'}`;
            await bot.sendMessage(chatId, replyMessage);
            console.log(`Sukses mencatat lamaran.`);

        } else if (parsedData.intent === 'UPDATE') {
            // 2b. Update Data di Google Spreadsheet
            const jobData = parsedData.data;

            if (!jobData.Perusahaan) {
                await bot.sendMessage(chatId, '⚠️ Mohon sertakan nama perusahaan yang ingin di-update lamarannya.');
                console.log(`Gagal update: Nama perusahaan tidak terdeteksi.`);
                return;
            }

            const updateData = {};
            if (jobData.Status) updateData.Status = jobData.Status;
            updateData.Last_Update = getCurrentDateTime();
            
            const result = await updateJobApplication(jobData.Perusahaan, updateData);

            if (result) {
                const replyMessage = `✅ Status lamaran ${result.Perusahaan} berhasil diperbarui menjadi: *${result.Status}*`;
                await bot.sendMessage(chatId, replyMessage, { parse_mode: 'Markdown' });
                console.log(`Sukses mengupdate lamaran ${result.Perusahaan}.`);
            } else {
                await bot.sendMessage(chatId, `❌ Gagal menemukan data lamaran untuk perusahaan yang mirip dengan: ${jobData.Perusahaan}.`);
                console.log(`Gagal update: Perusahaan ${jobData.Perusahaan} tidak ditemukan di sheet.`);
            }

        } else if (parsedData.intent === 'SUMMARY') {
            // 2c. Ambil Summary Data
            console.log(`Mengambil summary lamaran dari Spreadsheet...`);
            const summary = await getJobSummary();
            const replyMessage = `📊 *Summary Lamaran:*\n\n📝 Total Apply: ${summary.total}\n🗣️ Interview: ${summary.interview}\n❌ Reject: ${summary.reject}\n🎉 Offer: ${summary.offer}`;
            
            await bot.sendMessage(chatId, replyMessage, { parse_mode: 'Markdown' });
            console.log(`Sukses mengirim summary.`);

        } else if (parsedData.intent === 'OTHER') {
            // Jangan respon jika bukan tentang pekerjaan
            console.log('Pesan bukan tentang lamaran pekerjaan, diabaikan.');
        } else {
            console.log('Intent tidak dikenali:', parsedData.intent);
        }

    } catch (error) {
        console.error('Terjadi error saat memproses pesan:', error);
        await bot.sendMessage(chatId, `❌ Terjadi error saat memproses permintaan Anda.`);
    }
});
