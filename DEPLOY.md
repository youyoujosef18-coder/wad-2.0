# Deploying — making the admin able to save

The site runs anywhere Next.js runs. The only thing that needs a decision is
**where admin changes get stored**, because many servers give your app a
**read-only disk** — nothing written at runtime survives (or is even allowed).

The app supports two storage modes and picks automatically:

| Mode | When it's used | Good for |
| --- | --- | --- |
| **Database** | `DATABASE_URL` is set | Any host, including read-only/serverless ones |
| **Files** | no `DATABASE_URL` | Local development, or a server with a writable disk |

---

## Option A — Database storage (works on any host)

Set one environment variable on your server:

```
DATABASE_URL=postgres://user:password@host:5432/dbname
```

That's it. On first boot the app will, by itself:

1. create its two tables (`site_kv`, `site_media`),
2. seed them from the content and media shipped with the deployment,
3. mirror them into memory so pages stay fast.

From then on every admin change — text, branding, colours, logo, hero video,
uploads, leads — is written to the database and survives restarts and redeploys.
Any Postgres works (whatever your host offers, or an external one).

Optional:

- `DATABASE_SSL=false` — if your database does **not** use TLS (most managed
  ones do; TLS is on by default here).
- `DB_MAX_SEED_BYTES` — max size of a media file to copy into the database on
  first boot (default 25 MB). Oversized originals are skipped and logged; upload
  what you need through **Admin → Branding** instead.

## Option B — File storage (writable disk)

Leave `DATABASE_URL` unset. Content lives in `content/*.json`, leads in
`data/leads.json`, uploads in `public/uploads/`.

If your server's disk resets on redeploy, point the app at a mounted volume so
changes persist:

```
DATA_DIR=/data
```

On first boot an empty volume is seeded from the deployment automatically.

---

## Other environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_USER` | Admin login username |
| `ADMIN_PASSWORD` | **Change this from the demo `admin123`** |
| `ADMIN_SECRET` | Long random string; signs the admin session cookie |
| `SITE_URL` | Public URL, used by `sitemap.xml` / `robots.txt` |

## Troubleshooting

**"This server can't store changes yet — its disk is read-only and no database
is configured."**
Exactly what it says: the host won't allow writes and no `DATABASE_URL` is set.
Set `DATABASE_URL` (Option A) and redeploy.

**Changes save but disappear later.**
The disk is being reset on redeploy. Use Option A, or set `DATA_DIR` to a
persistent volume (Option B).

**Media doesn't appear after deploying.**
Make sure `public/uploads/` is actually included in what you upload/deploy — some
tools skip it via `.gitignore`/`.vercelignore`.
