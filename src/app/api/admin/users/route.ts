import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireSuperAdmin } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";

export async function GET() {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      gradeId: u.gradeId,
      allowedSubjects: safeJsonParse<string[]>(u.allowedSubjects, []),
      allowedGrades: safeJsonParse<number[]>(u.allowedGrades, []),
      canPublishDirectly: u.canPublishDirectly,
      stars: u.stars,
      streakDays: u.streakDays,
      createdAt: u.createdAt,
    })),
  });
}

export async function POST(req: NextRequest) {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const fullName = String(body.fullName || "").trim();
    const password = String(body.password || "Teacher@123");
    const role = String(body.role || "teacher");

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Vui lòng nhập email và họ tên." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "Email đã tồn tại." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.user.create({
      data: {
        email,
        fullName,
        passwordHash,
        role,
        gradeId: body.gradeId ? Number(body.gradeId) : null,
        allowedSubjects: JSON.stringify(body.allowedSubjects ?? ["math", "vietnamese", "english"]),
        allowedGrades: JSON.stringify(body.allowedGrades ?? [1, 2, 3, 4, 5, 6, 7, 8, 9]),
        canPublishDirectly: Boolean(body.canPublishDirectly),
      },
    });

    return NextResponse.json(
      {
        user: {
          id: created.id,
          email: created.email,
          fullName: created.fullName,
          role: created.role,
          allowedSubjects: safeJsonParse<string[]>(created.allowedSubjects, []),
          allowedGrades: safeJsonParse<number[]>(created.allowedGrades, []),
          canPublishDirectly: created.canPublishDirectly,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Lỗi tạo tài khoản." }, { status: 500 });
  }
}
