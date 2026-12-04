import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { safeJsonParse, safeJsonStringify } from "@/lib/json";
import type {
  AdminExerciseDTO,
  DifficultyLevel,
  ExercisePayload,
  ExercisePrompt,
  ExerciseType,
} from "@/types/curriculum";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { examId } = await context.params;
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { subject: true },
  });

  if (!exam) {
    return NextResponse.json(
      { error: "Không tìm thấy đề thi." },
      { status: 404 }
    );
  }

  if (!canTeacherAccessScope(user, exam.subject.code, exam.grade)) {
    return NextResponse.json(
      { error: "Không có quyền truy cập đề thi này." },
      { status: 403 }
    );
  }

  const questionIds = safeJsonParse<string[]>(exam.questionIds, []);
  const inlineExercises = safeJsonParse<AdminExerciseDTO[]>(exam.exercises, []);

  let bankExercises: (AdminExerciseDTO & { lessonTitle: string })[] = [];
  if (questionIds.length > 0) {
    const rows = await prisma.exercise.findMany({
      where: { id: { in: questionIds } },
      include: { lesson: { select: { title: true } } },
    });
    const map = new Map(rows.map((r) => [r.id, r]));
    bankExercises = questionIds
      .map((id) => map.get(id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map((e) => ({
        id: e.id,
        lessonId: e.lessonId,
        lessonTitle: e.lesson.title,
        questionType: e.questionType as ExerciseType,
        difficulty: e.difficulty as DifficultyLevel,
        prompt: safeJsonParse<ExercisePrompt>(e.prompt, { text: "" }),
        payload: safeJsonParse<ExercisePayload>(e.payload, {} as ExercisePayload),
        hint: e.hint,
        explanation: e.explanation,
        audioUrl: e.audioUrl,
        imageUrl: e.imageUrl,
        gameCompatible: e.gameCompatible,
        orderIndex: e.orderIndex,
      }));
  }

  return NextResponse.json({
    exam: {
      id: exam.id,
      title: exam.title,
      grade: exam.grade,
      examType: exam.examType,
      chapterScope: exam.chapterScope,
      durationMinutes: exam.durationMinutes,
      status: exam.status,
      subjectId: exam.subjectId,
      subjectCode: exam.subject.code,
      subjectName: exam.subject.name,
      questionIds,
      bankExercises,
      exercises: inlineExercises,
    },
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { examId } = await context.params;
  const existing = await prisma.exam.findUnique({
    where: { id: examId },
    include: { subject: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy đề thi." },
      { status: 404 }
    );
  }

  if (!canTeacherAccessScope(user, existing.subject.code, existing.grade)) {
    return NextResponse.json(
      { error: "Không có quyền chỉnh sửa đề thi này." },
      { status: 403 }
    );
  }

  const body = await req.json();

  let targetSubjectId = existing.subjectId;
  if (body.subjectCode && body.subjectCode !== existing.subject.code) {
    const subj = await prisma.subject.findUnique({
      where: {
        code_educationLevel: {
          code: String(body.subjectCode),
          educationLevel: "secondary",
        },
      },
    });
    if (subj) targetSubjectId = subj.id;
  }

  let nextStatus = body.status ? String(body.status) : existing.status;
  if (
    nextStatus === "published" &&
    user.role !== "super_admin" &&
    !user.canPublishDirectly
  ) {
    nextStatus = "draft";
  }

  const updated = await prisma.exam.update({
    where: { id: examId },
    data: {
      subjectId: targetSubjectId,
      grade: body.grade ? Number(body.grade) : existing.grade,
      examType: body.examType ? String(body.examType) : existing.examType,
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      chapterScope:
        body.chapterScope !== undefined
          ? String(body.chapterScope).trim()
          : existing.chapterScope,
      durationMinutes:
        body.durationMinutes !== undefined
          ? Math.max(5, Number(body.durationMinutes))
          : existing.durationMinutes,
      questionIds:
        body.questionIds !== undefined
          ? safeJsonStringify(body.questionIds)
          : existing.questionIds,
      exercises:
        body.exercises !== undefined
          ? safeJsonStringify(body.exercises)
          : existing.exercises,
      status: nextStatus,
      publishedAt:
        nextStatus === "published" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
    },
  });

  return NextResponse.json({ exam: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { examId } = await context.params;
  const existing = await prisma.exam.findUnique({
    where: { id: examId },
    include: { subject: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy đề thi." }, { status: 404 });
  }

  if (!canTeacherAccessScope(user, existing.subject.code, existing.grade)) {
    return NextResponse.json({ error: "Không có quyền xóa." }, { status: 403 });
  }

  await prisma.exam.delete({ where: { id: examId } });
  return NextResponse.json({ ok: true });
}
