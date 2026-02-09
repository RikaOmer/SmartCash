# SmartCash - Financial Analysis Application

[![Phase 2 Complete](https://img.shields.io/badge/Phase%202-Complete-success)](https://github.com/RikaOmer/SmartCash)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A full-stack financial analysis application for Israeli users to track multiple bank accounts and credit cards, with Hebrew support and multi-currency handling.

## Features

- ✅ **Multi-Account Support** - Track multiple credit cards and bank accounts separately
- ✅ **Hebrew Excel Upload** - Upload Hebrew bank files with automatic format detection
- ✅ **Multi-Currency** - USD, EUR → ILS conversion with exchange rate preservation
- ✅ **Auto-Categorization** - 15 default Hebrew categories with Israeli merchant patterns
- ✅ **Advanced Filtering** - Filter by account, category, date range, search
- ✅ **Transaction Management** - Full CRUD operations with pagination
- ✅ **Dashboard Analytics** - Multi-account overview with spending breakdowns
- 🔐 **Secure Authentication** - JWT-based user authentication
- 📱 **Responsive Design** - Modern UI with Tailwind CSS

### Planned Features
- 📈 **Advanced Analytics** - Trend analysis and detailed visualizations
- 💰 **Budget Tracking** - Create budgets and compare actual vs planned spending
- 🏦 **Loan Management** - Track loans with amortization schedules

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool
- **Zustand** - State management
- **React Router v6** - Navigation
- **shadcn/ui + Tailwind CSS** - UI components
- **Recharts** - Data visualizations
- **TanStack Query** - API data fetching
- **xlsx (SheetJS)** - Excel file parsing

### Backend
- **Node.js 20** with Express and TypeScript
- **PostgreSQL 16** - Database
- **Prisma ORM** - Type-safe database access
- **JWT** - Authentication
- **Zod** - Schema validation
- **Multer** - File upload handling

## Project Structure

```
SmartCash/
├── packages/
│   ├── frontend/          # React application
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── store/
│   │   │   ├── lib/
│   │   │   └── App.tsx
│   │   └── package.json
│   └── backend/           # Express API server
│       ├── src/
│       │   ├── routes/
│       │   ├── middleware/
│       │   ├── utils/
│       │   ├── config/
│       │   └── server.ts
│       ├── prisma/
│       │   └── schema.prisma
│       └── package.json
├── DATA/
│   └── Bank/             # Store bank data files here
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v20 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v8 or higher) - Install with: `npm install -g pnpm`
- **PostgreSQL** (v16 or higher) - [Download](https://www.postgresql.org/download/) or use Docker

## Installation

### 1. Clone and Install Dependencies

```bash
cd "C:\Users\omerr\OneDrive\שולחן העבודה\SmartCash"

# Install all dependencies (root + both packages)
pnpm install
```

### 2. Setup PostgreSQL Database

**Option A: Using Docker (Recommended)**
```bash
docker run --name smartcash-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=smartcash \
  -p 5432:5432 \
  -d postgres:16
```

**Option B: Local PostgreSQL**
- Install PostgreSQL and create a database named `smartcash`

### 3. Configure Environment Variables

**Backend:**
```bash
cd packages/backend
cp .env.example .env
```

Edit `packages/backend/.env` and update:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/smartcash?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-this"
PORT=3001
FRONTEND_URL=http://localhost:5173
```

**Frontend:**
```bash
cd packages/frontend
cp .env.example .env
```

Edit `packages/frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

### 4. Initialize Database

```bash
cd packages/backend

# Generate Prisma Client
pnpm prisma:generate

# Run database migrations
pnpm prisma:migrate

# (Optional) Open Prisma Studio to view/edit data
pnpm prisma:studio
```

## Running the Application

### Development Mode

Open **3 terminals**:

**Terminal 1 - Backend:**
```bash
cd packages/backend
pnpm dev
```
Server will run on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd packages/frontend
pnpm dev
```
App will open at `http://localhost:5173`

**Terminal 3 - Prisma Studio (Optional):**
```bash
cd packages/backend
pnpm prisma:studio
```
Studio will open at `http://localhost:5555`

### Quick Start (All at once)

From the root directory:
```bash
pnpm dev
```

## First Time Setup - Create an Account

1. Open `http://localhost:5173` in your browser
2. You'll be redirected to the login page
3. Click "Register" to create a new account
4. Fill in:
   - Email
   - Password (minimum 8 characters)
   - Name (optional)
5. Click "Register" - you'll be automatically logged in

## Project Status

✅ **Phase 1 - Foundation (COMPLETED)**
- [x] Monorepo setup with pnpm
- [x] Frontend with Vite + React + TypeScript
- [x] Backend with Express + TypeScript
- [x] PostgreSQL database with Prisma
- [x] JWT authentication system
- [x] Basic layout and routing

✅ **Phase 2 - Excel Upload & Transactions (COMPLETED)**
- [x] Multi-account support (credit cards, bank accounts, savings)
- [x] Excel file upload API with Hebrew support
- [x] Transaction CRUD operations
- [x] Category management (15 default Hebrew categories)
- [x] Auto-categorization with pattern matching
- [x] Multi-currency support (USD, EUR → ILS)
- [x] Advanced filtering and pagination
- [x] Bulk processing (500 transactions per batch)

📋 **Phase 3 - Dashboard & Analytics (TODO)**
- [ ] Spending breakdown charts
- [ ] Trend analysis
- [ ] Dashboard summary cards

📋 **Phase 4 - Budget Management (TODO)**
- [ ] Budget creation and tracking
- [ ] Actual vs planned comparison

📋 **Phase 5 - Loan Tracking (TODO)**
- [ ] Loan management
- [ ] Amortization schedules
- [ ] Payment tracking

## Database Schema

### Core Models

- **User** - User accounts with authentication
- **Transaction** - Bank transactions from uploaded Excel files
- **Category** - Spending categories (hierarchical)
- **CategoryRule** - Auto-categorization rules
- **Budget** - Budget definitions with time periods
- **BudgetItem** - Individual budget line items
- **Loan** - Loan information
- **LoanPayment** - Payment history for loans
- **UploadBatch** - Track Excel upload history

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token

### Future Endpoints (Phase 2+)
- `/api/transactions` - Transaction CRUD
- `/api/categories` - Category management
- `/api/budgets` - Budget management
- `/api/loans` - Loan tracking
- `/api/analytics` - Analytics data

## Development Commands

```bash
# Root level
pnpm dev              # Run all packages in dev mode
pnpm build            # Build all packages
pnpm lint             # Lint all packages
pnpm format           # Format code with Prettier

# Frontend
cd packages/frontend
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build
pnpm lint             # Lint code

# Backend
cd packages/backend
pnpm dev              # Start dev server with hot reload
pnpm build            # Build TypeScript
pnpm start            # Run production build
pnpm prisma:generate  # Generate Prisma Client
pnpm prisma:migrate   # Run migrations
pnpm prisma:studio    # Open Prisma Studio
```

## Testing the API

### Register a User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Health Check
```bash
curl http://localhost:3001/health
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running: `docker ps` or check local service
- Verify `DATABASE_URL` in `.env` matches your setup
- Check firewall/antivirus isn't blocking port 5432

### Port Already in Use
- Backend (3001): Change `PORT` in `packages/backend/.env`
- Frontend (5173): Change in `packages/frontend/vite.config.ts`

### Prisma Issues
```bash
# Reset database (WARNING: deletes all data)
cd packages/backend
pnpm prisma migrate reset

# Regenerate client
pnpm prisma:generate
```

### Module Not Found
```bash
# Reinstall dependencies
pnpm install

# Clear cache
rm -rf node_modules
rm -rf packages/*/node_modules
pnpm install
```

## Next Steps

1. **Prepare Sample Data**: Collect Excel files from your bank for Phase 2 implementation
2. **Phase 2 Implementation**: Excel upload and transaction management
3. **Phase 3 Implementation**: Analytics and visualizations
4. **Phase 4 Implementation**: Budget tracking
5. **Phase 5 Implementation**: Loan management

## Security Notes

- Change JWT secrets in production
- Use strong passwords
- Enable HTTPS in production
- Set up CORS properly for production domains
- Keep dependencies updated

## Contributing

This is a personal project. Feel free to fork and customize for your needs.

## License

MIT
