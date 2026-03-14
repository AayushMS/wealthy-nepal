import { Response } from 'express';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';

export const getBills = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { status, frequency } = req.query;

    let query = 'SELECT * FROM bills WHERE user_id = ?';
    const params: any[] = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (frequency) {
      query += ' AND frequency = ?';
      params.push(frequency);
    }

    query += ' ORDER BY due_date ASC';

    const bills = db.prepare(query).all(...params);

    res.json({ bills });
  } catch (error) {
    console.error('Get bills error:', error);
    res.status(500).json({ error: 'Failed to get bills' });
  }
};

export const getBill = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const bill = db.prepare(`
      SELECT * FROM bills WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    // Get payment history
    const payments = db.prepare(`
      SELECT * FROM bill_payments
      WHERE bill_id = ?
      ORDER BY paid_date DESC
    `).all(id);

    res.json({ bill, payments });
  } catch (error) {
    console.error('Get bill error:', error);
    res.status(500).json({ error: 'Failed to get bill' });
  }
};

export const createBill = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name, amount, due_date, frequency, category, reminder_days_before } = req.body;

    // Validation
    if (!name || !amount || !due_date || !frequency) {
      return res.status(400).json({
        error: 'Name, amount, due date, and frequency are required'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        error: 'Amount must be greater than 0'
      });
    }

    const validFrequencies = ['once', 'weekly', 'monthly', 'quarterly', 'yearly'];
    if (!validFrequencies.includes(frequency)) {
      return res.status(400).json({
        error: 'Frequency must be one of: once, weekly, monthly, quarterly, yearly'
      });
    }

    const result = db.prepare(`
      INSERT INTO bills (user_id, name, amount, due_date, frequency, category, reminder_days_before)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, name, amount, due_date, frequency, category || null, reminder_days_before || 3);

    const bill = db.prepare('SELECT * FROM bills WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Bill created successfully',
      bill
    });
  } catch (error) {
    console.error('Create bill error:', error);
    res.status(500).json({ error: 'Failed to create bill' });
  }
};

export const updateBill = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { name, amount, due_date, frequency, category, status, reminder_days_before } = req.body;

    // Check if bill exists and belongs to user
    const existingBill = db.prepare(`
      SELECT * FROM bills WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!existingBill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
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

    if (due_date !== undefined) {
      updates.push('due_date = ?');
      values.push(due_date);
    }

    if (frequency !== undefined) {
      const validFrequencies = ['once', 'weekly', 'monthly', 'quarterly', 'yearly'];
      if (!validFrequencies.includes(frequency)) {
        return res.status(400).json({
          error: 'Frequency must be one of: once, weekly, monthly, quarterly, yearly'
        });
      }
      updates.push('frequency = ?');
      values.push(frequency);
    }

    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }

    if (status !== undefined) {
      const validStatuses = ['pending', 'paid', 'overdue'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Status must be one of: pending, paid, overdue'
        });
      }
      updates.push('status = ?');
      values.push(status);
    }

    if (reminder_days_before !== undefined) {
      updates.push('reminder_days_before = ?');
      values.push(reminder_days_before);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id, userId);

    const query = `UPDATE bills SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`;
    db.prepare(query).run(...values);

    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(id);

    res.json({
      message: 'Bill updated successfully',
      bill
    });
  } catch (error) {
    console.error('Update bill error:', error);
    res.status(500).json({ error: 'Failed to update bill' });
  }
};

export const deleteBill = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    // Check if bill exists and belongs to user
    const bill = db.prepare(`
      SELECT * FROM bills WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    db.prepare('DELETE FROM bills WHERE id = ? AND user_id = ?').run(id, userId);

    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    console.error('Delete bill error:', error);
    res.status(500).json({ error: 'Failed to delete bill' });
  }
};

export const markBillAsPaid = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { paid_date, transaction_id } = req.body;

    // Check if bill exists and belongs to user
    const bill = db.prepare(`
      SELECT * FROM bills WHERE id = ? AND user_id = ?
    `).get(id, userId) as any;

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    const paymentDate = paid_date || new Date().toISOString().split('T')[0];

    // Record payment
    const result = db.prepare(`
      INSERT INTO bill_payments (bill_id, amount, paid_date, transaction_id)
      VALUES (?, ?, ?, ?)
    `).run(id, bill.amount, paymentDate, transaction_id || null);

    // Update bill status
    db.prepare(`
      UPDATE bills
      SET status = 'paid', last_paid_date = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(paymentDate, id);

    const payment = db.prepare('SELECT * FROM bill_payments WHERE id = ?')
      .get(result.lastInsertRowid);

    const updatedBill = db.prepare('SELECT * FROM bills WHERE id = ?').get(id);

    res.json({
      message: 'Bill marked as paid',
      payment,
      bill: updatedBill
    });
  } catch (error) {
    console.error('Mark bill as paid error:', error);
    res.status(500).json({ error: 'Failed to mark bill as paid' });
  }
};

export const getUpcomingBills = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { days = '30' } = req.query;

    const today = new Date().toISOString().split('T')[0];
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + parseInt(days as string));
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const bills = db.prepare(`
      SELECT * FROM bills
      WHERE user_id = ? AND status = 'pending'
        AND due_date BETWEEN ? AND ?
      ORDER BY due_date ASC
    `).all(userId, today, futureDateStr);

    res.json({ bills });
  } catch (error) {
    console.error('Get upcoming bills error:', error);
    res.status(500).json({ error: 'Failed to get upcoming bills' });
  }
};
