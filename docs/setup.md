# One-time setup

Already done: the GitHub repo, the Supabase project (Frankfurt), GitHub Pages set to
**GitHub Actions**, the `SUPABASE_DB_URL` secret, and the public URL + publishable key in `src/supabase.ts`.

## 1. Supabase sign-in settings

In the Supabase project **ffup-manage**:

1. **Authentication → Sign In / Providers → Email**
   - **Enable Email provider**: on
   - **Confirm email**: **off** (employees get their password from the admin; no emails are sent)
   - Save
2. **Authentication → Sign In / Providers** (top of the page, "User Signups")
   - **Allow new users to sign up**: **on**. This is safe: the database refuses every sign-up
     except the very first one (the admin) and the ones the admin invited.
3. **Authentication → URL Configuration**
   - **Site URL**: `https://whois-andy.github.io/ffup-manage/`

## 2. Create the admin

Right after the first deploy, open https://whois-andy.github.io/ffup-manage/ and tap
**“Konfigurimi i parë? Krijo llogarinë e adminit”**. The first account ever created becomes the
**Admin**. After that, nobody can create an account from the login page.

Do this straight away, before sharing the link with anybody.

## 3. Add employees

Admin → **Punëtorët** → **Shto punëtor**: name, an email and a password (8+ characters).
Give the employee the email and password. They can change the password under **Llogaria**.

- Someone leaves → **Çaktivizo**. They are locked out immediately; their past sales stay in the history.
- Forgot password → deactivate the old account and create a new one with another email,
  or reset it in Supabase: **Authentication → Users → … → Send password recovery / Update user**.

## 4. Products

Admin → **Produktet**:

1. Add the vape types first (e.g. "Elf Bar 600", "Lost Mary") at the bottom of the page.
2. **Shto produkt**: name, flavor, type, purchase price, selling price, starting stock, picture.
   The starting stock is saved as a purchase, so "money spent" is right from day one.
3. New delivery → **+ Stoku** on the product.

Pictures: **Ngarko foto** uploads one from the phone (made smaller automatically), or paste a link.

## Never in this repo

The secret key (`sb_secret_...`), the `service_role` key, or the database password / address.
They only belong in Supabase itself and in the GitHub secret.
