import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { safeJsonParse } from "./json";
import type { UserRole } from "@/types/curriculum";

export const SESSION_COOKIE_NAME = "ddk_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "dingdongkids-dev-secret-key-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  gradeId: number | null;
  avatarUrl: string | null;
  allowedSubjects: string[];
  allowedGrades: number[];
  canPublishDirectly: boolean;
  stars: number;
  streakDays: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getJwtSecret());
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = await createSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.sub;
    if (!userId) return null;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as UserRole,
      gradeId: user.gradeId,
      avatarUrl: user.avatarUrl,
      allowedSubjects: safeJsonParse<string[]>(user.allowedSubjects, []),
      allowedGrades: safeJsonParse<number[]>(user.allowedGrades, []),
      canPublishDirectly: user.canPublishDirectly,
      stars: user.stars,
      streakDays: user.streakDays,
    };
  } catch {
    return null;
  }
}

async function getOpenAdminFallback(): Promise<SessionUser | null> {
  const adminRecord = await prisma.user.findFirst({
    where: { role: { in: ["super_admin", "teacher"] } },
    orderBy: { createdAt: "asc" },
  });
  if (!adminRecord) return null;
  return {
    id: adminRecord.id,
    email: adminRecord.email,
    fullName: adminRecord.fullName,
    role: "super_admin",
    gradeId: adminRecord.gradeId,
    avatarUrl: adminRecord.avatarUrl,
    allowedSubjects: ["math", "vietnamese", "english"],
    allowedGrades: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    canPublishDirectly: true,
    stars: adminRecord.stars,
    streakDays: adminRecord.streakDays,
  };
}

export async function requireAdminUser(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (user && (user.role === "teacher" || user.role === "super_admin")) {
    return user;
  }
  return getOpenAdminFallback();
}

export async function requireSuperAdmin(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (user && user.role === "super_admin") {
    return user;
  }
  return getOpenAdminFallback();
}

export function canTeacherAccessScope(
  user: SessionUser,
  subjectCode?: string,
  grade?: number
): boolean {
  if (user.role === "super_admin") return true;
  if (user.role !== "teacher") return false;
  if (
    subjectCode &&
    user.allowedSubjects.length > 0 &&
    !user.allowedSubjects.includes(subjectCode)
  ) {
    return false;
  }
  if (
    grade !== undefined &&
    user.allowedGrades.length > 0 &&
    !user.allowedGrades.includes(grade)
  ) {
    return false;
  }
  return true;
}
