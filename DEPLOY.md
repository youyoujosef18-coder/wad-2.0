# Deploying WAD to Railway (recommended)

This app stores content, leads and uploaded media as files, so it needs a host
with a **persistent disk**. Railway (or Render) gives you that, and then the
admin dashboard, media uploads and lead forms all work exactly like they do on
your computer — permanently.

Everything below is a one-time setup. After it, you manage the whole site from
`/admin` and never need to touch code.

---

## Step 1 — Put the project on Railway

1. Go to **railway.app** and sign up (the "Hobby" plan is enough to start).
2. Click **New Project → Deploy from GitHub repo** (push this folder to a GitHub
   repo first), **or** use the CLI:
   ```bash
   npm i -g @railway/cli
   railway login
   railway init          # creates the project
   railway up            # uploads and builds this folder
   ```
3. Railway auto-detects Next.js and runs `npm run build` then `npm start`.
   Nothing to configure for the build.

## Step 2 — Add a persistent Volume (this is what keeps your edits)

1. Open your service → **Variables/Settings → Volumes → New Volume**.
2. Set the **Mount path** to:  `/data`
3. Save. (Railway attaches a disk that survives every future redeploy.)

## Step 3 — Set environment variables

In your service → **Variables**, add:

| Variable | Value | Why |
| --- | --- | --- |
| `DATA_DIR` | `/data` | Points all content/leads/uploads at the volume from Step 2 |
| `ADMIN_USER` | *your choice* | Admin login username |
| `ADMIN_PASSWORD` | *a strong password* | **Change this from the demo `admin123`** |
| `ADMIN_SECRET` | *a long random string* | Signs the admin session cookie |
| `SITE_URL` | `https://YOUR-APP.up.railway.app` | Used by sitemap.xml / robots.txt |

## Step 4 — Deploy & open

Railway gives you a public URL like `https://wad-production.up.railway.app`.

- On first visit the app **seeds the volume** automatically with all the content,
  the logo, hero video, product and reference images, and the starter leads.
- Go to `/admin`, log in with the credentials from Step 3, and edit anything.
  Every change — branding, colours, text, uploaded video/images, lead statuses —
  is saved to the `/data` volume and **survives all future redeploys**.

---

## Notes

- **Custom domain:** Railway → Settings → Domains → add your domain and follow the
  DNS instructions.
- **Without a volume** the site still runs, but admin edits and new leads would be
  lost on the next redeploy — so don't skip Step 2.
- **Render** works the same way: create a Web Service, add a **Persistent Disk**
  mounted at `/data`, and set the same environment variables.
- **Vercel is not suitable** for this build — its filesystem is read-only, so
  admin editing, uploads and lead capture cannot persist there without migrating
  to an external database + blob storage.
