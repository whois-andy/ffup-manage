# One-time setup

Already done: the GitHub repo, the Supabase project (Frankfurt), GitHub Pages set to
**GitHub Actions**, the `SUPABASE_DB_URL` secret, and the public URL + publishable key in `src/supabase.ts`.

## 1. Supabase sign-in settings (do this before merging)

In the Supabase project **ffup-manage**:

1. **Authentication → Sign In / Providers**
   - **Allow new users to sign up**: **OFF**. Nobody can create an account from the app or the API.
   - **Email** provider: **on** (that is how people log in). **Confirm email**: off.
2. **Authentication → URL Configuration**
   - **Site URL**: `https://whois-andy.github.io/ffup-manage/`

## 2. Create the accounts (only the owner can)

**Authentication → Users → Add user → Create new user**: email, password,
and tick **Auto Confirm User**. Repeat for each person.

- **The very first account becomes the Admin.** Create your cousin's account first.
- Every account after that is an **Employee**.
- The name in the app starts as the part of the email before `@` (e.g. `ardi@…` → "ardi").
  The admin can change it under **Punëtorët → Ndrysho**.
- The admin can also switch someone off (**Çaktivizo**) or change a role, but cannot create accounts.

Forgot password: **Authentication → Users → (the user) → … → Update password** (or send a recovery link).
Someone leaves: the admin taps **Çaktivizo**; to remove them for good, delete the user in Supabase
(do it only if they have no sales you want to keep linked to their name; their sales stay either way).

## 3. Log in

Open https://whois-andy.github.io/ffup-manage/ and log in with the email and password from step 2.
On a phone: Share → **Add to Home Screen**.

## 4. Products

Admin → **Produktet**:

1. JNR 18K and JNR 10K are already there. A new puff size (e.g. "JNR 22K") is added under **Types de puffs** at the bottom of the Produits page.
2. **Shto produkt**: name, flavor, type, purchase price, selling price, starting stock, picture.
   The starting stock is saved as a purchase, so "money spent" is right from day one.
3. New delivery → **+ Stoku** on the product.

Pictures: **Ngarko foto** uploads one from the phone (made smaller automatically), or paste a link.

## Never in this repo

The secret key (`sb_secret_...`), the `service_role` key, or the database password / address.
They only belong in Supabase itself and in the GitHub secret.
