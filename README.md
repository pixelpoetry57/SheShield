[//]: # (Deployment links — fill in after deploying, see DEPLOY.md)
> **Live demo:** _add your Vercel/Netlify link here after deploying_
> **Backend API:** _add your Render/Railway link here after deploying_

# 🛡️ SheShield — Women's Safety App

> *Your safety, every step of the way.*

SheShield is a full-stack progressive web app designed to help women stay safe. When you open the app, your live location is **automatically shared** with your trusted contacts. Features include a real-time safety map, community incident reports, SOS alerts, and a directory of nearby safety centers.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📍 **Auto Location Share** | On app open, live GPS location is instantly emailed + shared in real-time with all trusted contacts |
| 🆘 **SOS Button** | One tap sends an emergency alert (email + real-time socket) to all contacts |
| 🗺️ **Live Safety Map** | Community-reported safety issues — dark lanes, harassment spots, broken lights — with severity markers |
| 📝 **Report Issues** | Submit anonymous or named safety reports pinned to your current location |
| 🏥 **Safety Centers** | Nearest NGOs, police helplines, hospitals sorted by proximity |
| 👥 **Trusted Contacts** | Manage family/friends who receive location shares and SOS alerts |
| 🔴 **Real-time Updates** | Socket.IO — new reports and contact locations appear live on the map |
| 🔐 **Auth** | JWT-based login/register with bcrypt password hashing |

---

## 📁 Project Structure

```
sheshield/
├── backend/                  # Node.js + Express API
│   ├── server.js             # Entry point — HTTP + Socket.IO
│   ├── package.json
│   ├── .env.example          # Copy to .env and fill in your values
│   ├── models/
│   │   ├── User.js           # User schema (bcrypt password hashing)
│   │   ├── Contact.js        # Trusted contacts
│   │   ├── Report.js         # Safety incident reports
│   │   └── LocationShare.js  # Location share history
│   ├── middleware/
│   │   └── auth.js           # JWT auth middleware
│   ├── config/
│   │   └── mailer.js         # Nodemailer — SOS + location share emails
│   └── routes/
│       ├── auth.js           # POST /register, POST /login, GET /me
│       ├── reports.js        # GET/POST /reports, PATCH /reports/:id/verify
│       ├── contacts.js       # GET/POST/DELETE /contacts
│       ├── location.js       # POST /location/share
│       ├── sos.js            # POST /sos/trigger
│       └── centers.js        # GET /centers
│
└── frontend/                 # Vanilla JS + Leaflet PWA
    ├── index.html            # Main shell (single-page app)
    ├── manifest.json         # PWA manifest
    ├── css/
    │   ├── variables.css     # Design tokens — feminine dark theme
    │   ├── reset.css         # CSS reset
    │   ├── components.css    # Buttons, cards, modals, toasts
    │   └── app.css           # Layout, map, panel, pages
    └── js/
        ├── config.js         # API URL, map defaults, intervals
        ├── auth.js           # JWT storage + login/register helpers
        ├── api.js            # Fetch wrapper for all API calls
        ├── toast.js          # Toast notification system
        ├── location.js       # GPS tracking + auto-share on open
        ├── socket.js         # Socket.IO client (real-time events)
        ├── map.js            # Leaflet map, markers, popups, cards
        └── app.js            # App controller — nav, modals, pages
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))
- A Gmail account (for email alerts) with an **App Password**
- *(Optional)* Twilio account for SMS

---

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/sheshield.git
cd sheshield
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/sheshield   # or your Atlas URI
JWT_SECRET=some_long_random_secret_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password            # Gmail → Security → App Passwords
CLIENT_URL=http://localhost:3000                # or your deployed frontend URL
```

Start the backend:

```bash
npm run dev     # development (nodemon)
# or
npm start       # production
```

The API runs at **http://localhost:5000**.

### 3. Set up the frontend

The frontend is plain HTML/CSS/JS — no build step needed.

**Option A — simple local server:**
```bash
cd frontend
npx serve .
# Opens at http://localhost:3000
```

**Option B — VS Code Live Server extension:**  
Open `frontend/index.html` and click "Go Live".

**Option C — Python:**
```bash
cd frontend
python3 -m http.server 3000
```

Then open **http://localhost:3000** in your browser.

> **Important:** Update `CONFIG.API_URL` and `CONFIG.SOCKET_URL` in `frontend/js/config.js` to match your backend URL.

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, email, phone, password}` | Register user |
| POST | `/api/auth/login` | `{email, password}` | Login, returns JWT |
| GET  | `/api/auth/me` | — *(auth required)* | Get current user |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET    | `/api/reports?lat=&lng=&radius=&severity=` | Get nearby reports |
| POST   | `/api/reports` *(auth)* | Submit a new report |
| PATCH  | `/api/reports/:id/verify` | Upvote / confirm a report |

### Contacts
| Method | Endpoint | Description |
|---|---|---|
| GET    | `/api/contacts` *(auth)* | List your trusted contacts |
| POST   | `/api/contacts` *(auth)* | Add a contact |
| DELETE | `/api/contacts/:id` *(auth)* | Remove a contact |

### Location
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/location/share` *(auth)* | `{lat, lng, notifyContacts}` | Share current location (sends emails on first call) |

