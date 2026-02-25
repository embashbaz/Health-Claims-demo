import { Request, Response } from 'express';
import { loginUser } from '../services/authService';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const authData = await loginUser(email, password);

    res.status(200).json({
      ...authData
    });

  } catch (error: any) {
    if (error.message === 'INVALID_CREDENTIALS') {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (error.message === 'UNAUTHORIZED_ROLE') {
      return res.status(403).json({ error: 'Your account type does not have login privileges' });
    }
    if (error.message === 'ACCOUNT_DISABLED') {
      return res.status(403).json({ error: 'Your account has been disabled' });
    }

    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};