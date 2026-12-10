# ZSFilm Production — InfinityFree Hosting Deployment Guide (PHP + MySQL)

This guide walks you step-by-step through deploying the complete **ZSFilm Production** website, Visual Website Editor (CMS), Central Media Library, Offers & Popups Engine, and Admin Dashboard onto **InfinityFree** shared hosting (PHP 8 + MySQL + Apache).

---

## Step 1: Create Your InfinityFree Hosting Account & Domain
1. Sign in at [InfinityFree](https://www.infinityfree.com/) and create a new hosting account (free subdomain or your custom domain).
2. Wait until the account status shows **Active** and open the **Control Panel (vPanel)**.

## Step 2: Create a MySQL Database
1. Inside Control Panel, open **MySQL Databases**.
2. Enter a database name (for example `zsfilm`) and click **Create Database**.
3. Note down the four credentials shown on that page:
   - **MySQL Hostname** (e.g., `sqlXXX.infinityfree.com`)
   - **MySQL Database Name** (e.g., `if0_XXXXXXXX_zsfilm`)
   - **MySQL Username** (e.g., `if0_XXXXXXXX`)
   - **MySQL Password** (your vPanel / hosting account password)

## Step 3: Import the Database Schema (`database.sql`)
1. In Control Panel, open **phpMyAdmin** and click **Connect Now** next to your newly created database.
2. Select the **Import** tab at the top.
3. Choose `/infinityfree/database.sql` from this project and click **Import**.
4. Confirm all **18 tables** (`admins`, `website_pages`, `website_sections`, `website_content`, `content_versions`, `media_files`, `models`, `model_applications`, `services`, `portfolio_images`, `casting_calls`, `offers_popups`, `popup_analytics`, `customer_enquiries`, `reviews`, `website_settings`, `contact_settings`, `admin_activity_logs`) were created successfully.
   - Official preconfigured contact defaults (`+91 8910459607`, `zsfilmproduction@gmail.com`) are seeded automatically.

## Step 4: Build the Production Frontend Bundle for PHP Mode
1. On your local machine (with Node.js installed), run:
   ```bash
   npm install
   npm run build:infinityfree
   ```
2. This builds the React SPA with `VITE_BACKEND_MODE=php` and outputs all compiled static assets (`index.html`, `assets/`, `images/`) directly into `/infinityfree/htdocs/` while keeping `/infinityfree/htdocs/api/`, `/infinityfree/htdocs/uploads/`, and `.htaccess` intact.

## Step 5: Configure Database Credentials (`api/config.php`)
1. Copy `/infinityfree/config.example.php` to `/infinityfree/htdocs/api/config.php`.
2. Open `htdocs/api/config.php` and replace the 4 placeholder values (`db_host`, `db_name`, `db_user`, `db_pass`) with your InfinityFree MySQL credentials from Step 2.
3. Keep `'timezone' => 'Asia/Kolkata'` so Offers & Popups scheduling and countdown timers run accurately in Indian Standard Time (IST).
4. Never commit `config.php` to any public repository. Direct web access to `config.php` is blocked both by `.htaccess` and inside PHP.

## Step 6: Upload Files to InfinityFree `htdocs/`
1. Connect via **FileZilla** (FTP details from InfinityFree Client Area) or use the Online File Manager.
2. Upload the entire contents of `/infinityfree/htdocs/` into your account's `/htdocs/` root directory:
   - `index.html`, `assets/`, `images/`
   - `.htaccess` (enables React Router SPA URLs, HTTPS redirect, and blocks sensitive files)
   - `api/` (all PHP PDO endpoints + your configured `api/config.php`)
   - `uploads/.htaccess` and `uploads/private/.htaccess`

## Step 7: Verify Folder Structure & Permissions
Confirm the following directories exist inside `/htdocs/` with writable permissions (`755`):
- `/htdocs/uploads/media/` (public uploaded images — PHP execution disabled via `/htdocs/uploads/.htaccess`)
- `/htdocs/uploads/private/` (private model application photos — direct web access completely denied via `/htdocs/uploads/private/.htaccess`)

## Step 8: Enable Free SSL (HTTPS)
1. In the InfinityFree Client Area, open **Free SSL Certificates** and issue/install a certificate for your domain.
2. Wait 15–30 minutes for propagation, then verify your site loads over `https://`.
3. `htdocs/.htaccess` automatically redirects HTTP traffic to HTTPS, and `api/bootstrap.php` enables `Secure` + `HttpOnly` + `SameSite=Lax` cookies.

## Step 9: Create Your First Administrator Account
1. Visit `https://yourdomain.com/admin`.
2. Because the `admins` table is empty on a fresh install, the console automatically displays the **Initial Admin Setup** form.
3. Enter your administrator email and a strong password (minimum 10 characters) and submit.
4. `api/install.php` hashes your password with PHP `password_hash()` (bcrypt/argon2) and **permanently locks itself** once the first admin row exists.
   - For extra hygiene, you may also delete `htdocs/api/install.php` after setup.

## Step 10: Post-Deployment Verification Checklist
- [ ] **Public Navigation**: Open `/`, `/about`, `/models`, `/services`, `/portfolio`, `/casting`, `/contact`, and `/apply` — refresh directly on each route to confirm `.htaccess` SPA routing works.
- [ ] **Contact Actions & Floating Widget**: Verify Call Now (`+91 8910459607`), WhatsApp click-to-chat pre-filled message, and Email (`zsfilmproduction@gmail.com`) open cleanly on desktop and mobile.
- [ ] **Visual Website Editor**: In `/admin` → **Website Editor**, edit a headline, click **Save Draft** (confirm live site is unchanged), then click **Publish** (confirm live site updates immediately and version history records it).
- [ ] **Central Media Library**: Upload a JPG/PNG/WebP image, confirm it renders from `/uploads/media/`, and verify accessing a `.php` file inside `/uploads/` is forbidden.
- [ ] **Offers & Popups**: Activate a test popup template with an IST schedule window, verify it appears on the public site, and confirm Impressions/Clicks update inside **Offers & Popups**.
- [ ] **Private Model Applications & Enquiries**: Submit a test enquiry and a test model application with photos; confirm both appear in `/admin`, and confirm direct URL access to `/uploads/private/` returns `403 Forbidden`.
