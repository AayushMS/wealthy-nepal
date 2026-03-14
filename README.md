# Wealthy - Personal Finance Management for Nepali Users

A full-stack personal finance management web application specifically designed for Nepali users. Track income, expenses, budgets, and savings goals with an intuitive, modern UI featuring Nepali Rupee (NPR) currency support, bilingual categories, and a beautiful dark mode.

![Nepal Flag Colors](https://img.shields.io/badge/Made%20for-Nepal-DC143C?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)

## Features

### Core Features
- **Authentication & User Management**
  - Secure email/password registration and login
  - JWT-based authentication
  - Password strength validation
  - Profile management

- **Dashboard**
  - Monthly income vs expenses overview
  - Current month spending by category
  - Spending trends over last 6 months
  - Budget utilization meters
  - Recent transactions list
  - Upcoming bills reminder

- **Transaction Management**
  - Add, edit, and delete income/expense transactions
  - Support for multiple payment methods (Cash, Bank Transfer, eSewa, Khalti, Credit/Debit Card)
  - Search and filter transactions
  - Transaction categorization

- **Budget Management**
  - Set monthly budgets by category
  - Budget vs actual spending visualization
  - Budget utilization tracking

- **Savings Goals**
  - Create multiple savings goals
  - Track progress with visual indicators
  - Add contributions to goals

- **Bill Reminders**
  - Add recurring bills
  - Track upcoming bills
  - Mark bills as paid

- **Reports & Analytics**
  - Monthly and yearly expense reports
  - Category-wise spending breakdown
  - Income vs expense trends

### Nepal-Specific Features
- **Currency**: All amounts displayed in Nepali Rupees (रू)
- **Bilingual Categories**: Both English and Nepali category names
- **Local Payment Methods**: Support for eSewa, Khalti, and other local payment systems
- **Nepal-inspired Design**: Color scheme inspired by the Nepal flag

### UI/UX Features
- **Modern Design**: Clean, minimal interface with smooth animations
- **Dark Mode**: Full dark mode support
- **Responsive**: Mobile-first design that works on all devices
- **Accessible**: Proper color contrast and keyboard navigation

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Zustand** for state management
- **Axios** for API requests
- **React Hook Form** with Zod validation
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **SQLite** for database (via better-sqlite3)
- **JWT** for authentication
- **bcrypt** for password hashing

## Project Structure

```
wealthy/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route controllers
│   │   ├── database/          # Database schema and connection
│   │   ├── middleware/        # Auth and error handling middleware
│   │   ├── routes/            # API routes
│   │   ├── utils/             # Utility functions
│   │   └── server.ts          # Main server file
│   ├── database/              # SQLite database files
│   ├── .env                   # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/        # Reusable components
    │   │   ├── ui/           # UI components (Button, Input, Card)
    │   │   └── Layout.tsx    # Main layout with sidebar
    │   ├── pages/            # Page components
    │   │   ├── Login.tsx
    │   │   ├── Register.tsx
    │   │   └── Dashboard.tsx
    │   ├── store/            # Zustand store
    │   ├── lib/              # API client and utilities
    │   ├── App.tsx           # Main app with routing
    │   └── main.tsx          # Entry point
    ├── .env                  # Environment variables
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.ts
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd wealthy
   ```

2. **Set up the Backend**
   ```bash
   cd backend
   npm install

   # Environment variables are already set in .env
   # You can modify them if needed

   # Start the backend server
   npm run dev
   ```

   The backend will start on `http://localhost:5000`

3. **Set up the Frontend**
   ```bash
   # In a new terminal
   cd frontend
   npm install

   # Environment variables are already set in .env
   # The API URL points to http://localhost:5000/api

   # Start the frontend development server
   npm run dev
   ```

   The frontend will start on `http://localhost:5173`

4. **Access the Application**
   - Open your browser and navigate to `http://localhost:5173`
   - Register a new account to get started

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login
- `POST /api/auth/request-password-reset` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### User
- `GET /api/user/profile` - Get user profile
- `PATCH /api/user/profile` - Update profile
- `POST /api/user/change-password` - Change password
- `POST /api/user/complete-onboarding` - Complete onboarding
- `DELETE /api/user/account` - Delete account

### Transactions
- `GET /api/transactions` - Get all transactions (with filters)
- `GET /api/transactions/:id` - Get single transaction
- `POST /api/transactions` - Create transaction
- `PATCH /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/stats` - Get transaction statistics

### Budgets
- `GET /api/budgets` - Get all budgets
- `GET /api/budgets/:id` - Get single budget
- `POST /api/budgets` - Create budget
- `PATCH /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget
- `GET /api/budgets/summary` - Get budget summary

### Goals
- `GET /api/goals` - Get all goals
- `GET /api/goals/:id` - Get single goal
- `POST /api/goals` - Create goal
- `PATCH /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal
- `POST /api/goals/:id/contributions` - Add contribution
- `GET /api/goals/:id/contributions` - Get contributions

### Bills
- `GET /api/bills` - Get all bills
- `GET /api/bills/:id` - Get single bill
- `POST /api/bills` - Create bill
- `PATCH /api/bills/:id` - Update bill
- `DELETE /api/bills/:id` - Delete bill
- `POST /api/bills/:id/pay` - Mark bill as paid
- `GET /api/bills/upcoming` - Get upcoming bills

### Dashboard
- `GET /api/dashboard` - Get dashboard data
- `GET /api/dashboard/monthly-report` - Get monthly report
- `GET /api/dashboard/yearly-report` - Get yearly report

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create custom category
- `PATCH /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

## Database Schema

The application uses SQLite with the following main tables:

- **users** - User accounts and preferences
- **transactions** - Income and expense transactions
- **budgets** - Monthly budget allocations
- **goals** - Savings goals
- **goal_contributions** - Contributions to goals
- **bills** - Recurring bills and reminders
- **bill_payments** - Bill payment history
- **categories** - Default and custom categories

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
- Dining Out (बाहिर खाना)
- Festivals/Ceremonies (चाडपर्व)
- Rent (घर भाडा)
- Insurance (बीमा)
- Shopping (किनमेल)

### Income Categories
- Salary (तलब)
- Business (व्यापार)
- Freelance (फ्रीलान्स)
- Rental Income (भाडा आम्दानी)
- Investments (लगानी)

## Extending the Application

### Adding New Pages

1. Create a new page component in `frontend/src/pages/`
2. Add the route in `frontend/src/App.tsx`
3. Add navigation link in `frontend/src/components/Layout.tsx`

### Adding New API Endpoints

1. Create controller in `backend/src/controllers/`
2. Create route file in `backend/src/routes/`
3. Register route in `backend/src/server.ts`
4. Add API function in `frontend/src/lib/api.ts`

### Customizing Styles

The application uses Tailwind CSS. You can:
- Modify `frontend/tailwind.config.js` to add custom colors, fonts, etc.
- Add custom CSS in component files
- Nepal flag colors are available as `nepal-red` and `nepal-blue`

## Features to Implement

The following features have placeholder pages and can be fully implemented:

1. **Transactions Page** - Full CRUD interface for transactions
2. **Budgets Page** - Budget management interface
3. **Goals Page** - Goals tracking interface
4. **Reports Page** - Detailed reports and charts
5. **Settings Page** - User settings and preferences
6. **Onboarding Flow** - Multi-step onboarding for new users
7. **Data Export/Import** - CSV/JSON export and import functionality
8. **Receipt Upload** - Image upload for transaction receipts
9. **Charts & Visualizations** - Using Chart.js or Recharts
10. **Nepali Date System** - Full Bikram Sambat calendar support

## Development Commands

### Backend
```bash
npm run dev      # Start development server with hot reload
npm run build    # Build TypeScript to JavaScript
npm start        # Start production server
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Security Notes

- Change the `JWT_SECRET` in `backend/.env` before deploying to production
- The default password requirements:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character
- All passwords are hashed using bcrypt with 10 salt rounds
- JWT tokens expire after 7 days by default

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License

## Acknowledgments

- Designed specifically for the Nepali community
- Color scheme inspired by the Nepal flag
- Built with modern web technologies for the best user experience

---

Made with ❤️ for Nepal 🇳🇵
