# Almasi Lounge website

Static site (`public/`) + Cloudflare Pages Functions (`functions/`) + admin panel (`/admin/`). English + Kiswahili.

## 1. GitHub
Create a repo, then: `git init && git add . && git commit -m "Almasi Lounge" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`

## 2. Cloudflare Pages
1. Workers & Pages → Create → Pages → Connect to Git → pick the repo.
2. Framework: None. Build command: (empty). Build output directory: `public`. Deploy.
3. Storage & databases → KV → Create namespace `almasi-kv`.
4. Pages project → Settings → Bindings → Add → KV namespace → name **ALMASI_KV** → select `almasi-kv`.
5. Settings → Variables and Secrets → add **ADMIN_PASSWORD** (your password) and **SESSION_SECRET** (any long random text).
6. Deployments → redeploy so the bindings apply.

## 3. Use
Open `https://YOUR-SITE.pages.dev/admin/`, log in, edit text, upload photos (cover, garden, rooms, gallery), then press **Save & publish**.
Booking buttons and the form open WhatsApp to 0754 910 630 (editable in admin → General).
Images are resized in the browser and stored in KV (free plan limits apply).
