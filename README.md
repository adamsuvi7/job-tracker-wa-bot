<div align="center">

# 🤖 Job Application Tracker — WhatsApp Bot

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-Powered-4285F4?style=for-the-badge&logo=google)](https://aistudio.google.com)
[![Google Sheets](https://img.shields.io/badge/Google_Sheets-Integrated-34A853?style=for-the-badge&logo=google-sheets)](https://sheets.google.com)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Bot-25D366?style=for-the-badge&logo=whatsapp)](https://whatsapp.com)

A smart WhatsApp bot powered by **Google Gemini AI** that automatically logs and updates job application statuses in Google Spreadsheet using natural language messages.

</div>

---

## ✨ Features

- 💬 **Natural Language Processing** — Send messages in plain conversation style
- 🤖 **AI-Powered Extraction** — Gemini AI extracts key info (company, role, salary, status)
- 📊 **Google Sheets Integration** — Auto-saves and updates your spreadsheet
- 🔄 **Smart Update Detection** — Detects if you're adding new or updating existing entries
- 📅 **Auto Timestamp** — Records date and last-updated time automatically
- 🇮🇩 **Supports Indonesian** — Understands natural Bahasa Indonesia messages

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Runtime | Node.js |
| AI Model | Google Gemini AI (`@google/generative-ai`) |
| WhatsApp | whatsapp-web.js |
| Spreadsheet | Google Sheets API (`google-spreadsheet`) |
| Auth | Google Service Account (`google-auth-library`) |

---

## 💡 How It Works

```
You send a WhatsApp message
        ↓
Gemini AI extracts structured data
(company, position, salary, status)
        ↓
Bot checks if entry exists in Sheets
        ↓
Adds NEW entry  OR  Updates EXISTING entry
        ↓
Bot replies with confirmation ✅
```

---

## 📋 Example Usage

**Adding a new application:**
```
Hari ini daftar ODP BNI gaji 8-10 juta sekarang tahap interview
```
Bot saves to Google Sheets:
| Date | Company | Position | Est. Salary | Status | Last Update |
|------|---------|----------|-------------|--------|-------------|
| 2024-01-15 | BNI | ODP | 8-10 juta | interview | 2024-01-15 10:30 |

**Updating an application:**
```
Update lamaran BNI sekarang lolos interview dan masuk tahap user interview
```
Bot updates the BNI row → Status: `user interview` ✅

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- Google Cloud Account
- Google Gemini API Key

### Step 1 — Clone the Repository

```bash
git clone https://github.com/adamsuvi7/job-tracker-wa-bot.git
cd job-tracker-wa-bot
npm install
```

### Step 2 — Get Gemini API Key
Get your free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Step 3 — Setup Google Service Account & Sheets

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → Create a new project
2. Enable **Google Sheets API**
3. Go to **APIs & Services → Credentials → Create Service Account**
4. Download the JSON key file (contains `client_email` and `private_key`)
5. Create a new **Google Spreadsheet**
6. **Share** the spreadsheet with the Service Account email (`client_email`) as **Editor**
7. Copy the **Spreadsheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID_HERE]/edit
   ```
8. Create headers in **Row 1**:
   | A | B | C | D | E | F | G |
   |---|---|---|---|---|---|---|
   | Tanggal | Perusahaan | Posisi | Estimasi Gaji | Status | Catatan | Last Update |

### Step 4 — Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GOOGLE_SPREADSHEET_ID=your_spreadsheet_id_here
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> ⚠️ **Important:** Never commit your `.env` file! It's already in `.gitignore`.

### Step 5 — Run the Bot

```bash
node index.js
```

A **QR Code** will appear in the terminal. Scan it with your WhatsApp (like WhatsApp Web).

The bot is now running! 🎉

---

## 📁 Project Structure

```
job-tracker-wa-bot/
├── index.js       # Main bot entry point
├── ai.js          # Gemini AI integration & data extraction
├── sheets.js      # Google Sheets read/write operations
├── .env.example   # Environment variables template
└── package.json
```

---

## 📬 Contact

**Adam Suvi**
- 📧 Email: adamsuvi7@gmail.com
- 🌐 Portfolio: [adamsuvi-portfolio.vercel.app](https://adamsuvi-portfolio.vercel.app)
- 🐙 GitHub: [@adamsuvi7](https://github.com/adamsuvi7)

---

<div align="center">
Made with ❤️ by Adam Suvi • Powered by Google Gemini AI
</div>
