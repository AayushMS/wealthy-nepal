# Quick Start Guide

Get up and running with Wealthy in 5 minutes!

## Prerequisites

- Node.js v18+ installed
- npm or yarn

## Setup Steps

### 1. Start the Backend

Open a terminal and run:

```bash
cd backend
npm install  # Already done if you followed setup
npm run dev
```

The backend will start on http://localhost:5000

You should see:
```
✅ Database schema initialized successfully
🚀 Wealthy API server is running on port 5000
```

### 2. Start the Frontend

Open a **new terminal** and run:

```bash
cd frontend
npm install  # Already done if you followed setup
npm run dev
```

The frontend will start on http://localhost:5173

### 3. Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

### 4. Create Your Account

1. Click "Sign up" on the login page
2. Fill in your details:
   - Name
   - Email
   - Phone (optional)
   - Password (min 8 chars with uppercase, lowercase, number, and special char)
3. Click "Create Account"

### 5. Start Using Wealthy!

After registration, you'll be redirected to the dashboard where you can:

- View your financial overview
- Add transactions (income/expenses)
- Set up budgets
- Create savings goals
- Track bills

## Features to Try

### Add Your First Transaction
1. Go to Transactions (click on the sidebar)
2. Click "Add Transaction"
3. Fill in the details (amount, category, date)
4. Choose a payment method (Cash, eSewa, Khalti, etc.)

### Set Up a Budget
1. Go to Budgets
2. Click "Add Budget"
3. Choose a category (e.g., Groceries)
4. Set your monthly limit
5. Track your spending against the budget

### Create a Savings Goal
1. Go to Goals
2. Click "Create Goal"
3. Name your goal (e.g., "Emergency Fund")
4. Set target amount and deadline
5. Add contributions as you save

## Nepal-Specific Features

- All amounts are in Nepali Rupees (रू)
- Categories are bilingual (English/Nepali)
- Supports local payment methods:
  - eSewa
  - Khalti
  - Bank Transfer
  - Cash

## Default Categories

### Expense Categories
- Groceries (किराना)
- Transportation (यातायात)
- Utilities (बिजुली/पानी)
- Mobile Recharge (मोबाइल)
- Internet (इन्टरनेट)
- Education (शिक्षा)
- Healthcare (स्वास्थ्य)
- Entertainment (मनोरञ्जन)
- And more...

### Income Categories
- Salary (तलब)
- Business (व्यापार)
- Freelance (फ्रीलान्स)
- Rental Income (भाडा आम्दानी)
- Investments (लगानी)

## Keyboard Shortcuts

- Toggle Dark Mode: Click on the moon/sun icon in the sidebar
- Navigate: Use the sidebar menu

## Troubleshooting

### Backend won't start
- Make sure port 5000 is not in use
- Check that you're in the `backend` directory
- Run `npm install` again

### Frontend won't start
- Make sure port 5173 is not in use
- Check that you're in the `frontend` directory
- Run `npm install` again

### Can't login after registration
- Check the browser console for errors
- Make sure the backend is running
- Check that the API URL in frontend/.env is correct

## Next Steps

- Explore all features
- Customize categories
- Set up recurring bills
- Check out the reports section
- Enable dark mode for night-time use

## Support

For issues, check:
- README.md for detailed documentation
- Backend API endpoints documentation
- Frontend component documentation

---

Enjoy using Wealthy! 🎉
