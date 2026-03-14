# Features to Implement

This document lists features that have backend support but need frontend implementation, as well as features that can be added to enhance the application.

## Frontend Pages to Complete

### 1. Transactions Page (`/transactions`)
**Backend:** ✅ Complete
**Frontend:** ⏳ Placeholder

**What to build:**
- Transaction list with filters (date range, category, type, amount range)
- Add/Edit/Delete transaction forms
- Search functionality
- Pagination
- Transaction details view
- Receipt upload (optional)
- Bulk import from CSV

**API Endpoints Available:**
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create transaction
- `PATCH /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/stats` - Get statistics

### 2. Budgets Page (`/budgets`)
**Backend:** ✅ Complete
**Frontend:** ⏳ Placeholder

**What to build:**
- Budget list for current month
- Add/Edit/Delete budget forms
- Budget vs actual spending visualization
- Progress bars showing utilization
- Budget summary card
- Monthly budget selector
- Budget alerts (80%, 100% exceeded)

**API Endpoints Available:**
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create budget
- `PATCH /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget
- `GET /api/budgets/summary` - Get budget summary

### 3. Goals Page (`/goals`)
**Backend:** ✅ Complete
**Frontend:** ⏳ Placeholder

**What to build:**
- Goals list with progress indicators
- Add/Edit/Delete goal forms
- Add contribution modal
- Progress visualization (circular progress, bars)
- Contribution history
- Goal completion celebration
- Timeline view for goals

**API Endpoints Available:**
- `GET /api/goals` - Get all goals
- `POST /api/goals` - Create goal
- `PATCH /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal
- `POST /api/goals/:id/contributions` - Add contribution
- `GET /api/goals/:id/contributions` - Get contributions

### 4. Reports Page (`/reports`)
**Backend:** ✅ Complete
**Frontend:** ⏳ Placeholder

**What to build:**
- Monthly report view with charts
- Yearly report view
- Date range selector
- Category breakdown (pie/donut chart)
- Income vs Expense trends (line chart)
- Daily spending trend
- Payment method breakdown
- Export to PDF/CSV

**API Endpoints Available:**
- `GET /api/dashboard/monthly-report` - Get monthly report
- `GET /api/dashboard/yearly-report` - Get yearly report

**Libraries to use:**
- Chart.js or Recharts for visualizations
- jsPDF for PDF export

### 5. Settings Page (`/settings`)
**Backend:** ✅ Complete
**Frontend:** ⏳ Placeholder

**What to build:**
- Profile settings (name, email, phone, monthly income)
- Change password form
- Currency preference selector
- Date format preference (Gregorian/Bikram Sambat)
- Language preference (English/Nepali)
- Theme preference (light/dark)
- Notification preferences
- Delete account (with confirmation)
- Data export (JSON/CSV)
- Data import

**API Endpoints Available:**
- `GET /api/user/profile` - Get profile
- `PATCH /api/user/profile` - Update profile
- `POST /api/user/change-password` - Change password
- `DELETE /api/user/account` - Delete account

### 6. Onboarding Flow (`/onboarding`)
**Backend:** ✅ Complete
**Frontend:** ⏳ Placeholder

**What to build:**
- Multi-step wizard (4-5 steps)
- Step 1: Welcome message
- Step 2: Set monthly income
- Step 3: Set budget preferences
- Step 4: Choose categories
- Step 5: Quick tutorial
- Progress indicator
- Skip option

**API Endpoints Available:**
- `POST /api/user/complete-onboarding` - Mark onboarding as complete
- `PATCH /api/user/profile` - Update monthly income

## Additional Features to Add

### 7. Bills Management
**Backend:** ✅ Complete
**Frontend:** ⏳ Needs full page

**What to build:**
- Bills list page
- Add/Edit/Delete bill forms
- Recurring bill setup (weekly, monthly, quarterly, yearly)
- Mark as paid functionality
- Payment history
- Reminder notifications
- Upcoming bills widget (already on dashboard)

**API Endpoints Available:**
- `GET /api/bills` - Get all bills
- `POST /api/bills` - Create bill
- `PATCH /api/bills/:id` - Update bill
- `DELETE /api/bills/:id` - Delete bill
- `POST /api/bills/:id/pay` - Mark as paid
- `GET /api/bills/upcoming` - Get upcoming bills

