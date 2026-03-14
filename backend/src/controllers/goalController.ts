import { Response } from 'express';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';

export const getGoals = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { status } = req.query;

    let query = 'SELECT * FROM goals WHERE user_id = ?';
    const params: any[] = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const goals = db.prepare(query).all(...params);

    // Add progress percentage
    const goalsWithProgress = goals.map((goal: any) => ({
      ...goal,
      progress: goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
    }));

    res.json({ goals: goalsWithProgress });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ error: 'Failed to get goals' });
  }
};

export const getGoal = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const goal = db.prepare(`
      SELECT * FROM goals WHERE id = ? AND user_id = ?
    `).get(id, userId) as any;

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // Get contribution history
    const contributions = db.prepare(`
      SELECT * FROM goal_contributions
      WHERE goal_id = ?
      ORDER BY date DESC
    `).all(id);

    res.json({
      goal: {
        ...goal,
        progress: goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
      },
      contributions
    });
  } catch (error) {
    console.error('Get goal error:', error);
    res.status(500).json({ error: 'Failed to get goal' });
  }
};

export const createGoal = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name, target_amount, deadline, current_amount } = req.body;

    // Validation
    if (!name || !target_amount) {
      return res.status(400).json({
        error: 'Name and target amount are required'
      });
    }

    if (target_amount <= 0) {
      return res.status(400).json({
        error: 'Target amount must be greater than 0'
      });
    }

    const result = db.prepare(`
      INSERT INTO goals (user_id, name, target_amount, current_amount, deadline, status)
      VALUES (?, ?, ?, ?, ?, 'active')
    `).run(userId, name, target_amount, current_amount || 0, deadline || null);

    const goal = db.prepare('SELECT * FROM goals WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Goal created successfully',
      goal
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ error: 'Failed to create goal' });
  }
};

export const updateGoal = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { name, target_amount, deadline, status } = req.body;

    // Check if goal exists and belongs to user
    const existingGoal = db.prepare(`
      SELECT * FROM goals WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!existingGoal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }

    if (target_amount !== undefined) {
      if (target_amount <= 0) {
        return res.status(400).json({
          error: 'Target amount must be greater than 0'
        });
      }
      updates.push('target_amount = ?');
      values.push(target_amount);
    }

    if (deadline !== undefined) {
      updates.push('deadline = ?');
      values.push(deadline);
    }

    if (status !== undefined) {
      if (!['active', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({
          error: 'Status must be active, completed, or cancelled'
        });
      }
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id, userId);

    const query = `UPDATE goals SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`;
    db.prepare(query).run(...values);

    const goal = db.prepare('SELECT * FROM goals WHERE id = ?').get(id);

    res.json({
      message: 'Goal updated successfully',
      goal
    });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
};

export const deleteGoal = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    // Check if goal exists and belongs to user
    const goal = db.prepare(`
      SELECT * FROM goals WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    db.prepare('DELETE FROM goals WHERE id = ? AND user_id = ?').run(id, userId);

    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
};

export const addContribution = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { amount, date, note } = req.body;

    // Validation
    if (!amount || !date) {
      return res.status(400).json({
        error: 'Amount and date are required'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        error: 'Amount must be greater than 0'
      });
    }

    // Check if goal exists and belongs to user
    const goal = db.prepare(`
      SELECT * FROM goals WHERE id = ? AND user_id = ?
    `).get(id, userId) as any;

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    if (goal.status !== 'active') {
      return res.status(400).json({
        error: 'Cannot add contribution to inactive goal'
      });
    }

    // Add contribution
    const result = db.prepare(`
      INSERT INTO goal_contributions (goal_id, amount, date, note)
      VALUES (?, ?, ?, ?)
    `).run(id, amount, date, note || null);

    // Update goal current amount
    const newCurrentAmount = goal.current_amount + amount;
    const newStatus = newCurrentAmount >= goal.target_amount ? 'completed' : 'active';

    db.prepare(`
      UPDATE goals
      SET current_amount = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newCurrentAmount, newStatus, id);

    const contribution = db.prepare('SELECT * FROM goal_contributions WHERE id = ?')
      .get(result.lastInsertRowid);

    const updatedGoal = db.prepare('SELECT * FROM goals WHERE id = ?').get(id);

    res.status(201).json({
      message: 'Contribution added successfully',
      contribution,
      goal: updatedGoal
    });
  } catch (error) {
    console.error('Add contribution error:', error);
    res.status(500).json({ error: 'Failed to add contribution' });
  }
};

export const getContributions = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    // Check if goal exists and belongs to user
    const goal = db.prepare(`
      SELECT * FROM goals WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const contributions = db.prepare(`
      SELECT * FROM goal_contributions
      WHERE goal_id = ?
      ORDER BY date DESC, created_at DESC
    `).all(id);

    res.json({ contributions });
  } catch (error) {
    console.error('Get contributions error:', error);
    res.status(500).json({ error: 'Failed to get contributions' });
  }
};
