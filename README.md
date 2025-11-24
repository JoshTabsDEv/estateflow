## EstateFlow · Real State Management

Role based booking system built with **Next.js App Router**, **Tailwind**, **NextAuth (credentials + Google)** and **MySQL via mysql2**. Admins can publish and maintain listings, while standard users browse, book, and review their reservations.

### Features

- Admin dashboard with property CRUD (create, update, delete) and live booking feed.
- User dashboard focused on viewing properties, confirming bookings, and reviewing their history.
- Polished UI powered by **shadcn/ui** (New York theme) and Tailwind CSS.
- Built-in admin account (`admin` / `admin`) auto-provisioned in MySQL.
- Google OAuth flow that automatically assigns the `user` role.
- Ready for Vercel: no Prisma, no filesystem writes, pooled MySQL connections.

### Environment variables

Create a `.env.local` file with either a `DATABASE_URL` or discrete credentials:

```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-long-random-value

GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Single string (preferred for DigitalOcean / PlanetScale / etc.)
DATABASE_URL=mysql://user:password@host:25060/real_state_db

# Or explicit connection details
DB_HOST=...
DB_PORT=25060
DB_NAME=real_state_db
DB_USER=...
DB_PASSWORD=...

# Optional TLS helpers
MYSQL_SSL=true
MYSQL_SSL_REJECT_UNAUTHORIZED=false # or true with MYSQL_CA_CERT
MYSQL_CA_CERT="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
```

> The first run automatically creates the required tables (`users`, `properties`, `bookings`) and seeds the admin account.

### Database schema

- `users`: stores both credential and Google accounts with `role` column.
- `properties`: property listings with status `available|booked`.
- `bookings`: references `users` + `properties`, stores booking date & notes, and marks the property as booked.

Need a SQL file for cloud providers like DigitalOcean? Use `schema.sql` in the repo root. It mirrors the runtime bootstrap (tables + seeded admin) so you can run:

```bash
mysql -u <user> -p -h <host> <database> < schema.sql
```

### Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. After signing in:

- Admins are redirected to `/admin`.
- Users (including Google sign-ins) land on `/dashboard`.

### Testing the flows

1. Sign in with username `admin` and password `admin`.
2. Create a few properties from the admin dashboard.
3. Sign out and log in with Google or create another credentialed user directly in the database.
4. Book a property and verify the booking shows up for both the user and admin.

### Deploying to Vercel

1. Push this repo to GitHub/GitLab.
2. Create a new Vercel project and select this repository.
3. In Vercel → Project Settings → Environment Variables, add the same variables from `.env.local`.
4. Connect a production-ready MySQL instance (e.g., PlanetScale, Neon, RDS) and redeploy.

That’s it — EstateFlow will be live with role-aware dashboards, Google auth, and MySQL persistence.
