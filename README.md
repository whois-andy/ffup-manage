# FFUP Manage

Simple inventory and sales system for disposable vapes, made for phones.

**Live app:** https://whois-andy.github.io/ffup-manage/

## Who can do what

| | Admin | Employee |
| --- | :---: | :---: |
| See products, picture and selling price | ✅ | ✅ |
| Register a sale (stock goes down by itself) | ✅ | ✅ |
| Cancel own sale (within 10 minutes) | ✅ | ✅ |
| Report a missing / low flavor | ✅ | ✅ |
| Sell without internet (sent automatically later) | ✅ | ✅ |
| "To order" list (badge), print it, mark as ordered | ✅ | ❌ |
| Purchase prices, profit, revenue, stock value | ✅ | ❌ |
| Add / edit / archive products and vape types | ✅ | ❌ |
| Add stock (purchases) and see money spent | ✅ | ❌ |
| Sales history, delete any sale | ✅ | ❌ |
| Rename / deactivate employees, change roles | ✅ | ❌ |
| **Create accounts** | only the owner, in the Supabase dashboard | ❌ |

These rules are enforced **in the database** (row level security + functions in
`supabase/migrations`), not just hidden in the app. An employee who opens the browser
tools still cannot read purchase prices, sales or other employees.

## How it is built

- **App:** React + TypeScript + Vite, published to **GitHub Pages** by `.github/workflows/deploy.yml`.
- **Data and logins:** **Supabase** (free plan, Frankfurt).
- **Database changes:** SQL files in `supabase/migrations`. After every push to `main`, GitHub
  applies the new files to Supabase (needs the `SUPABASE_DB_URL` repository secret), then publishes the app.
  A file is applied once and must never be edited after it is merged: a change is a new file (`0002_...sql`).

## Without internet

- The app is stored on the phone (service worker), so it opens without internet once it has been opened online.
- A sale made offline waits on the phone (`src/offline.ts`) and is sent as soon as the connection is back,
  with the time it really happened. Each sale has its own id, so it can never be counted twice.
- A late sale is always recorded (the vape already left the shop); if the stock was too low, the stock goes to 0.
- Admin pages (money, products, employees) need internet.

## Money logic

- **Purchase price / selling price** are set per product. Profit per unit = selling − purchase.
- **Add stock** records a purchase (quantity × purchase price) → that is "money spent on stock".
- **Every sale stores the price and cost at that moment**, so changing a price later never changes old profit.
- **Profit** = Σ (selling price − purchase price) × quantity over the sales in the period.
- **Stock correction** in the product form changes the count without recording a purchase (for counting mistakes).

## One-time setup

See [docs/setup.md](docs/setup.md).

## Working on it

```bash
npm install
npm run dev      # http://localhost:5173/ffup-manage/
npm run build    # type-check + production build
```
