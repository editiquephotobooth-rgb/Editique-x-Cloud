# Editique x Cloud Photobooth

A web photobooth. Pick a frame, take 3 or 4 photos, doodle on the strip, then get a QR code to download it.

- **Frontend:** React + Vite (in `frontend/`)
- **Backend:** Django (in the repo root: `config/`, `photobooth/`, `manage.py`)
- **Frames:** Cloud Coffee PNG frames in `frontend/public/frames/`, registered in `frontend/src/frames.js`

---

## 1. What you need installed

| Tool | Check it with | Download |
| --- | --- | --- |
| Git | `git --version` | https://git-scm.com |
| Node.js (LTS) | `node --version` | https://nodejs.org |
| Python 3.12 or newer | `python --version` | https://python.org (tick **Add Python to PATH**) |
| VS Code | | https://code.visualstudio.com |

---

## 2. Get the code into VS Code

1. Open VS Code.
2. Press `Ctrl + Shift + P`, type **Git: Clone**, and press Enter.
3. Paste the repo address and press Enter:
   ```
   https://github.com/editiquephotobooth-rgb/Editique-x-Cloud.git
   ```
4. Choose a folder (for example your user folder) and click **Open** when asked.

Or use the terminal:

```powershell
git clone https://github.com/editiquephotobooth-rgb/Editique-x-Cloud.git
cd Editique-x-Cloud
code .
```

Open a terminal inside VS Code with `` Ctrl + ` ``.

---

## 3. Run the backend (Django)

Run these from the repo root (`Editique-x-Cloud`).

**Step 1. Create a virtual environment (first time only)**

```powershell
python -m venv venv
```

**Step 2. Activate it**

```powershell
.\venv\Scripts\Activate.ps1
```

You should see `(venv)` at the start of the prompt. If PowerShell blocks the script, run this once and try again:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

On Mac or Linux: `source venv/bin/activate`

**Step 3. Install the packages**

```powershell
pip install -r requirements.txt
```

**Step 4. Set the environment variables**

The backend will not start without `SECRET_KEY`. These last only for the current terminal, so set them each time you open a new one:

```powershell
$env:SECRET_KEY = "any-long-random-string-for-local-use"
$env:DEBUG = "True"
$env:ALLOWED_HOSTS = "localhost,127.0.0.1"
$env:CSRF_TRUSTED_ORIGINS = "http://localhost:5173"
```

| Variable | Needed | What it does |
| --- | --- | --- |
| `SECRET_KEY` | Yes | Django secret. Use a long random value in production. |
| `ALLOWED_HOSTS` | Yes in production | Your backend address with no `https://`, e.g. `my-api.onrender.com`. |
| `CSRF_TRUSTED_ORIGINS` | Production | Your frontend address, e.g. `https://my-site.vercel.app`. |
| `DEBUG` | Local only | `True` for local development. |
| `SUPABASE_URL` | Production | Your Supabase project URL (`https://xxxx.supabase.co`). Stores finished strips in Supabase Storage. |
| `SUPABASE_SERVICE_KEY` | Production | Supabase secret / `service_role` API key for uploading strips. |
| `SUPABASE_BUCKET` | Optional | Public Supabase Storage bucket name (defaults to `cloud-coffee-strips`). |
| `DATABASE_URL` | Production | Supabase Postgres Session pooler URI. Without it a local SQLite file is used. |

**Step 5. Create the database tables**

```powershell
python manage.py migrate
```

**Step 6. Start the backend**

```powershell
python manage.py runserver
```

It runs at http://127.0.0.1:8000. Leave this terminal open.

---

## 4. Run the frontend (React + Vite)

Open a **second** terminal in VS Code (click the `+` in the terminal panel).

