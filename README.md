# Diviup Starter

## Quick start
1) Install deps
```bash
npm i
```

2) Env
- Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `NEXTAUTH_SECRET` etc.

3) Prisma
```bash
npx prisma migrate dev -n init
npm run db:seed
```

4) Dev
```bash
npm run dev
```

Sign in at `/signin` — use Mailhog at http://localhost:8025 to catch emails.
