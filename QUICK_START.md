# SmartCash - Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Database Setup (2 minutes)
```bash
# Install PostgreSQL if needed, then:
psql -U postgres
CREATE DATABASE smartcash;
\q
```

Update `packages/backend/.env` with your PostgreSQL password:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/smartcash?schema=public"
```

### Step 2: Backend Setup (1 minute)
```bash
cd packages/backend
npm install
npx prisma migrate dev --name add-accounts-and-multi-currency
npx prisma generate
npm run dev
```

### Step 3: Frontend Setup (1 minute)
Open a **new terminal**:
```bash
cd packages/frontend
npm install
npm run dev
```

### Step 4: First Use (1 minute)
1. Go to http://localhost:5173
2. Click "Register" and create an account
3. Go to "Categories" → Click "Initialize Default Categories"
4. Go to "Transactions" → Click "Upload Excel"
5. Select a file from `DATA/Bank/`

**Done! Your data is now imported with accounts and categories!**

---

## 📊 What You Can Do Now

### Upload Transactions
- Drag and drop Excel files
- Automatic account detection
- Multi-currency support
- Hebrew merchant names
- Auto-categorization

### View Dashboard
- Total balance across all accounts
- Monthly/weekly spending
- Per-account statistics
- Top spending accounts
- Recent activity

### Manage Accounts
- Add/edit/delete accounts
- View account statistics
- Track multiple credit cards
- Separate bank accounts

### Filter Transactions
- By account (credit card, bank)
- By category
- By date range
- Search by merchant name

### Manage Categories
- 15 default Hebrew categories
- Create custom categories
- Set auto-categorization rules
- View transactions per category

---

## 🎯 Key Features

✅ **Multi-Account Support** - Track each credit card and bank account separately
✅ **Hebrew Data** - Full support for Hebrew Excel files
✅ **Multi-Currency** - USD/EUR displayed with ILS conversion
✅ **Auto-Categorization** - Israeli merchant recognition
✅ **Modern UI** - Beautiful, responsive design
✅ **Fast Import** - Bulk processing of 1000s of transactions

---

## 📁 Test Files

Your Excel files are in `DATA/Bank/`:
- **Credit Card:** `פירוט חיובים לכרטיס מאסטרקארד 4045.xlsx`
- **Bank Account:** `פירוט עסקאות.xlsx`

Upload these to see the system in action!

---

## 🔧 Troubleshooting

**Database connection error?**
- Make sure PostgreSQL is running
- Check your password in `.env`

**Port already in use?**
- Backend uses port 3001
- Frontend uses port 5173
- Stop other services using these ports

**Categories not showing?**
- Click "Initialize Default Categories" in Categories page

**Need help?**
- Check `FINAL_SUMMARY.md` for detailed docs
- Check `IMPLEMENTATION_STATUS.md` for technical details

---

## 🎉 You're All Set!

Start uploading your Excel files and explore your financial data with SmartCash!
