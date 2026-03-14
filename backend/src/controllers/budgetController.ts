import { Response } from 'express';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';

export const getBudgets = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { month, year } = req.query;

    let query = 'SELECT * FROM budgets WHERE user_id = ?';
    const params: any[] = [userId];

    if (month && year) {
      query += ' AND month = ? AND year = ?';
      params.push(parseInt(month as string), parseInt(year as string));
    }

    query += ' ORDER BY created_at DESC';

    const budgets = db.prepare(query).all(...params);

    // Get actual spending for each budget
    const budgetsWithSpending = budgets.map((budget: any) => {
      const spending = db.prepare(`
        SELECT COALESCE(SUM(amount), 0) as spent
        FROM transactions
        WHERE user_id = ? AND type = 'expense' AND category = ?
          AND strftime('%m', date) = ? AND strftime('%Y', date) = ?
      `).get(userId, budget.category, budget.month.toString().padStart(2, '0'), budget.year.toString()) as any;

      return {
        ...budget,
        spent: spending.spent,
        remaining: budget.amount - spending.spent,
        percentage: budget.amount > 0 ? (spending.spent / budget.amount) * 100 : 0
      };
    });

    res.json({ budgets: budgetsWithSpending });
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ error: 'Failed to get budgets' });
  }
};

export const getBudget = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const budget = db.prepare(`
      SELECT * FROM budgets WHERE id = ? AND user_id = ?
    `).get(id, userId) as any;

    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    // Get actual spending
    const spending = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as spent
      FROM transactions
      WHERE user_id = ? AND type = 'expense' AND category = ?
        AND strftime('%m', date) = ? AND strftime('%Y', date) = ?
    `).get(
      userId,
      budget.category,
      budget.month.toString().padStart(2, '0'),
      budget.year.toString()
    ) as any;

    const budgetWithSpending = {
      ...budget,
      spent: spending.spent,
      remaining: budget.amount - spending.spent,
      percentage: budget.amount > 0 ? (spending.spent / budget.amount) * 100 : 0
    };

    res.json({ budget: budgetWithSpending });
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({ error: 'Failed to get budget' });
  }
};

export const createBudget = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { category, amount, month, year, rollover_enabled } = req.body;

    // Validation
    if (!category || !amount || !month || !year) {
      return res.status(400).json({
        error: 'Category, amount, month, and year are required'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        error: 'Amount must be greater than 0'
      });
    }

    if (month < 1 || month > 12) {
      return res.status(400).json({
        error: 'Month must be between 1 and 12'
      });
    }

    // Check if budget already exists for this category, month, and year
    const existing = db.prepare(`
      SELECT id FROM budgets
      WHERE user_id = ? AND category = ? AND month = ? AND year = ?
    `).get(userId, category, month, year);

    if (existing) {
      return res.status(409).json({
        error: 'Budget already exists for this category and period'
      });
    }

    const result = db.prepare(`
      INSERT INTO budgets (user_id, category, amount, month, year, rollover_enabled)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, category, amount, month, year, rollover_enabled ? 1 : 0);

    const budget = db.prepare('SELECT * FROM budgets WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Budget created successfully',
      budget
    });
  } catch (error) {
    console.error('Create budget error:', error);
    res.status(500).json({ error: 'Failed to create budget' });
  }
};

export const updateBudget = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { category, amount, month, year, rollover_enabled } = req.body;

    // Check if budget exists and belongs to user
    const existingBudget = db.prepare(`
      SELECT * FROM budgets WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!existingBudget) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }

    if (amount !== undefined) {
      if (amount <= 0) {
        return res.status(400).json({
          error: 'Amount must be greater than 0'
        });
      }
      updates.push('amount = ?');
      values.push(amount);
    }

    if (month !== undefined) {
      if (month < 1 || month > 12) {
        return res.status(400).json({
          error: 'Month must be between 1 and 12'
        });
      }
      updates.push('month = ?');
      values.push(month);
    }

    if (year !== undefined) {
      updates.push('year = ?');
      values.push(year);
    }

    if (rollover_enabled !== undefined) {
      updates.push('rollover_enabled = ?');
      values.push(rollover_enabled ? 1 : 0);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id, userId);

    const query = `UPDATE budgets SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`;
    db.prepare(query).run(...values);

    const budget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(id);

    res.json({
      message: 'Budget updated successfully',
      budget
    });
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({ error: 'Failed to update budget' });
  }
};

export const deleteBudget = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    // Check if budget exists and belongs to user
    const budget = db.prepare(`
      SELECT * FROM budgets WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    db.prepare('DELETE FROM budgets WHERE id = ? AND user_id = ?').run(id, userId);

    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({ error: 'Failed to delete budget' });
  }
};

export const getBudgetSummary = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({ error: 'Month and year are required' });
    }

    // Get all budgets for the period
    const budgets = db.prepare(`
      SELECT * FROM budgets
      WHERE user_id = ? AND month = ? AND year = ?
    `).all(userId, month, year);

    // Calculate total budget and spending
    let totalBudget = 0;
    let totalSpent = 0;

    const budgetDetails = budgets.map((budget: any) => {
      const spending = db.prepare(`
        SELECT COALESCE(SUM(amount), 0) as spent
        FROM transactions
        WHERE user_id = ? AND type = 'expense' AND category = ?
          AND strftime('%m', date) = ? AND strftime('%Y', date) = ?
      `).get(
        userId,
        budget.category,
        month.toString().padStart(2, '0'),
        year.toString()
      ) as any;

      totalBudget += budget.amount;
      totalSpent += spending.spent;

      return {
        category: budget.category,
        budgeted: budget.amount,
        spent: spending.spent,
        remaining: budget.amount - spending.spent,
        percentage: budget.amount > 0 ? (spending.spent / budget.amount) * 100 : 0
      };
    });

    res.json({
      summary: {
        totalBudget,
        totalSpent,
        totalRemaining: totalBudget - totalSpent,
        overallPercentage: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0
      },
      budgets: budgetDetails
    });
  } catch (error) {
    console.error('Get budget summary error:', error);
    res.status(500).json({ error: 'Failed to get budget summary' });
  }
};
