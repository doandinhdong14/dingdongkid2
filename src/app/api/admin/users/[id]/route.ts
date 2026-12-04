import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
  }

  const body = await req.json();
  const updated = await prisma.user.update({
    where: { id },
    data: {
      fullName: body.fullName !== undefined ? String(body.fullName) : existing.fullName,
      role: body.role !== undefined ? String(body.role) : existing.role,
      allowedSubjects:
        body.allowedSubjects !== undefined
          ? JSON.stringify(body.allowedSubjects)
          : existing.allowedSubjects,
      allowedGrades:
        body.allowedGrades !== undefined
          ? JSON.stringify(body.allowedGrades)
          : existing.allowedGrades,
      canPublishDirectly:
        body.canPublishDirectly !== undefined
          ? Boolean(body.canPublishDirectly)
          : existing.canPublishDirectly,
    },
  });

  return NextResponse.json({
    user: {
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      role: updated.role,
      allowedSubjects: safeJsonParse<string[]>(updated.allowedSubjects, []),
      allowedGrades: safeJsonParse<number[]>(updated.allowedGrades, []),
      canPublishDirectly: updated.canPublishDirectly,
    },
  });
}
