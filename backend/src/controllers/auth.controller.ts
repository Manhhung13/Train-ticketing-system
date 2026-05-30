import { Request, Response } from 'express';
import { userService } from '../services/user.service';

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const result = await userService.register(req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Registration failed' });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const result = await userService.login(email, password);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Login failed' });
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const result = await userService.getProfile(userId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(404).json({ message: error.message || 'User not found' });
    }
  }
}

export const authController = new AuthController();
