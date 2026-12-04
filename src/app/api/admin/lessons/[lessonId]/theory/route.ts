import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import type { TheoryBlockDTO } from "@/types/curriculum";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await context.params;
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: { include: { subject: true } } },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }

  if (
    !canTeacherAccessScope(
      user,
      lesson.chapter.subject.code,
      lesson.chapter.grade
    )
  ) {
    return NextResponse.json(
      { error: "Không có quyền chỉnh sửa lý thuyết bài này." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const blocks: TheoryBlockDTO[] = Array.isArray(body.blocks) ? body.blocks : [];

  await prisma.$transaction(async (tx) => {
    await tx.theoryBlock.deleteMany({ where: { lessonId } });

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      await tx.theoryBlock.create({
        data: {
          lessonId,
          blockType: b.blockType,
          title: String(b.title || "Khối lý thuyết").trim(),
          content: JSON.stringify(b.content ?? {}),
          orderIndex: i + 1,
        },
      });
    }

    await tx.lesson.update({
      where: { id: lessonId },
      data: {
        updatedById: user.id,
        revisions: {
          create: {
            editorId: user.id,
            action: "updated_theory",
            note: `Cập nhật ${blocks.length} khối lý thuyết`,
            snapshot: JSON.stringify({ blockCount: blocks.length }),
          },
        },
      },
    });
  });

  const savedBlocks = await prisma.theoryBlock.findMany({
    where: { lessonId },
    orderBy: { orderIndex: "asc" },
  });

  return NextResponse.json({
    blocks: savedBlocks.map((b) => ({
      id: b.id,
      lessonId: b.lessonId,
      blockType: b.blockType,
      title: b.title,
      content: JSON.parse(b.content),
      orderIndex: b.orderIndex,
    })),
  });
}
