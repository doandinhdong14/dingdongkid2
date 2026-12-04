import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { computeGameCompatible } from "@/lib/grading";
import type { ExercisePrompt, ExerciseType } from "@/types/curriculum";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ exerciseId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { exerciseId } = await context.params;
  const existing = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    include: {
      lesson: { include: { chapter: { include: { subject: true } } } },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy câu hỏi." }, { status: 404 });
  }
  if (
    !canTeacherAccessScope(
      user,
      existing.lesson.chapter.subject.code,
      existing.lesson.chapter.grade
    )
  ) {
    return NextResponse.json({ error: "Không có quyền sửa." }, { status: 403 });
  }

  const body = await req.json();
  const qType = (body.questionType || existing.questionType) as ExerciseType;
  const prompt = (body.prompt || JSON.parse(existing.prompt)) as ExercisePrompt;
  const gameCompatible =
    body.gameCompatible !== undefined
      ? Boolean(body.gameCompatible)
      : computeGameCompatible(prompt, qType);

  const updated = await prisma.exercise.update({
    where: { id: exerciseId },
    data: {
      questionType: qType,
      difficulty: body.difficulty ?? existing.difficulty,
      prompt: JSON.stringify(prompt),
      payload:
        body.payload !== undefined
          ? JSON.stringify(body.payload)
          : existing.payload,
      hint: body.hint !== undefined ? String(body.hint) : existing.hint,
      explanation:
        body.explanation !== undefined
          ? String(body.explanation)
          : existing.explanation,
      audioUrl:
        body.audioUrl !== undefined ? body.audioUrl : existing.audioUrl,
      imageUrl:
        body.imageUrl !== undefined ? body.imageUrl : existing.imageUrl,
      gameCompatible,
    },
  });

  return NextResponse.json({
    exercise: {
      id: updated.id,
      lessonId: updated.lessonId,
      questionType: updated.questionType,
      difficulty: updated.difficulty,
      prompt: JSON.parse(updated.prompt),
      payload: JSON.parse(updated.payload),
      hint: updated.hint,
      explanation: updated.explanation,
      audioUrl: updated.audioUrl,
      imageUrl: updated.imageUrl,
      gameCompatible: updated.gameCompatible,
      orderIndex: updated.orderIndex,
    },
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ exerciseId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { exerciseId } = await context.params;
  const existing = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    include: {
      lesson: { include: { chapter: { include: { subject: true } } } },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy câu hỏi." }, { status: 404 });
  }
  if (
    !canTeacherAccessScope(
      user,
      existing.lesson.chapter.subject.code,
      existing.lesson.chapter.grade
    )
  ) {
    return NextResponse.json({ error: "Không có quyền xóa." }, { status: 403 });
  }

  await prisma.exercise.delete({ where: { id: exerciseId } });
  return NextResponse.json({ ok: true });
}
