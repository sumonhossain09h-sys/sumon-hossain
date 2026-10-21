# Swapno Kutir (swapnokutir.com) - Architecture & Design Specification

## 1. Executive Summary
Swapno Kutir is a premium, high-end e-commerce platform specializing in export-quality apparel. The system architecture is built on a modern, decoupled JavaScript stack (React + Express) designed to deliver a blazing-fast, minimalist User Experience (UX). It deeply integrates Google's Gemini AI to provide human-like customer assistance, advanced admin analytics, and a state-of-the-art virtual trial room.

## 2. Design System & UI/UX Specifications

### 2.1 Aesthetic Philosophy: "High-End Minimalist"
*   **Color Palette**: Strictly monochromatic core (True Black `#000000`, Off-White `#FAF9F6`, and neutral grays). Accents are reserved purely for state changes (e.g., subtle emerald for success, amber for AI interactions).
*   **Typography**:
    *   *Headings/Display*: `Playfair Display` (Serif) - Conveys premium quality, tradition, and export-grade craftsmanship.
    *   *Body/UI Elements*: `Inter` (Sans-Serif) - Ensures high legibility and modern interface precision.
*   **Spatial Design**: Generous negative space. Elements are not boxed in unnecessarily; hairline borders (1px solid `#E5E5E5`) and typography scale are used to establish visual hierarchy rather than heavy drop shadows or nested containers.
*   **Animations**: Motion is purposeful and subtle (e.g., 200ms ease-in-out fade transitions). No bouncy or exaggerated animations.

### 2.2 Core Interfaces
*   **Home/Storefront**: A split-screen or highly integrated layout where the product grid shares visual weight with the *Human-like AI Conversational Agent*. The agent acts as a concierge, not just a chat widget.
*   **Virtual Trial Room**: A cinematic, focused interface. Users upload a photo on the left, the AI processing state is shown in the center, and the photorealistic rendering is displayed on the right.
*   **Admin Dashboard**: A dense, data-rich but visually clean control center. Uses `Recharts` for monochrome, elegant data visualization. Integrates a persistent "Admin AI Strategist" for querying real-time database metrics via natural language.

## 3. Technical Architecture

### 3.1 Stack Overview
*   **Frontend**: React 19, React Router DOM, Tailwind CSS v4, Lucide Icons.
*   **Backend (BFF)**: Express.js (Node.js) acting as a secure proxy for API keys and AI logic.
*   **Database & Auth**: Firebase Firestore (Real-time NoSQL document store) and Firebase Authentication.
*   **AI Engine**: Google GenAI SDK (`@google/genai`).

### 3.2 AI Integration Strategy

#### A. Customer Concierge Agent (Homepage)
*   **Model**: `gemini-3.5-flash` for low-latency, conversational interactions.
*   **System Instructions**: Persona of a high-end boutique assistant. Understands the current inventory (grounded via Firestore queries sent to the model context).
*   **Implementation**: Client sends chat history to `/api/chat`. Server appends system context, calls Gemini, and returns the response stream.

#### B. Virtual Trial Room (ML/Vision)
*   **Architecture**:
    1. User uploads an image via the React client.
    2. Image is converted to Base64/Buffer and sent to `/api/virtual-trial`.
    3. Server interacts with a generative vision model (e.g., `gemini-3-pro-image-preview` conceptually, or a specialized diffusion endpoint) to composite the selected garment onto the user's photo.
    4. Result is returned and rendered in the canvas.

#### C. Admin AI Strategist
*   **Model**: `gemini-3.1-pro-preview` with `ThinkingLevel.HIGH`.
*   **Capabilities**: Can digest JSON dumps of recent sales data from Firestore, identify trends, draft promotional copy, and suggest inventory reorders.
*   **Implementation**: Server-side endpoint `/api/admin-chat` that has elevated access to raw database metrics to provide deep business intelligence.

## 4. Data Model (Firebase Firestore)

### `users` Collection
*   `uid`: string (Primary Key)
*   `role`: 'admin' | 'customer'
*   `loyaltyPoints`: number
*   `purchaseHistory`: Array<DocumentReference>

### `products` Collection
*   `id`: string
*   `name`: string
*   `category`: 'mens' | 'kids' | 'womens_jeans' | 'womens_tees'
*   `price`: number
*   `stock`: number
*   `exportQualityGrade`: string
*   `images`: Array<string>

### `orders` Collection
*   `id`: string
*   `userId`: string
*   `items`: Array<{ productId: string, quantity: number, price: number }>
*   `status`: 'pending' | 'paid' | 'shipped'
*   `totalAmount`: number
*   `createdAt`: timestamp

## 5. Security & Payment Flow
*   **API Security**: All Gemini API keys and payment secret keys are stored in server-side environment variables. The React app never exposes these.
*   **Payments**: Integration with local gateways (bKash, Nagad) and international cards via server-side webhook validation. Once a payment is confirmed via webhook, the backend triggers an automated `jsPDF` invoice generation and emails/serves it to the client.
*   **Database Rules**: Firestore rules ensure customers can only read active products and their own orders, while admins have global read/write access.
