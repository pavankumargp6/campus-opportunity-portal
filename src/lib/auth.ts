import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { db } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "campus_opportunity_portal_secret_key_2026";
const TOKEN_EXPIRY = "7d";

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getUserFromToken(token: string | undefined): Promise<JWTPayload | null> {
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;

  // Optionally verify user still exists and is active
  const user = await db.user.findUnique({ where: { id: payload.userId } });
  if (!user) return null;

  return {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  };
}

export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

export function requireAuth(token: string | null): JWTPayload {
  const user = verifyToken(token || "");
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export function requireAdmin(token: string | null): JWTPayload {
  const user = requireAuth(token);
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}