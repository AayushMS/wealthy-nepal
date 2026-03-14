import { Response } from 'express';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';

export const getTransactions = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { type, category, startDate, endDate, minAmount, maxAmount, paymentMethod, limit = '100', offset = '0' } = req.query;

    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params: any[] = [userId];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    if (minAmount) {
      query += ' AND amount >= ?';
      params.push(minAmount);
    }

    if (maxAmount) {
      query += ' AND amount <= ?';
      params.push(maxAmount);
    }

    if (paymentMethod) {
      query += ' AND payment_method = ?';
      params.push(paymentMethod);
    }

    query += ' ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit as string), parseInt(offset as string));

    const transactions = db.prepare(query).all(...params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM transactions WHERE user_id = ?';
    const countParams: any[] = [userId];

    if (type) {
      countQuery += ' AND type = ?';
      countParams.push(type);
    }

    const { total } = db.prepare(countQuery).get(...countParams) as any;

    res.json({
      transactions,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
};

export const getTransaction = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const transaction = db.prepare(`
      SELECT * FROM transactions
      WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({ transaction });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ error: 'Failed to get transaction' });
  }
};

export const createTransaction = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { type, amount, category, description, date, payment_method } = req.body;

    // Validation
    if (!type || !amount || !category || !date) {
      return res.status(400).json({
        error: 'Type, amount, category, and date are required'
      });
    }

    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({
        error: 'Type must be either "income" or "expense"'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        error: 'Amount must be greater than 0'
      });
    }

    const result = db.prepare(`
      INSERT INTO transactions (user_id, type, amount, category, description, date, payment_method)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, type, amount, category, description || null, date, payment_method || null);

    const transaction = db.prepare('SELECT * FROM transactions WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
};

export const updateTransaction = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { type, amount, category, description, date, payment_method } = req.body;

    // Check if transaction exists and belongs to user
    const existingTransaction = db.prepare(`
      SELECT * FROM transactions WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!existingTransaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (type !== undefined) {
      if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({
          error: 'Type must be either "income" or "expense"'
        });
      }
      updates.push('type = ?');
      values.push(type);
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

    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }

    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }

    if (date !== undefined) {
      updates.push('date = ?');
      values.push(date);
    }

    if (payment_method !== undefined) {
      updates.push('payment_method = ?');
      values.push(payment_method);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id, userId);

    const query = `UPDATE transactions SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`;
    db.prepare(query).run(...values);

    const transaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

    res.json({
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ error: 'Failed to update transaction' });
  }
};

export const deleteTransaction = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    // Check if transaction exists and belongs to user
    const transaction = db.prepare(`
      SELECT * FROM transactions WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(id, userId);

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
};

export const getTransactionStats = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { startDate, endDate } = req.query;

    let dateFilter = '';
    const params: any[] = [userId];

    if (startDate && endDate) {
      dateFilter = 'AND date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    // Total income and expense
    const totals = db.prepare(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions
      WHERE user_id = ? ${dateFilter}
    `).get(...params) as any;

    // Spending by category
    const categorySpending = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'expense' ${dateFilter}
      GROUP BY category
      ORDER BY total DESC
    `).all(...params);

    // Income by category
    const categoryIncome = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'income' ${dateFilter}
      GROUP BY category
      ORDER BY total DESC
    `).all(...params);

    res.json({
      totals: {
        income: totals.total_income || 0,
        expense: totals.total_expense || 0,
        balance: (totals.total_income || 0) - (totals.total_expense || 0)
      },
      categorySpending,
      categoryIncome
    });
  } catch (error) {
    console.error('Get transaction stats error:', error);
    res.status(500).json({ error: 'Failed to get transaction stats' });
  }
};
