import { Response } from 'express';
import bcrypt from 'bcrypt';
import db from '../database/connection';
import { AuthRequest } from '../middleware/auth';
import { validatePassword } from '../utils/validation';

export const getProfile = (req: AuthRequest, res: Response) => {
  try {
    const user = db.prepare(`
      SELECT id, email, name, phone, profile_picture, monthly_income,
             currency_preference, date_format_preference, language_preference,
             theme_preference, onboarding_completed, created_at
      FROM users WHERE id = ?
    `).get(req.userId!);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

export const updateProfile = (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, monthly_income, currency_preference, date_format_preference, language_preference, theme_preference } = req.body;
    const userId = req.userId!;

    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (monthly_income !== undefined) {
      updates.push('monthly_income = ?');
      values.push(monthly_income);
    }
    if (currency_preference !== undefined) {
      updates.push('currency_preference = ?');
      values.push(currency_preference);
    }
    if (date_format_preference !== undefined) {
      updates.push('date_format_preference = ?');
      values.push(date_format_preference);
    }
    if (language_preference !== undefined) {
      updates.push('language_preference = ?');
      values.push(language_preference);
    }
    if (theme_preference !== undefined) {
      updates.push('theme_preference = ?');
      values.push(theme_preference);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    db.prepare(query).run(...values);

    // Get updated user
    const user = db.prepare(`
      SELECT id, email, name, phone, profile_picture, monthly_income,
             currency_preference, date_format_preference, language_preference,
             theme_preference, onboarding_completed, created_at
      FROM users WHERE id = ?
    `).get(userId);

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.userId!;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    // Get current password hash
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as any;

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Validate new password
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        error: 'New password does not meet requirements',
        details: passwordValidation.errors
      });
    }

    // Hash new password
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    db.prepare(`
      UPDATE users
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newPasswordHash, userId);

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
};

export const completeOnboarding = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    db.prepare(`
      UPDATE users
      SET onboarding_completed = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(userId);

    res.json({ message: 'Onboarding completed successfully' });
  } catch (error) {
    console.error('Complete onboarding error:', error);
    res.status(500).json({ error: 'Failed to complete onboarding' });
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const { password } = req.body;
    const userId = req.userId!;

    if (!password) {
      return res.status(400).json({ error: 'Password is required to delete account' });
    }

    // Get user password
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as any;

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Password is incorrect' });
    }

    // Delete user (cascade will delete related data)
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
};
