import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { Role } from '@prisma/client';
import admin from '../config/firebase';

export class AuthService {
  static async socialLogin(idToken: string) {
    if (!admin.apps.length) {
      throw new Error('Firebase is not configured');
    }

    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      const email = decodedToken.email;
      const name = decodedToken.name || (email ? email.split('@')[0] : 'User');

      if (!email) {
        throw new Error('Email not found in Firebase token');
      }

      let user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        const salt = await bcrypt.genSalt(10);
        const randomPassword = await bcrypt.hash(Math.random().toString(36).slice(-8), salt);
        
        user = await prisma.user.create({
          data: {
            name,
            email,
            password: randomPassword,
            role: Role.Customer,
          },
        });
      }

      const token = this.generateToken(user.id, user.role);
      return { token, role: user.role };
    } catch (error: any) {
      throw new Error('Invalid Firebase Token: ' + error.message);
    }
  }
  static async register(name: string, email: string, password: string, role?: Role) {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || Role.Customer,
      },
    });

    return this.generateToken(user.id, user.role);
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error('Invalid Credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid Credentials');
    }

    const token = this.generateToken(user.id, user.role);
    return { token, role: user.role };
  }

  private static generateToken(id: string, role: string) {
    const payload = { id, role };
    return jwt.sign(
      payload,
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '5h' }
    );
  }
}