### SOS
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/sos/trigger` *(auth)* | `{lat, lng}` | Trigger SOS — emails all contacts instantly |

### Centers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/centers?lat=&lng=` | Get safety centers sorted by proximity |

---

## 🔌 Socket.IO Events

| Event (client → server) | Payload | Description |
|---|---|---|
| `register` | `{userId, contactIds}` | Register socket identity |
| `location:update` | `{userId, lat, lng}` | Broadcast live location to contacts |
| `sos:trigger` | `{userId, lat, lng}` | Broadcast SOS to all contacts |

| Event (server → client) | Payload | Description |
|---|---|---|
| `contact:location` | `{userId, lat, lng}` | A contact's location updated |
| `sos:alert` | `{userId, name, lat, lng}` | A contact triggered SOS |
| `report:new` | `Report object` | Someone submitted a new report |
| `report:verified` | `Report object` | A report was verified |

---

## 📲 How Auto Location Share Works

1. User opens the app and logs in.
2. `LocationManager.start()` calls `navigator.geolocation.getCurrentPosition()` immediately.
3. On first successful GPS fix → `POST /api/location/share` with `notifyContacts: true`.
4. Backend fetches all contacts with an email → sends each one a "location shared" email with a Google Maps link.
5. Socket.IO also emits the location to any contacts who are online in the app.
6. A green "live location shared" banner appears in the app.
7. Location continues updating every 2 minutes via `setInterval`.

---

## 🚢 Deployment

### Backend → Railway / Render / Fly.io

1. Push the `backend/` folder to a GitHub repo.
2. Connect to [Railway](https://railway.app) or [Render](https://render.com).
3. Set all environment variables from `.env.example`.
4. Deploy — the server auto-starts with `npm start`.

### Frontend → Vercel / Netlify / GitHub Pages

1. Update `CONFIG.API_URL` and `CONFIG.SOCKET_URL` in `frontend/js/config.js` to your deployed backend URL.
2. Drag `frontend/` into [Netlify Drop](https://app.netlify.com/drop), or push to GitHub and connect to Vercel.
3. No build step required — it's plain HTML.

### MongoDB → Atlas

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Whitelist your backend server's IP (or `0.0.0.0/0` for development).
3. Copy the connection string into `MONGO_URI`.

---

## 🔒 Security Notes

- All passwords are bcrypt-hashed (12 rounds) before storage.
- JWT tokens expire in 7 days.
- API rate-limited to 200 requests per 15 minutes per IP.
- `helmet` sets secure HTTP headers.
- Location data is only shared with contacts explicitly added by the user.
- All sensitive report submissions can be made anonymously.

---

## 📜 License

MIT — free to use, modify, and distribute.

---

## 💜 Contributing

Pull requests welcome! Please open an issue first for major changes.

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Commit your changes (`git commit -m 'Add my feature'`)
4. Push (`git push origin feat/my-feature`)
5. Open a Pull Request

---

*Built with 💜 for every woman who deserves to feel safe.*
