<div align="center">

# 🎮 Fortified

### Level Up Your Financial Game 💰⚡

A gamified personal finance platform built for teens — track spending, set budgets, learn investing, and build real money habits through an arcade-inspired experience.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

</div>

---

## 🚀 What is Fortified?

Fortified is a **neon-arcade themed** finance app designed to make money management fun and accessible for teenagers. Instead of boring spreadsheets, you get glowing dashboards, XP-style progress tracking, and bite-sized financial education — all wrapped in a dark-mode cyberpunk UI.

## ✨ Features

### 📊 Dashboard

- Real-time overview of all your accounts, income, and expenses
- Animated stat cards with neon glow effects
- Expense breakdown pie chart by category
- Monthly income vs. expense bar chart
- Recent transactions feed

### 💳 Accounts

- Create multiple accounts (Savings, Current, etc.)
- Track balances with visual transaction history
- Default account selection for quick logging

### 📝 Transactions

- Log income and expenses with categories
- Recurring transaction support (daily, weekly, monthly, yearly)
- Bulk CSV import via AI-powered receipt scanning
- Search, filter, and paginate through history

### 💰 Budgets

- Set monthly budgets per category
- Visual progress bars and pie charts
- Email alerts when you're close to or over budget
- Budget vs. actual spending comparison

### 📈 Investments (Simulated)

- Browse a catalog of Indian mutual funds (Nifty 50, Liquid Funds, Gold ETFs, etc.)
- Build a virtual portfolio with lump sum or SIP mode
- Projection charts with Monte Carlo-style variance
- Risk profile quick-start (Conservative / Moderate / Aggressive)
- Portfolio allocation breakdown by category
- Portfolio persists across sessions via localStorage

### 🎓 Financial Education

- Curated video lessons across 5 modules:
  - Basics of Saving
  - Intro to Investing
  - Understanding Credit
  - Budgeting Mastery
  - Tax Saving for Teens
- Embedded YouTube player with progress tracking
- Module completion XP and streaks
- Quizzes to test your knowledge
- Hands-on challenges for each module

### 🏆 Gamification

- XP earned for completing lessons, quizzes, and streaks
- Level progression system
- Achievement badges
- Streak tracking with milestone rewards
- Leaderboard-style progress visualization

## 🛠️ Tech Stack

| Layer         | Technology                          |
| ------------- | ----------------------------------- |
| **Framework** | Next.js 15 (App Router)             |
| **Frontend**  | React 19, Tailwind CSS 4, Shadcn UI |
| **Auth**      | Clerk                               |
| **Database**  | PostgreSQL (Neon)                   |
| **ORM**       | Prisma                              |
| **AI**        | Google Gemini (receipt scanning)    |
| **Charts**    | Recharts                            |
| **Email**     | React Email + Mailtrap              |
| **Jobs**      | Inngest (background tasks)          |
| **Hosting**   | Vercel                              |

## 📦 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (or a [Neon](https://neon.tech/) account)
- [Clerk](https://clerk.com/) account for auth
- [Google AI Studio](https://aistudio.google.com/) API key (for receipt scanning)

### Installation

\`\`\`\`\`\`bash

# 1. Clone the repo

git clone https://github.com/YOUR_USERNAME/fortified.git
cd fortified

# 2. Install dependencies

npm install --legacy-peer-deps

# 3. Set up environment variables

cp .env.example .env

# Fill in your keys (see Environment Variables below)

# 4. Generate Prisma client and push schema

npx prisma generate
npx prisma db push

# 5. Run the dev server

npm run dev
\`\`\`\`\`\`

Open [http://localhost:3000](http://localhost:3000) and start playing.

### Environment Variables

Create a `.env` file in the root with:

\`\`\`\`\`\`env

# Database

DATABASE_URL="postgresql://..."

# Clerk Auth

NEXT*PUBLIC_CLERK_PUBLISHABLE_KEY=pk*...
CLERK*SECRET_KEY=sk*...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Google Gemini AI

GEMINI_API_KEY=...

# Inngest

INNGEST_SIGNING_KEY=...

# Mailtrap (email alerts)

MAILTRAP_TOKEN=...
MAILTRAP_SENDER_EMAIL=...
\`\`\`\`\`\`

## 📁 Project Structure

\`\`\`\`\`\`
fortified/
├── app/
│ ├── (main)/ # Authenticated routes
│ │ ├── dashboard/ # Main dashboard
│ │ ├── account/ # Account details
│ │ ├── transaction/ # Transaction management
│ │ ├── budgets/ # Budget tracker
│ │ ├── investments/ # Investment simulator
│ │ └── learn/ # Learning modules
│ ├── (auth)/ # Sign in / Sign up
│ └── api/ # API routes + webhooks
├── actions/ # Server actions
├── components/ # Shared UI components
├── data/ # Static data (funds, modules, categories)
├── emails/ # React Email templates
├── hooks/ # Custom React hooks
├── lib/ # Utilities, Prisma client, Inngest
└── prisma/ # Database schema & migrations
\`\`\`\`\`\`

## 🎨 Design System

Fortified uses a custom **Neon Arcade** theme:

| Element             | Value               |
| ------------------- | ------------------- |
| **Base background** | Deep navy `#0a0e1a` |
| **Neon cyan**       | `#00e5ff`           |
| **Neon green**      | `#00ff88`           |
| **Neon pink**       | `#ff2d78`           |
| **Neon purple**     | `#bf5af2`           |
| **Neon amber**      | `#ffb800`           |
| **Display font**    | Space Grotesk       |
| **Body font**       | DM Sans             |

- Frosted dark glass cards with subtle glow borders
- Smooth transitions, pulse effects, ambient glow blobs
- Currency: ₹ (Indian Rupee) with `en-IN` locale

## 📜 Available Scripts

\`\`\`\`\`\`bash
npm run dev # Start dev server (Turbopack)
npm run build # Production build
npm run start # Start production server
npm run lint # Run ESLint
npx prisma studio # Open Prisma database GUI
\`\`\`\`\`\`

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/cool-thing`)
3. Commit your changes (`git commit -m 'Add cool thing'`)
4. Push to the branch (`git push origin feature/cool-thing`)
5. Open a Pull Request

## 📄 License

This project is for educational purposes. Built with ❤️ for teens who want to get ahead financially.

---

<div align="center">

**Built with 🎮 by teens, for teens**

_Don't just save money — level up your financial game._

</div>
