# 🩸 RaktSetu — Real-Time Blood Donor Finder

**RaktSetu** (meaning *"Bridge of Blood"*) is a full-stack web application designed to connect patients in urgent need of blood with nearby eligible donors in real time. Built using the **MERN Stack**, **Redis**, and **WebSockets (Socket.io)**, the platform automates donor outreach through smart geospatial radius expansion and one-click email responses.

---

## ✨ Key Features

### 🔐 Authentication & Security
* **User Registration & Login:** Secure onboarding collecting Name, Mobile Number, Email, and Password.
* **Dual-Channel Forgot Password:** Users can recover their account via OTP sent to either their registered **Email** or **Mobile Number**.
* **Redis Rate Limiting:** Protects OTP generation and blood request endpoints from spam and abuse.

### 📍 Smart Geospatial Matching & Radius Expansion
* **All Blood Groups Supported:** Search for `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, and `O-`.
* **Mandatory Acknowledgment:** Requesters must verify and tick an acknowledgment box before submitting an emergency request.
* **Automated 1 km → 10 km Radius Search:**
  * Starts searching for registered donors within a **1 km radius**.
  * Automatically expands to **2 km**, and then increments by **1 km** (up to a **10 km** maximum) until at least **10 eligible donors** are notified.
* **Zero Duplicate Alerts:** Uses Redis sets to ensure donors notified in a smaller radius do not receive duplicate emails when the radius expands.
* **60-Day Donor Cooldown:** Automatically excludes donors who have donated blood within the last **2 months (60 days)** to protect donor health.

### 📧 Actionable Emails & Live WebSocket Tracking
* **One-Click Email Response:** Emails include the requester's name, contact number, hospital/nearby location, and two direct action buttons:
  * ✅ *"Yes, I am happy to donate"*
  * ❌ *"Sorry, I am unavailable"*
* **Real-Time Status Tracker:** Powered by **Socket.io**, the requester's screen updates live without refreshing:
  * `Request Submitted` ➔ `Searching Donors` ➔ `Donor Found`
* **Instant Donor Reveal:** As soon as a donor clicks *"Yes"*, their name and contact details appear immediately on the requester's live dashboard.

### 🏆 Past Donors Hall of Fame & Admin Panel
* **Donor Recognition Wall:** Dedicated home page section honoring past blood donors with their names and photos.
* **Admin Dashboard:** Restricted access allowing admins to manually upload donor photos and manage Hall of Fame entries.

---

## 🛠️ Tech Stack

* **Frontend:** React.js (Vite), Tailwind CSS (White & Crimson Red UI), Socket.io Client
* **Backend:** Node.js, Express.js, Socket.io
* **Database:** MongoDB (with `2dsphere` Geospatial Indexing)
* **Caching & Rate Limiting:** Redis
* **Notifications:** Nodemailer (HTML Action Emails) & SMS Gateway (OTP)

---

## 📂 Folder Structure

```text
raktsetu/
├── backend/
│   ├── config/          # MongoDB, Redis, and Mailer setup
│   ├── controllers/     # Auth, BloodRequest, DonorAction, Admin logic
│   ├── middlewares/     # JWT verification, Admin guard, Redis rate-limiter
│   ├── models/          # User, BloodRequest, PastDonor schemas
│   ├── routes/          # REST API routes
│   ├── services/        # Radius expansion engine & Email templates
│   ├── sockets/         # Real-time WebSocket event handlers
│   ├── .env.example     # Environment variable template
│   └── server.js        # Backend entry point
├── frontend/
│   ├── src/
│   │   ├── assets/      # Blood donation graphics & icons
│   │   ├── components/  # Reusable UI components & Live Tracker
│   │   ├── context/     # Auth & Socket state providers
│   │   ├── pages/       # Home, Auth, FindDonor, TrackRequest, AdminPanel
│   │   └── App.jsx
└── README.md
```

