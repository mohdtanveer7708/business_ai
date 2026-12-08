# MarketMate AI — Smart Marketing Assistant for Small Businesses

MarketMate AI is a full-stack AI-powered SaaS marketing platform built for small businesses, local shops, cafes, restaurants, startups, and home-based entrepreneurs.

## Features

- **Hackathon Presentation Landing Page**: Problem statement, solution, features, how it works, tech stack, benefits, pricing, future scope, and competitor comparison table.
- **Authentication & Business Onboarding**: Register, login, logout, instant **Live Demo Mode** (no signup required), business profile management with logo upload and social links.
- **Products & Services Catalog**: Full CRUD with prices and profit margins.
- **AI Content Studio**: Multi-platform (`Instagram`, `Facebook`, `WhatsApp`, `LinkedIn`) and multi-language (`English`, `Hindi`, `Kannada`, `Hinglish`) captions, promotional descriptions, hashtags, CTAs, and ad copy with regenerate, copy, save, history, and `.txt` export.
- **AI Campaign Planner**: Generates strategy, suggested audience, content ideas, posting schedule, budget allocation, and KPIs with full CRUD and metric logging.
- **Customer Insights & Segmentation**: Visual persona breakdown (clearly marked as AI-generated estimates, not verified identities).
- **Smart Offers & Discounts**: Profit-protected offer generator (`% Discount`, `BOGO`, `Festival`, `First-Time`, `Loyalty`, `Bundle`) computing final price and unit profit from your margin.
- **Interactive Analytics Dashboard**: 6 KPIs, 5 Recharts visualizations, date/platform/campaign filters, real metric logging, CSV export, and PDF Executive Report.
- **AI Recommendations, Festival Calendar, Competitor Matrix & AI Chatbot**: Actionable recommendations with priority levels, Indian festival marketing calendar, user-entered competitor positioning comparison, 0–100 AI Marketing Score, and conversational AI Marketing Assistant.
- **Secure Gemini AI + Context-Aware Fallback Engine**: Uses `GEMINI_API_KEY` on the Flask backend when configured, and seamlessly falls back to a dynamic context-aware AI engine when offline or unconfigured.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, Recharts, Framer Motion, jsPDF + jspdf-autotable
- **Backend**: Python Flask, Flask-CORS, Werkzeug, itsdangerous, Requests, Gunicorn
- **Database**: SQLite (`backend/marketmate.db`)
- **AI**: Google Gemini API (`gemini-2.5-flash`) + Dynamic Fallback AI Engine

---

## Local Setup & Run Commands

### 1. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Optionally add your `GEMINI_API_KEY` inside `.env`. If omitted, the Fallback AI Engine activates automatically.

### 2. Run the Flask Backend

```bash
cd backend
python -m venv .venv
# On Windows: .venv\Scripts\activate
# On macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The backend runs on `http://127.0.0.1:5000`.

### 3. Run the React Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Click **Explore Live Demo** to test the full platform immediately or **Get Started** to register your own business.

---

## Deployment (Render)

A `render.yaml` blueprint is included for deploying both the Flask API web service (`gunicorn app:app`) and the Vite static frontend (`npm run build` -> `dist`).
Set `GEMINI_API_KEY`, `CORS_ORIGINS`, and `VITE_API_BASE_URL` in your Render dashboard.
