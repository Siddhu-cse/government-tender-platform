import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUserDocument, toPublicUser } from '../models/User.js';

export function createAuthController(getDatabase) {
  const registerUser = async (req, res, next) => {
    const { fullName, email, password } = req.body || {};

    if (
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.'
      });
    }

    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = database.collection('users');

    try {
      const existingUser = await users.findOne({ normalizedEmail });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Email already registered.'
        });
      }

      const user = createUserDocument({
        fullName,
        email: normalizedEmail,
        password: await bcrypt.hash(password, 12),
        role: 'msme'
      });

      await users.insertOne(user);

      return res.status(201).json({
        success: true,
        message: 'Registration successful.',
        user: toPublicUser(user)
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'Email already registered.'
        });
      }

      return next(error);
    }
  };

  const loginUser = async (req, res, next) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error('JWT_SECRET is required to sign login tokens.'));
    }

    try {
      const user = await database.collection('users').findOne({
        normalizedEmail: String(email).trim().toLowerCase()
      });
      const storedPassword = user?.password ?? user?.passwordHash;
      const passwordMatches = storedPassword &&
        await bcrypt.compare(String(password), storedPassword);

      if (!passwordMatches) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role || 'msme' },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      const isProduction = process.env.NODE_ENV === 'production';
      res.cookie('token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 24 * 60 * 60 * 1000
      });

      return res.json({
        success: true,
        message: 'Login successful.',
        user: toPublicUser(user)
      });
    } catch (error) {
      return next(error);
    }
  };

  const logoutUser = (req, res) => {
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('token', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      expires: new Date(0)
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  };

  return { registerUser, loginUser, logoutUser };
}
