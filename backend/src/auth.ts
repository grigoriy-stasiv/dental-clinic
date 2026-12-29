import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { database } from './mongodb.js';
import { failure } from './api.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dental_clinic_secret_key_2026';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor' | 'patient';
}

export async function registerUser(
  email: string,
  password: string,
  name: string,
  inviteCode?: string
) {
  const db = await database();
  const users = db.collection('users');

  const totalUsers = await users.countDocuments();
  const requiredCode = process.env.ADMIN_INVITE_CODE;

  if (totalUsers > 0) {
    if (!requiredCode || inviteCode !== requiredCode) {
      throw new Error('Реєстрацію обмежено адміністратором. Невірний код доступу.');
    }
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await users.findOne({ email: normalizedEmail });
  if (existing) {
    throw new Error('Користувач з таким email вже існує');
  }

  const role: AuthUser['role'] = totalUsers === 0 ? 'admin' : 'doctor';

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role,
    createdAt: new Date().toISOString(),
  };

  await users.insertOne(newUser);

  const userPayload: AuthUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
  };

  const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '7d' });
  return { token, user: userPayload };
}

export async function loginUser(email: string, password: string) {
  const db = await database();
  const users = db.collection('users');

  const normalizedEmail = email.trim().toLowerCase();
  const user = await users.findOne({ email: normalizedEmail });
  if (!user) {
    throw new Error('Невірний email або пароль');
  }

  const isValid = await bcrypt.compare(password, String(user.password));
  if (!isValid) {
    throw new Error('Невірний email або пароль');
  }

  const userPayload: AuthUser = {
    id: String(user.id),
    name: String(user.name),
    email: String(user.email),
    role: (user.role as AuthUser['role']) || 'admin',
  };

  const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '7d' });
  return { token, user: userPayload };
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return failure(res, 'Немає доступу. Потрібна авторизація.', 401);
  }

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    (req as Request & { user?: AuthUser }).user = decoded;
    return next();
  } catch {
    return failure(res, 'Недійсний або прострочений токен.', 401);
  }
}

export function adminOnlyMiddleware(req: Request, res: Response, next: NextFunction) {
  const user = (req as Request & { user?: AuthUser }).user;
  if (!user || user.role !== 'admin') {
    return failure(res, 'Доступ дозволено лише адміністратору.', 403);
  }
  return next();
}
