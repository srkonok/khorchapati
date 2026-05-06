# Khorchapati (খরচাপাতি) 🇧🇩

Bangladesh-first AI family cost-control mobile app.
**“টাকা গেল কোথায়? খরচাপাতি বলে দেবে।”**

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- Docker & Docker Compose
- Node.js v20+

### 2. Setup Environment
```bash
cp .env.example .env
```

### 3. Start Database
```bash
docker compose up -d
```

### 4. Setup Backend
```bash
# Install dependencies
npm install

# Apply initial migrations
npm run migration:up

# Seed Categories and Test User
npm run seed

# Start API
npm run start:dev
```

## 🛠 Tech Stack
- **Backend:** NestJS (Node.js), PostgreSQL, TypeORM
- **API Docs:** Swagger (available at `http://localhost:3000/docs`)

## 📱 MVP Features
- **Smart Dashboard:** Bilingual English/Bangla UI.
- **Family Budgets:** Set monthly limits and track usage.
- **AI Rule Engine:** "Can I Spend?" logic and smart fuel/budget alerts.
- **Staff Management:** Track attendance and calculate salaries with advances.
- **Car & Fuel:** Odometer tracking and suspicious fuel consumption flags.
- **Bill Reminders:** Never miss a utility or rent payment.

## 🔑 Default Credentials (MVP)
- **Mobile:** `01711223344`
- **OTP:** `123456`

---
Built with ❤️ for Bangladeshi families.
