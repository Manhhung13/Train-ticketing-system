import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/user.repository';
import { Role } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

export class UserService {
  async register(data: any) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new Error('Email is already registered');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const newUser = await userRepository.create({
      email: data.email,
      password: hashedPassword,
      name: data.name,
      phone: data.phone,
      role: data.role || Role.USER,
    });

    return {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    };
  }

  async login(email: string, passportStr: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const match = await bcrypt.compare(passportStr, user.password);
    if (!match) {
      throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    };
  }

  async getProfile(id: number) {
    const profile = await userRepository.findById(id);
    if (!profile) {
      throw new Error('User not found');
    }
    return profile;
  }
}

export const userService = new UserService();
