# SAR Mobile

Expo (React Native) companion app for the SAR-Website admin dashboard.

Mirrors the web dashboard for **admin**, **csr**, and **member** roles:
- Login (JWT, stored via `expo-secure-store`)
- Mandatory change-password flow
- Role-aware Dashboard
- Inquiries: list, filter (status/date/name), status update, narration timeline, quote, assign-to-CSR, new inquiry
- Team Members: list, QR view, add-to-CSR (admin), create/edit with image upload, permission editor
- Member self-Profile: own details, QR code, granted permissions

The mobile client talks to the **existing** Next.js API in `../SAR-Website` — no separate backend.

## Setup

```bash
cd SAR-MOBILE
npm install
cp .env.example .env
# edit .env: set EXPO_PUBLIC_API_BASE_URL to your dev machine LAN IP, e.g. http://192.168.1.10:3000
```

Find your LAN IP with `ipconfig` (Windows) → look for IPv4 Address under your active Wi-Fi adapter.

## Run

In one terminal start the Next.js backend (so the mobile app has something to talk to):

```bash
cd ../SAR-Website
npm run dev   # listens on http://0.0.0.0:3000
```

In another terminal start Expo:

```bash
npm start
```

Then scan the QR with **Expo Go** on Android/iOS. Both phone and dev machine must be on the same Wi-Fi.

## Production URL

Set in `app.json` under `expo.extra.apiBaseUrlProd` or via `EXPO_PUBLIC_API_BASE_URL` env var. Currently a placeholder (`https://your-production-domain.example.com`).

## Folder layout

```
app/                   expo-router routes
├── _layout.jsx        providers (Auth, React Query, SafeArea)
├── index.jsx          redirect on boot
├── login.jsx
├── change-password.jsx
└── (tabs)/
    ├── _layout.jsx    permission-filtered tab bar
    ├── dashboard.jsx
    ├── inquiries/     list, [id], new
    ├── members/       list, [id], new
    └── profile.jsx    member's own profile

src/
├── api/               axios client + endpoint wrappers
├── auth/              AuthContext, permission helpers
├── components/        Header, Button, Field, Picker, StatCard, ...
└── utils/             dates, status colors
```

## Notes

- The web app's Excel export is not ported (web-only feature).
- CORS for `/api/*` was added in `SAR-Website/next.config.js` so this client can hit the Next.js dev server from the phone.
