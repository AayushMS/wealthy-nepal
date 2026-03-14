import { Response } from 'express';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';

export const getDashboard = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const currentDate = new Date();
    const currentMonth = (currentDate.getMonth() + 1).toString().padStart(2, '0');
    const currentYear = currentDate.getFullYear().toString();

    // Get current month's income and expenses
    const monthlyTotals = db.prepare(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions
      WHERE user_id = ?
        AND strftime('%m', date) = ?
        AND strftime('%Y', date) = ?
    `).get(userId, currentMonth, currentYear) as any;

    // Get spending by category this month
    const categorySpending = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'expense'
        AND strftime('%m', date) = ?
        AND strftime('%Y', date) = ?
      GROUP BY category
      ORDER BY total DESC
    `).all(userId, currentMonth, currentYear);

    // Get last 6 months trends
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear().toString();

      const trend = db.prepare(`
        SELECT
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
        FROM transactions
        WHERE user_id = ?
          AND strftime('%m', date) = ?
          AND strftime('%Y', date) = ?
      `).get(userId, month, year) as any;

      monthlyTrends.push({
        month: `${year}-${month}`,
        monthName: date.toLocaleString('default', { month: 'short' }),
        income: trend.income || 0,
        expense: trend.expense || 0
      });
    }

    // Get budget utilization
    const budgets = db.prepare(`
      SELECT * FROM budgets
      WHERE user_id = ? AND month = ? AND year = ?
    `).all(userId, parseInt(currentMonth), parseInt(currentYear));

    const budgetUtilization = budgets.map((budget: any) => {
      const spending = db.prepare(`
        SELECT COALESCE(SUM(amount), 0) as spent
        FROM transactions
        WHERE user_id = ? AND type = 'expense' AND category = ?
          AND strftime('%m', date) = ? AND strftime('%Y', date) = ?
      `).get(userId, budget.category, currentMonth, currentYear) as any;

      return {
        category: budget.category,
        budgeted: budget.amount,
        spent: spending.spent,
        percentage: budget.amount > 0 ? (spending.spent / budget.amount) * 100 : 0
      };
    });

    // Get recent transactions
    const recentTransactions = db.prepare(`
      SELECT * FROM transactions
      WHERE user_id = ?
      ORDER BY date DESC, created_at DESC
      LIMIT 10
    `).all(userId);

    // Get upcoming bills
    const today = new Date().toISOString().split('T')[0];
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const upcomingBills = db.prepare(`
      SELECT * FROM bills
      WHERE user_id = ? AND status = 'pending'
        AND due_date BETWEEN ? AND ?
      ORDER BY due_date ASC
      LIMIT 5
    `).all(userId, today, futureDateStr);

    // Get active goals
    const activeGoals = db.prepare(`
      SELECT * FROM goals
      WHERE user_id = ? AND status = 'active'
      ORDER BY deadline ASC
      LIMIT 5
    `).all(userId);

    const goalsWithProgress = activeGoals.map((goal: any) => ({
      ...goal,
      progress: goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
    }));

    // Calculate savings rate
    const totalIncome = monthlyTotals.total_income || 0;
    const totalExpense = monthlyTotals.total_expense || 0;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    // Get top spending category
    const topCategory = categorySpending.length > 0 ? categorySpending[0] as any : null;

    res.json({
      summary: {
        income: totalIncome,
        expense: totalExpense,
        balance: totalIncome - totalExpense,
        savingsRate: Math.round(savingsRate * 10) / 10
      },
      categorySpending,
      monthlyTrends,
      budgetUtilization,
      recentTransactions,
      upcomingBills,
      goals: goalsWithProgress,
      insights: {
        topSpendingCategory: topCategory ? topCategory.category : 'N/A',
        topSpendingAmount: topCategory ? topCategory.total : 0
      }
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to get dashboard data' });
  }
};

export const getMonthlyReport = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({ error: 'Month and year are required' });
    }

    const monthStr = month.toString().padStart(2, '0');
    const yearStr = year.toString();

    // Get totals
    const totals = db.prepare(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense,
        COUNT(CASE WHEN type = 'income' THEN 1 END) as income_count,
        COUNT(CASE WHEN type = 'expense' THEN 1 END) as expense_count
      FROM transactions
      WHERE user_id = ?
        AND strftime('%m', date) = ?
        AND strftime('%Y', date) = ?
    `).get(userId, monthStr, yearStr) as any;

    // Category breakdown
    const categoryBreakdown = db.prepare(`
      SELECT category, type, SUM(amount) as total, COUNT(*) as count
      FROM transactions
      WHERE user_id = ?
        AND strftime('%m', date) = ?
        AND strftime('%Y', date) = ?
      GROUP BY category, type
      ORDER BY total DESC
    `).all(userId, monthStr, yearStr);

    // Daily spending trend
    const dailyTrend = db.prepare(`
      SELECT date,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions
      WHERE user_id = ?
        AND strftime('%m', date) = ?
        AND strftime('%Y', date) = ?
      GROUP BY date
      ORDER BY date ASC
    `).all(userId, monthStr, yearStr);

    // Payment method breakdown
    const paymentMethods = db.prepare(`
      SELECT payment_method, SUM(amount) as total, COUNT(*) as count
      FROM transactions
      WHERE user_id = ? AND type = 'expense'
        AND strftime('%m', date) = ?
        AND strftime('%Y', date) = ?
        AND payment_method IS NOT NULL
      GROUP BY payment_method
      ORDER BY total DESC
    `).all(userId, monthStr, yearStr);

    res.json({
      period: { month: monthStr, year: yearStr },
      totals: {
        income: totals.total_income || 0,
        expense: totals.total_expense || 0,
        balance: (totals.total_income || 0) - (totals.total_expense || 0),
        incomeCount: totals.income_count || 0,
        expenseCount: totals.expense_count || 0
      },
      categoryBreakdown,
      dailyTrend,
      paymentMethods
    });
  } catch (error) {
    console.error('Get monthly report error:', error);
    res.status(500).json({ error: 'Failed to get monthly report' });
  }
};

export const getYearlyReport = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { year } = req.query;

    if (!year) {
      return res.status(400).json({ error: 'Year is required' });
    }

    const yearStr = year.toString();

    // Get totals
    const totals = db.prepare(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions
      WHERE user_id = ? AND strftime('%Y', date) = ?
    `).get(userId, yearStr) as any;

    // Monthly breakdown
    const monthlyBreakdown = [];
    for (let i = 1; i <= 12; i++) {
      const monthStr = i.toString().padStart(2, '0');
      const monthData = db.prepare(`
        SELECT
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
        FROM transactions
        WHERE user_id = ?
          AND strftime('%m', date) = ?
          AND strftime('%Y', date) = ?
      `).get(userId, monthStr, yearStr) as any;

      monthlyBreakdown.push({
        month: monthStr,
        monthName: new Date(parseInt(yearStr), i - 1).toLocaleString('default', { month: 'short' }),
        income: monthData.income || 0,
        expense: monthData.expense || 0
      });
    }

    // Category totals
    const categoryTotals = db.prepare(`
      SELECT category, type, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND strftime('%Y', date) = ?
      GROUP BY category, type
      ORDER BY total DESC
    `).all(userId, yearStr);

    res.json({
      year: yearStr,
      totals: {
        income: totals.total_income || 0,
        expense: totals.total_expense || 0,
        balance: (totals.total_income || 0) - (totals.total_expense || 0)
      },
      monthlyBreakdown,
      categoryTotals
    });
  } catch (error) {
    console.error('Get yearly report error:', error);
    res.status(500).json({ error: 'Failed to get yearly report' });
  }
};
