import { Response } from 'express';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';

export const getCategories = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { type } = req.query;

    let query = 'SELECT * FROM categories WHERE (user_id IS NULL OR user_id = ?)';
    const params: any[] = [userId];

    if (type) {
      query += ' AND (type = ? OR type = "both")';
      params.push(type);
    }

    query += ' ORDER BY is_default DESC, name_en ASC';

    const categories = db.prepare(query).all(...params);

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to get categories' });
  }
};

export const createCategory = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name_en, name_ne, type, icon, color } = req.body;

    // Validation
    if (!name_en || !type) {
      return res.status(400).json({
        error: 'English name and type are required'
      });
    }

    const validTypes = ['income', 'expense', 'both'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        error: 'Type must be income, expense, or both'
      });
    }

    const result = db.prepare(`
      INSERT INTO categories (user_id, name_en, name_ne, type, icon, color, is_default)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(userId, name_en, name_ne || null, type, icon || '📦', color || '#64748b');

    const category = db.prepare('SELECT * FROM categories WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

export const updateCategory = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { name_en, name_ne, type, icon, color } = req.body;

    // Check if category exists and belongs to user
    const existingCategory = db.prepare(`
      SELECT * FROM categories WHERE id = ? AND user_id = ?
    `).get(id, userId) as any;

    if (!existingCategory) {
      return res.status(404).json({ error: 'Category not found or cannot be modified' });
    }

    if (existingCategory.is_default) {
      return res.status(403).json({ error: 'Default categories cannot be modified' });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (name_en !== undefined) {
      updates.push('name_en = ?');
      values.push(name_en);
    }

    if (name_ne !== undefined) {
      updates.push('name_ne = ?');
      values.push(name_ne);
    }

    if (type !== undefined) {
      const validTypes = ['income', 'expense', 'both'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          error: 'Type must be income, expense, or both'
        });
      }
      updates.push('type = ?');
      values.push(type);
    }

    if (icon !== undefined) {
      updates.push('icon = ?');
      values.push(icon);
    }

    if (color !== undefined) {
      updates.push('color = ?');
      values.push(color);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id, userId);

    const query = `UPDATE categories SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`;
    db.prepare(query).run(...values);

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);

    res.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

export const deleteCategory = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    // Check if category exists and belongs to user
    const category = db.prepare(`
      SELECT * FROM categories WHERE id = ? AND user_id = ?
    `).get(id, userId) as any;

    if (!category) {
      return res.status(404).json({ error: 'Category not found or cannot be deleted' });
    }

    if (category.is_default) {
      return res.status(403).json({ error: 'Default categories cannot be deleted' });
    }

    // Check if category is being used
    const transactionCount = db.prepare(`
      SELECT COUNT(*) as count FROM transactions
      WHERE user_id = ? AND category = ?
    `).get(userId, category.name_en) as any;

    if (transactionCount.count > 0) {
      return res.status(409).json({
        error: 'Cannot delete category that is being used in transactions'
      });
    }

    db.prepare('DELETE FROM categories WHERE id = ? AND user_id = ?').run(id, userId);

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};