### 8. Charts & Visualizations

**What to add:**
- Category spending pie chart
- Income vs Expense line chart
- Monthly trends bar chart
- Budget utilization meters
- Goal progress circles
- Spending heatmap

**Libraries:**
- Chart.js (already installed)
- react-chartjs-2 (already installed)

### 9. Data Export/Import

**What to build:**
- Export all data as JSON
- Export transactions as CSV
- Import transactions from CSV
- Backup and restore functionality

### 10. Receipt Management

**What to build:**
- Upload receipt images
- Link receipts to transactions
- View receipt images
- Delete receipts

**Backend additions needed:**
- File upload endpoint using multer (already installed)
- Storage configuration

### 11. Nepali Calendar Support

**What to add:**
- Full Bikram Sambat calendar
- Date picker with Nepali dates
- Nepali festivals marking
- Fiscal year reports (mid-July to mid-July)

**Library to use:**
- nepali-date-converter or similar

### 12. Notifications

**What to add:**
- Budget alerts (80%, 100% exceeded)
- Bill reminders (3 days before due)
- Goal achievement celebrations
- Low balance warnings

**Implementation:**
- Browser notifications API
- Toast notifications (react-hot-toast or similar)

### 13. Categories Management

**What to add:**
- Custom categories page
- Add/Edit/Delete custom categories
- Category icons picker
- Category colors picker
- Category usage statistics

**API Endpoints Available:**
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category
- `PATCH /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### 14. Search & Filters

**What to add:**
- Global search across transactions
- Advanced filters panel
- Saved filter presets
- Quick filters (This month, Last month, This year, etc.)

### 15. Mobile App

**Future consideration:**
- React Native app
- Progressive Web App (PWA)
- Offline support

## UI/UX Enhancements

### 1. Loading States
- Skeleton screens for loading data
- Loading spinners
- Progressive loading

### 2. Empty States
- Helpful illustrations for empty data
- Call-to-action buttons
- Onboarding hints

### 3. Error Handling
- Better error messages
- Error boundaries
- Retry mechanisms
- Offline detection

### 4. Accessibility
- Keyboard navigation
- Screen reader support
- ARIA labels
- Focus management

### 5. Animations
- Page transitions
- Modal animations
- List item animations
- Micro-interactions

### 6. Responsive Design
- Mobile optimizations
- Tablet layouts
- Touch-friendly controls

## Security Enhancements

1. **Two-Factor Authentication**
   - SMS/Email OTP
   - Authenticator app support

2. **Session Management**
   - Multiple device tracking
   - Logout from all devices
   - Session timeout

3. **Data Encryption**
   - Encrypt sensitive data at rest
   - Secure file uploads

4. **Rate Limiting**
   - API rate limiting
   - Login attempt limiting

## Performance Optimizations

1. **Code Splitting**
   - Lazy load routes
   - Dynamic imports

2. **Caching**
   - API response caching
   - Local storage caching
   - Service worker caching (PWA)

3. **Optimization**
   - Image optimization
   - Bundle size reduction
   - Database query optimization

## Testing

1. **Unit Tests**
   - Component tests
   - Utility function tests

2. **Integration Tests**
   - API integration tests
   - E2E tests

3. **Test Coverage**
   - Aim for 80%+ coverage

## Deployment

1. **Backend Deployment**
   - Docker containerization
   - PostgreSQL migration (from SQLite)
   - Environment configuration
   - CI/CD pipeline

2. **Frontend Deployment**
   - Build optimization
   - CDN configuration
   - Environment variables
   - SSL certificate

## Priority Recommendations

### High Priority (Week 1-2)
1. Transactions Page
2. Budgets Page
3. Goals Page
4. Settings Page

### Medium Priority (Week 3-4)
5. Reports Page with Charts
6. Onboarding Flow
7. Bills Management
8. Data Export

### Low Priority (Week 5+)
9. Nepali Calendar
10. Notifications
11. Categories Management
12. Mobile App/PWA

---

Start with the high-priority features to get a fully functional MVP!
