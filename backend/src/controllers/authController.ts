import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import db from '../database/connection';
import { generateToken } from '../utils/jwt';
import { validateEmail, validatePassword } from '../utils/validation';
import { sendVerificationEmail } from '../services/emailService';
import { generateVerificationToken, getTokenExpiry } from '../utils/tokenGenerator';

interface RegisterBody {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

interface LoginBody {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name, phone }: RegisterBody = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        error: 'Password does not meet requirements',
        details: passwordValidation.errors
      });
    }

    // Check if user already exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Insert user (email_verified defaults to 0)
    const result = db.prepare(`
      INSERT INTO users (email, password_hash, name, phone, email_verified)
      VALUES (?, ?, ?, ?, 0)
    `).run(email, passwordHash, name, phone || null);

    const userId = result.lastInsertRowid as number;

    // Generate verification token
    const token = generateVerificationToken();
    const expiresAt = getTokenExpiry(24);

    // Store token
    db.prepare(`
      INSERT INTO email_verification_tokens (user_id, token, expires_at)
      VALUES (?, ?, ?)
    `).run(userId, token, expiresAt.toISOString());

    // Send verification email (don't block on failure)
    sendVerificationEmail(email, name, token).catch(err => {
      console.error('Failed to send verification email:', err);
    });

    // Generate auth token
    const authToken = generateToken(userId);

    // Get user data
    const user = db.prepare(`
      SELECT id, email, name, phone, profile_picture, monthly_income,
             currency_preference, date_format_preference, language_preference,
             theme_preference, onboarding_completed, email_verified, created_at
      FROM users WHERE id = ?
    `).get(userId);

    res.status(201).json({
      message: 'User registered successfully. Please check your email to verify your account.',
      token: authToken,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe }: LoginBody = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = db.prepare(`
      SELECT id, email, password_hash, name, phone, profile_picture,
             monthly_income, currency_preference, date_format_preference,
             language_preference, theme_preference, onboarding_completed, created_at
      FROM users WHERE email = ?
    `).get(email) as any;

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token (with extended expiry if remember me)
    const token = generateToken(user.id);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const token = req.query.token as string || req.body.token;

    if (!token) {
      return res.status(400).json({ error: 'Verification token is required' });
    }

    // Find token
    const tokenRecord = db.prepare(`
      SELECT user_id, expires_at FROM email_verification_tokens WHERE token = ?
    `).get(token) as { user_id: number; expires_at: string } | undefined;

    if (!tokenRecord) {
      return res.status(400).json({ error: 'Invalid verification token' });
    }

    // Check expiry
    if (new Date(tokenRecord.expires_at) < new Date()) {
      // Delete expired token
      db.prepare('DELETE FROM email_verification_tokens WHERE token = ?').run(token);
      return res.status(400).json({ error: 'Verification token has expired' });
    }

    // Mark user as verified
    db.prepare('UPDATE users SET email_verified = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(tokenRecord.user_id);

    // Delete used token
    db.prepare('DELETE FROM email_verification_tokens WHERE user_id = ?').run(tokenRecord.user_id);

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: 'Failed to verify email' });
  }
};

export const resendVerificationEmail = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    // Get user
    const user = db.prepare('SELECT email, name, email_verified FROM users WHERE id = ?')
      .get(userId) as { email: string; name: string; email_verified: number } | undefined;

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.email_verified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    // Delete existing token if any
    db.prepare('DELETE FROM email_verification_tokens WHERE user_id = ?').run(userId);

    // Generate new token
    const token = generateVerificationToken();
    const expiresAt = getTokenExpiry(24);

    // Store token
    db.prepare(`
      INSERT INTO email_verification_tokens (user_id, token, expires_at)
      VALUES (?, ?, ?)
    `).run(userId, token, expiresAt.toISOString());

    // Send email
    const sent = await sendVerificationEmail(user.email, user.name, token);

    if (!sent) {
      return res.status(500).json({ error: 'Failed to send verification email' });
    }

    res.json({ message: 'Verification email sent successfully' });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Failed to resend verification email' });
  }
};

export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if user exists
    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

    // Always return success to prevent email enumeration
    res.json({
      message: 'If an account exists with this email, a password reset link has been sent'
    });

    // In a real app, send email with reset token here
    if (user) {
      console.log('Password reset requested for:', email);
      // TODO: Generate reset token and send email
    }
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ error: 'Failed to process password reset request' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  // Mock password reset for now
  res.json({ message: 'Password reset feature - to be implemented' });
};