```powershell
cd frontend
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). In development, Vite forwards `/api` and `/media` requests to the Django server on port 8000, so the backend must be running.

If port 5173 is busy, Vite picks the next one (5174, and so on). Use the address it prints.

---

## 5. How the app is organised

```
Editique-x-Cloud/
├─ config/                  Django settings and URLs
├─ photobooth/              Django app: strips, QR codes, API views
├─ manage.py
├─ requirements.txt         Python packages
└─ frontend/
   ├─ public/frames/        The 4 Cloud Coffee frame PNGs
   ├─ src/frames.js         Frame list and photo-window positions
   ├─ src/api.js            Backend address and API calls
   ├─ vercel.json           Forwards /api and /media to the backend
   └─ package.json
```

User flow: home (coin) → choose a frame → camera → doodle → QR code.

---

## 6. Changing or adding frames

Frames are transparent PNGs, so the photos show through the windows. The current frames are 600 x 1800 pixels.

1. Put the PNG in `frontend/public/frames/`. Use file names without spaces.
2. Open `frontend/src/frames.js` and add an entry to `BUILTIN`:

   ```js
   { id: 'my-frame', name: 'My frame', count: 3,
     image: '/frames/MY_FRAME.png', h: 1200,
     slots: cloudSlots([51, 529, 1008], 442), color: '#ffffff' },
   ```

   - `count` is the number of photos.
   - `h` is the card height. The card is always 400 wide, so a 600 x 1800 image gives `h: 1200`.
   - `cloudSlots([y positions], windowHeight)` takes the top of each window and the window height, measured in pixels on the 600-wide image. The windows start at x = 43 and are 514 wide.

3. Save and the browser reloads on its own.

---

## 7. Deploying

### Backend on Render

1. On render.com, choose **New, then Web Service** and connect the repo.
2. Settings:
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `python manage.py migrate && gunicorn config.wsgi`
3. Add environment variables: `SECRET_KEY`, `ALLOWED_HOSTS` (your Render address with no `https://`), `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `DATABASE_URL`, and optionally `SUPABASE_BUCKET`.
4. Open `https://YOUR-SERVICE.onrender.com/api/auth/csrf/`. It should show `{"ok": true}`.

The free plan sleeps when idle, so the first request after a break can take up to a minute.

### Frontend on Vercel

1. Point the frontend at your backend by replacing the old backend address in **two files**: `frontend/vercel.json` and `frontend/src/api.js`.
2. Deploy from the `frontend` folder:

   ```powershell
   npm install -g vercel
   vercel login
   cd frontend
   vercel --prod
   ```

   If you connect the repo in the Vercel dashboard instead, set the **Root Directory** to `frontend`.

---

## 8. Saving your work to GitHub

```powershell
git status
git add .
git commit -m "Describe your change"
git push
```

If you see `permission denied`, the GitHub account signed in to VS Code does not have write access to the repo. Ask the owner to add you under **Settings, then Collaborators**, then accept the invite and push again.

---

## 9. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `SECRET_KEY environment variable is not set` | Set the variables in Step 4 of section 3, in the same terminal you run Django in. |
| `Bad Request (400)` on the backend address | `ALLOWED_HOSTS` is missing or wrong. Use the bare address, e.g. `my-api.onrender.com`. |
| `ECONNREFUSED 127.0.0.1:8000` in the Vite terminal | The backend is not running. Start it (section 3). |
| "Cannot reach the server" on the live site | The backend is asleep (wait a minute and retry) or the address in `api.js` and `vercel.json` is wrong. |
| `No module named 'app'` on Render | The start command is wrong. Use `python manage.py migrate && gunicorn config.wsgi`. |
| Frame shows blank or broken | The file name in `frames.js` does not match the file in `frontend/public/frames/`, including capitals. |
| Chrome shows "Dangerous site" on an `onrender.com` address | Usually a false alarm for new addresses. Report it at https://safebrowsing.google.com/safebrowsing/report_error/ or rename the service. |
| `npm audit` warnings | Safe to ignore here. Do not run `npm audit fix`, it can change package versions. |
