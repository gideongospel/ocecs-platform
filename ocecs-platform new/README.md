# OCECS Assessment Platform

A full-stack school assessment tracker built with **React + Vite + Supabase**, deployable on **Netlify** for free.

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Router
- **Backend**: Supabase (PostgreSQL database + file storage)
- **Hosting**: Netlify (free tier)
- **Icons**: Lucide React

## Features
- 🔐 PIN-based teacher login + Admin panel
- 👩‍🏫 Teacher management with class & subject-level permissions
- 👨‍🎓 Student registration with passport photo upload
- 📝 Score entry with live validation (no letters, no out-of-range values)
- 📊 Performance tracker with personalised improvement plans
- 🖨 Printable result sheets with student & teacher portraits
- ☁️ Real-time sync across all devices via Supabase

---

## Setup Instructions

### 1. Clone or download this repo

```bash
git clone https://github.com/YOUR_USERNAME/ocecs-platform.git
cd ocecs-platform
npm install
```

### 2. Set up Supabase

Your Supabase project is already set up at:
`https://supabase.com/dashboard/project/skokipxasbgdegycvdco`

Get your **anon key** from:
Project Settings → API → `anon` `public` key

### 3. Create your environment file

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_SUPABASE_URL=https://skokipxasbgdegycvdco.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
VITE_ADMIN_PIN=your_chosen_admin_pin
```

### 4. Set up Supabase Storage

In your Supabase dashboard:
1. Go to **Storage**
2. Click **New bucket**
3. Name it: `ocecs-photos`
4. Tick **Public bucket**
5. Click **Create bucket**

### 5. Run locally

```bash
npm run dev
```

Open http://localhost:5173

### 6. Deploy to Netlify

**Option A — GitHub (recommended):**
1. Push this repo to GitHub
2. Go to netlify.com → Add new site → Import from GitHub
3. Select your repo
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Add environment variables (from `.env.local`) in Netlify Site Settings → Environment Variables
7. Deploy!

**Option B — Manual drag & drop:**
```bash
npm run build
```
Then drag the `dist/` folder to drop.netlify.com

---

## Default Login

| Role   | PIN  | Note |
|--------|------|------|
| Admin  | 0000 | Change `VITE_ADMIN_PIN` in env |
| Mr Gideon | 1234 | Lead Educator — all classes |

Admin can admit new teachers and assign them to specific classes and subjects.

---

## Project Structure

```
src/
├── components/
│   ├── admin/        # Admin layout & sidebar
│   └── shared/       # UI components, StudentRegModal
├── hooks/            # useAuth, useTeachers, useStudents, useScores
├── lib/              # Supabase client, constants, helpers, logo
├── pages/
│   ├── admin/        # Overview, Teachers, Classes
│   └── teacher/      # Dashboard, ClassOverview, ScoreEntry, Tracker, Print
├── App.jsx           # Routes
└── main.jsx
```

---

© OCECS Itoko Digital Learning Centre, Abeokuta, Ogun State

**Developer:** Scholars Academy
