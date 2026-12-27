
# Bechedaw.com – Backend API

## Project Overview

Bechedaw.com is a community-based buy-and-sell marketplace for pre-owned products. This repository contains the backend API responsible for authentication, authorization, product listings, seller management, orders, payments, reviews, analytics, and AI-powered shopping assistance.

The backend uses role-based access control to support three account types: Admin, Buyer, and Seller.

## Live Deployment

- Frontend: https://bechedaw-client-ashy.vercel.app/
- Backend API: https://bechedaw-server-xjr2.onrender.com
- Frontend Repository: https://github.com/Puja-Halder/bechedaw-client
- Backend Repository: https://github.com/Puja-Halder/bechedaw-server

## Key Features

1. Authentication and session management using Better Auth with MongoDB.
2. Role-based authorization for Admin, Buyer, and Seller.
3. Seller application submission and admin approval/rejection.
4. Product listing creation and admin moderation.
5. Product catalog API with advanced search, filtering, sorting, and pagination.
6. MongoDB-based product and category management.
7. Secure order creation and order status management.
8. SSLCommerz payment integration with payment verification.
9. Buyer delivery confirmation and post-delivery reviews.
10. Image uploads using ImgBB.
11. Gemini-powered Bechedaw AI Assistant.
12. Admin analytics using MongoDB aggregation pipelines.
13. Seller performance and marketplace revenue statistics.
14. User management and account blocking functionality.

## Technology Stack

### Backend
- Node.js
- Express.js 5
- TypeScript
- MongoDB
- Mongoose
- Better Auth
- Zod

### Integrations
- SSLCommerz – Payment gateway
- Google Gemini – AI assistant
- ImgBB – Image hosting

### Security and Middleware
- Helmet
- CORS
- Morgan
- Multer

### Deployment
- Render

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Required API credentials for external integrations

### 1. Clone the repository

```bash
git clone https://github.com/Puja-Halder/bechedaw-server.git
cd bechedaw-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Use `.env.example` as a reference and provide your own credentials.

Required configuration includes:

- PORT
- NODE_ENV
- CLIENT_URL
- MONGODB_URI
- BETTER_AUTH_SECRET
- BETTER_AUTH_URL
- IMGBB_API_KEY
- GEMINI_API_KEY
- SSLCOMMERZ_STORE_ID
- SSLCOMMERZ_STORE_PASSWORD
- SSLCOMMERZ_IS_LIVE

Never commit real API keys, passwords, database credentials, or authentication secrets.

### 4. Start the development server

```bash
npm run dev
```

The development server runs on port 5000 by default.

### 5. Build the project

```bash
npm run build
```

### 6. Start the production server

```bash
npm start
```

### 7. Type checking

```bash
npm run typecheck
```


## Main Application Modules

- Authentication and authorization
- Users and seller applications
- Categories and product listings
- Orders and order delivery
- Payment processing
- Reviews and ratings
- Image uploads
- AI shopping assistant
- Admin platform analytics

## Security

- Protected API routes.
- Role-based access control.
- Seller approval restrictions.
- Server-side payment verification.
- Ownership checks for user and seller resources.
- Environment-based secret management.
- Input validation using Zod.

## Author


Puja Halder