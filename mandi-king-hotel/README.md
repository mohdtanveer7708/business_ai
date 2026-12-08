# MANDI KING HOTEL — Official Restaurant Website & Admin Portal

A complete, luxury Arabian-themed restaurant website and owner management portal built for **MANDI KING HOTEL**.

## Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Lucide React
- **Backend**: Node.js, Express.js, Multer, JWT Auth
- **Database**: MongoDB with Mongoose (`MONGODB_URI` or automatic local persistent MongoDB via `mongodb-memory-server`)

## Features

- **Royal Arabian UI**: Black, gold, and dark brown luxury palette with responsive mobile-first layout.
- **9 Complete Menu Categories**: Chicken Mandi, Mutton Mandi, Fish Mandi, Biryani, BBQ & Grilled Items, Arabian Special Items, Starters, Beverages, and Desserts — with live search, category filters, Indian Rupee (`₹`) pricing, and editable sample indicators.
- **Special Offers & Gallery & Reviews**: Today's Special, Family Combos, Weekend Deals, lightbox photo gallery, star-rated testimonials with live review submission, and Google Maps + WhatsApp contact section.
- **Online Ordering & WhatsApp Checkout**: Add to cart, adjust quantities, automatic total calculation, customer delivery form, MongoDB order logging, and formatted WhatsApp checkout redirect.
- **Secure Admin Dashboard (`/admin`)**: Owner login (`admin` / `mandiking` by default), add/edit/delete menu items, quick price edits, food image upload, special offers CRUD, and customer order status tracking.

---

## Installation & Running Instructions

### Single-Command Startup (Recommended)

From the root workspace directory (`Marketmate_Ai_Project`):

```bash
npm run install:all
npm run dev
```

`npm run dev` (or `npm start`) uses `concurrently` to start both the Express + Socket.IO backend (`http://127.0.0.1:5001`) and the Vite React frontend (`http://localhost:5174`) simultaneously and opens the app in your browser automatically.

### Manual Two-Terminal Setup

#### 1. Backend Setup

```bash
cd mandi-king-hotel/backend
npm install
npm start
```

Runs on `http://127.0.0.1:5001`. Copy `mandi-king-hotel/.env.example` to `mandi-king-hotel/.env` to customize `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, or `WHATSAPP_NUMBER`.

### 2. Frontend Setup

In a separate terminal:

```bash
cd mandi-king-hotel/frontend
npm install
npm run dev
```

Open `http://localhost:5174/` for the restaurant website and `http://localhost:5174/admin` for the Owner Admin Dashboard.
