# SmartCash - Quick Setup Guide

Follow these steps to get SmartCash up and running.

## Step 1: Install Dependencies

```bash
# Make sure you have pnpm installed
npm install -g pnpm

# Install all project dependencies
pnpm install
```

## Step 2: Setup Database

### Option A: Docker (Easiest)

```bash
docker run --name smartcash-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=smartcash \
  -p 5432:5432 \
  -d postgres:16
```

### Option B: Local PostgreSQL

1. Install PostgreSQL 16+
2. Create database: `CREATE DATABASE smartcash;`

## Step 3: Configure Environment

```bash
# Backend
cd packages/backend
cp .env.example .env

# Frontend
cd packages/frontend
cp .env.example .env
```

**IMPORTANT:** Edit `packages/backend/.env` and change the JWT secrets!

## Step 4: Initialize Database

```bash
cd packages/backend

# Generate Prisma Client
pnpm prisma:generate

# Create database tables
pnpm prisma:migrate
```

## Step 5: Start the Application

Open 2 terminals:

**Terminal 1 (Backend):**
```bash
cd packages/backend
pnpm dev
```

**Terminal 2 (Frontend):**
```bash
cd packages/frontend
pnpm dev
```

## Step 6: Create Your Account

1. Open http://localhost:5173
2. Click "Register"
3. Enter email and password (min 8 chars)
4. Start using SmartCash!

## Verification Checklist

- [ ] Backend running on http://localhost:3001
- [ ] Frontend running on http://localhost:5173
- [ ] Can register a new account
- [ ] Can login successfully
- [ ] Dashboard loads after login
- [ ] Can navigate between pages

## Need Help?

- Check `README.md` for detailed documentation
- Verify PostgreSQL is running: `docker ps` or check local service
- Check terminal logs for error messages
- Ensure all `.env` files are configured correctly

## Next Steps

Once everything is running:

1. Explore the dashboard and pages
2. Prepare your bank Excel files for Phase 2
3. Check the implementation plan in the project documentation
