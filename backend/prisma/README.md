# Prisma + Supabase Guide

This directory contains the Prisma schema for the Chimera backend. You can use it to evolve the database schema and push it directly to your Supabase (PostgreSQL) project.

## Prerequisites

- `DATABASE_URL` in `backend/.env` must point to your Supabase connection (the pooling URL works best).
- Optional: `DIRECT_DATABASE_URL` if you want Prisma Migrate to run against the direct connection.
- Run `npm install` in `backend/` so the `prisma` CLI and `@prisma/client` are available.

## Common workflows

### Generate Prisma Client

```bat
npm run prisma:generate
```

Run this whenever you update `schema.prisma` so the generated client reflects the latest tables.

### Push schema changes to Supabase

```bat
npm run prisma:db:push
```

`db push` is perfect when collaborating on a hosted database such as Supabase because it updates the remote schema without creating migration files.

### Create a new migration (optional)

If you prefer migration files, use:

```bat
npm run prisma:migrate -- --name <migration-name>
```

This command will create a migration under `prisma/migrations/` and apply it to the database configured in `DATABASE_URL`.

### Explore data with Prisma Studio

```bat
npm run prisma:studio
```

Prisma Studio opens an interactive UI so you can inspect and edit records in Supabase.

## Next steps

- After pushing the schema, run `npm run prisma:generate` to keep the client in sync.
- Integrate `@prisma/client` inside your NestJS services wherever you need to read/write Supabase data.
- Consider adding a seed script (e.g. `prisma/seed.ts`) for local bootstrap data if needed.
