import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ chapterId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { chapterId } = await context.params;
  const existing = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { subject: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy chương." }, { status: 404 });
  }

  if (!canTeacherAccessScope(user, existing.subject.code, existing.grade)) {
    return NextResponse.json({ error: "Không có quyền chỉnh sửa." }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.chapter.update({
    where: { id: chapterId },
    data: {
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      description:
        body.description !== undefined
          ? String(body.description).trim()
          : existing.description,
    },
  });

  return NextResponse.json({ chapter: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ chapterId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { chapterId } = await context.params;
  const existing = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: { subject: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy chương." }, { status: 404 });
  }
  if (!canTeacherAccessScope(user, existing.subject.code, existing.grade)) {
    return NextResponse.json({ error: "Không có quyền xóa chương." }, { status: 403 });
  }

  await prisma.chapter.delete({ where: { id: chapterId } });
  return NextResponse.json({ ok: true });
}
