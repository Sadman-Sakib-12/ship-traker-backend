import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { AuthService } from '../services/authService';

export const registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  const { name, email, password, role } = req.body;

  try {
    const token = await AuthService.register(name, email, password, role);
    res.status(201).json({ token });
  } catch (err: any) {
    if (err.message === 'User already exists') {
      res.status(400).json({ message: err.message });
      return;
    }
    next(err);
  }
};

export const loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  const { email, password } = req.body;

  try {
    const data = await AuthService.login(email, password);
    res.json(data);
  } catch (err: any) {
    if (err.message === 'Invalid Credentials') {
      res.status(400).json({ message: err.message });
      return;
    }
    next(err);
  }
};

export const socialLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { idToken } = req.body;

  if (!idToken) {
    res.status(400).json({ message: 'Firebase idToken is required' });
    return;
  }

  try {
    const data = await AuthService.socialLogin(idToken);
    res.json(data);
  } catch (err: any) {
    res.status(401).json({ message: err.message });
  }
};
