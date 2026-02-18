# 🛍️ MicroMarket — Full Stack Micro Marketplace App

A complete full-stack marketplace application built with **Node.js + Express** (Backend), **React + Vite** (Web), and **React Native + Expo** (Mobile).

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
  - [Backend](#backend-setup)
  - [Web App](#web-app-setup)
  - [Mobile App](#mobile-app-setup)
- [API Documentation](#api-documentation)
- [Test Credentials](#test-credentials)
- [Features](#features)

---

## Overview

MicroMarket is a micro marketplace where users can:
- Browse and search products with pagination
- Filter by category and sort by price/date
- View detailed product pages
- Save/unsave favorite products
- Authenticate with JWT-based login/register

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Backend  | Node.js, Express.js, lowdb (JSON DB), JWT, bcryptjs |
| Web      | React 18, Vite, React Router v6, Axios, Lucide Icons |
| Mobile   | React Native, Expo, React Navigation, AsyncStorage |

---

## Project Structure

```
micro-marketplace/
├── backend/          # Node.js + Express REST API
│   ├── src/
│   │   ├── config/   # Database config (lowdb)
│   │   ├── middleware/ # Auth + validation middleware
│   │   ├── routes/   # auth, products, favorites
│   │   ├── utils/    # JWT utilities
│   │   ├── server.js # Express app entry
│   │   └── seed.js   # Database seeder
│   ├── data/         # JSON database (auto-created)
│   └── .env
├── web/              # React + Vite web app
│   └── src/
│       ├── components/ # Navbar, ProductCard, SkeletonCard
│       ├── context/  # AuthContext
│       ├── hooks/    # useFavorites
│       ├── lib/      # Axios API client
│       └── pages/    # Home, Login, Register, Products, Detail, Favorites
└── mobile/           # React Native + Expo app
    └── src/
        ├── context/  # AuthContext
        ├── lib/      # API client
        ├── screens/  # Login, Register, Products, Detail, Favorites
        └── theme/    # Colors, spacing tokens
```

---

## Setup & Installation

### Prerequisites
- Node.js v18+ (tested on v24)
- npm v9+
- Expo CLI (for mobile)

---

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Seed the database (creates 10 products + 2 users)
npm run seed

# Start development server
npm run dev
# OR
npm start
```

The API will be available at: **http://localhost:5000**

---

### Web App Setup

```bash
cd web

# Install dependencies
npm install

# Start development server
npm run dev
```

The web app will be available at: **http://localhost:5173**

> **Note:** Make sure the backend is running first!

---

### Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Start Expo development server
npx expo start
```

Then:
- Press `a` to open Android emulator
- Press `i` to open iOS simulator (macOS only)
- Scan QR code with Expo Go app on your phone

> **Important:** For Android emulator, the API URL is set to `http://10.0.2.2:5000`.
> For physical device, update `src/lib/api.js` with your machine's local IP address.

---

## API Documentation

### Base URL
```
http://localhost:5000
```

### Authentication Endpoints

| Method | Endpoint         | Description          | Auth Required |
|--------|-----------------|----------------------|---------------|
| POST   | /auth/register  | Register new user    | No            |
| POST   | /auth/login     | Login user           | No            |
| GET    | /auth/me        | Get current user     | Yes           |

#### POST /auth/register
```json
// Request Body
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "password123"
}

// Response 201
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": "...", "name": "Alice Johnson", "email": "...", "avatar": "..." },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### POST /auth/login
```json
// Request Body
{
  "email": "alice@marketplace.com",
  "password": "password123"
}

// Response 200
{
  "success": true,
  "data": { "user": {...}, "token": "..." }
}
```

---

### Product Endpoints

| Method | Endpoint          | Description                    | Auth Required |
|--------|------------------|--------------------------------|---------------|
| GET    | /products        | List products (search+paginate)| No            |
| GET    | /products/:id    | Get single product             | No            |
| POST   | /products        | Create product                 | Yes           |
| PUT    | /products/:id    | Update product (owner only)    | Yes           |
| DELETE | /products/:id    | Delete product (owner only)    | Yes           |

#### GET /products — Query Parameters

| Parameter | Type   | Description                                      |
|-----------|--------|--------------------------------------------------|
| page      | number | Page number (default: 1)                         |
| limit     | number | Items per page (default: 10, max: 50)            |
| search    | string | Search in title and description                  |
| category  | string | Filter by category                               |
| minPrice  | number | Minimum price filter                             |
| maxPrice  | number | Maximum price filter                             |
| sortBy    | string | `newest`, `oldest`, `price_asc`, `price_desc`   |

```
GET /products?page=1&limit=9&search=headphones&category=Electronics&sortBy=price_asc
```

#### POST /products
```json
// Request Body (Bearer token required)
{
  "title": "Wireless Headphones",
  "price": 99.99,
  "description": "Premium noise-cancelling headphones with 30hr battery.",
  "image": "https://example.com/image.jpg",
  "category": "Electronics",
  "stock": 50
}
```

---

### Favorites Endpoints

| Method | Endpoint                    | Description              | Auth Required |
|--------|-----------------------------|--------------------------|---------------|
| GET    | /favorites                  | Get user's favorites     | Yes           |
| POST   | /favorites/:productId       | Add to favorites         | Yes           |
| DELETE | /favorites/:productId       | Remove from favorites    | Yes           |
| GET    | /favorites/check/:productId | Check if favorited       | Yes           |

---

### Response Format

All responses follow this format:
```json
{
  "success": true | false,
  "message": "Human readable message",
  "data": { ... }
}
```

### Error Codes

| Code | Description                    |
|------|--------------------------------|
| 400  | Validation error               |
| 401  | Unauthorized / Invalid token   |
| 403  | Forbidden (not owner)          |
| 404  | Resource not found             |
| 409  | Conflict (duplicate)           |
| 500  | Internal server error          |

---

## Test Credentials

After running `npm run seed` in the backend:

| User  | Email                      | Password    |
|-------|---------------------------|-------------|
| Alice | alice@marketplace.com     | password123 |
| Bob   | bob@marketplace.com       | password123 |

---

## Features

### Backend
- ✅ JWT Authentication (register/login)
- ✅ Password hashing with bcryptjs (12 salt rounds)
- ✅ Full CRUD for products
- ✅ Search + pagination + filtering + sorting
- ✅ Add/Remove favorites
- ✅ Input validation with express-validator
- ✅ Proper HTTP status codes
- ✅ Seed script with 10 products + 2 users
- ✅ CORS configured for web + mobile

### Web App
- ✅ Login & Register with validation
- ✅ Demo credential quick-fill buttons
- ✅ Product listing with search + pagination
- ✅ Category filter chips + sort dropdown
- ✅ Product detail page
- ✅ Favorite/unfavorite with heart animation (micro-interaction)
- ✅ Password strength indicator (creative UI element)
- ✅ Skeleton loading states
- ✅ Responsive dark theme design
- ✅ Toast notifications

### Mobile App
- ✅ Login & Register screens
- ✅ Browse products with infinite scroll
- ✅ Category filter chips
- ✅ Product detail view
- ✅ Favorite/unfavorite products
- ✅ Favorites tab with user profile
- ✅ Bottom tab navigation
- ✅ Pull-to-refresh
- ✅ Dark theme matching web app

---

## Creative UI Elements

1. **Heart Beat Animation** — When favoriting a product, the heart icon animates with a pulse effect
2. **Password Strength Indicator** — Real-time color-coded strength bar on register page
3. **Skeleton Loading Cards** — Shimmer animation while products load
4. **Glassmorphism Navbar** — Frosted glass effect with backdrop blur
5. **Gradient Text & Buttons** — Purple-to-pink gradient accents throughout
6. **Hover Lift Effect** — Product cards lift with shadow on hover
7. **Category Chip Filters** — Interactive pill-shaped category selectors

---

## Environment Variables

### Backend (.env)
```env
PORT=5000
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Web (.env)
```env
VITE_API_URL=http://localhost:5000
```
