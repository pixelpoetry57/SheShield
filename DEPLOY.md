# Deploying SheShield — Step by Step

This walks you through pushing your code to **github.com/pixelpoetry57** and getting
a real, working live link. Total time: about 10–15 minutes.

---

## Part 1 — Push to GitHub

1. Go to https://github.com/new while logged in as **pixelpoetry57**
2. Repository name: `sheshield`
3. Keep it **Public** (so judges can view it), do NOT initialize with a README (you already have one)
4. Click **Create repository**

Now in your terminal, inside the `sheshield` project folder:

```bash
cd sheshield
git init
git add .
git commit -m "Initial commit — SheShield full stack app"
git branch -M main
git remote add origin https://github.com/pixelpoetry57/sheshield.git
git push -u origin main
```

Your repo is now live at:
**https://github.com/pixelpoetry57/sheshield**

> Make sure `.env` is in `.gitignore` (it already is) so your real API keys never get pushed.

---

## Part 2 — Deploy the Backend (Render — free tier)

1. Go to https://render.com and sign up/log in with your GitHub account
2. Click **New +** → **Web Service**
3. Select your `pixelpoetry57/sheshield` repo
4. Settings:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Instance type:** Free
5. Under **Environment**, add every variable from your `backend/.env.example` file with your real values (Firebase, Twilio, Gemini API key, etc.)
6. Click **Create Web Service**

Render will give you a URL like:
**https://sheshield-backend.onrender.com**

This is your backend API link.

---

## Part 3 — Deploy the Frontend (Vercel — free tier)

1. Go to https://vercel.com and sign up/log in with GitHub
2. Click **Add New** → **Project**
3. Import `pixelpoetry57/sheshield`
4. Settings:
   - **Root directory:** `frontend`
   - **Framework preset:** Other (it's vanilla HTML/JS)
5. Before deploying, open `frontend/js/config.js` in your repo and set the API URL to your Render backend link from Part 2:
   ```js
   const API_BASE_URL = "https://sheshield-backend.onrender.com/api";
   ```
   Commit and push this change first, then deploy.
6. Click **Deploy**

Vercel will give you a URL like:
**https://sheshield-pixelpoetry57.vercel.app**

This is your live demo link — share this with judges.

---

## Part 4 — Update your README and Google Doc

Once both links are live, replace the placeholders at the top of `README.md`:

```markdown
> **Live demo:** https://sheshield-pixelpoetry57.vercel.app
> **Backend API:** https://sheshield-backend.onrender.com
```

Commit and push that final change:

```bash
git add README.md
git commit -m "Add live deployment links"
git push
```

Then update the same two links in the **Project Links** section of your
`SheShield_Project_Description.docx` (or paste it into Google Docs and edit there).

---

## Quick troubleshooting

- **CORS errors on the live site** → make sure `FRONTEND_URL` in your Render environment variables matches your exact Vercel URL.
- **Render free tier sleeps** → first request after inactivity takes ~30 seconds to wake up. Normal for free tier, mention it during your demo.
- **Firebase/Twilio/Gemini errors** → double check every key was copied into Render's environment variables with no extra spaces.
