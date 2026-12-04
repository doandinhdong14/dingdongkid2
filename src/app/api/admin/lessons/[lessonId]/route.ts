import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";
import type {
  DifficultyLevel,
  ExercisePayload,
  ExercisePrompt,
  ExerciseType,
  GameConfig,
  TheoryBlockContent,
  TheoryBlockType,
} from "@/types/curriculum";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await context.params;
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      chapter: {
        include: {
          subject: true,
          textbookSeries: true,
        },
      },
      theoryBlocks: { orderBy: { orderIndex: "asc" } },
      exercises: { orderBy: { orderIndex: "asc" } },
      revisions: {
        orderBy: { createdAt: "desc" },
        take: 15,
        include: { editor: { select: { fullName: true, email: true } } },
      },
    },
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
      { error: "Bạn không có quyền xem bài học này." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    lesson: {
      id: lesson.id,
      chapterId: lesson.chapterId,
      title: lesson.title,
      slug: lesson.slug,
      summary: lesson.summary,
      status: lesson.status,
      orderIndex: lesson.orderIndex,
      educationLevel: lesson.chapter.subject.educationLevel,
      grade: lesson.chapter.grade,
      subjectId: lesson.chapter.subjectId,
      subjectCode: lesson.chapter.subject.code,
      subjectName: lesson.chapter.subject.name,
      textbookSeriesId: lesson.chapter.textbookSeriesId,
      textbookName: lesson.chapter.textbookSeries.name,
      gameConfig: safeJsonParse<GameConfig>(lesson.gameConfig, {
        enabled: true,
        template: "obstacle_run",
        title: "Thử thách trò chơi",
      }),
      theoryBlocks: lesson.theoryBlocks.map((b) => ({
        id: b.id,
        lessonId: b.lessonId,
        blockType: b.blockType as TheoryBlockType,
        title: b.title,
        content: safeJsonParse<TheoryBlockContent>(b.content, { items: [] }),
        orderIndex: b.orderIndex,
      })),
      exercises: lesson.exercises.map((e) => ({
        id: e.id,
        lessonId: e.lessonId,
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
      })),
      revisions: lesson.revisions.map((r) => ({
        id: r.id,
        action: r.action,
        note: r.note,
        editorName: r.editor?.fullName || "Hệ thống",
        createdAt: r.createdAt,
      })),
    },
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await context.params;
  const existing = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: { include: { subject: true } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }

  if (
    !canTeacherAccessScope(
      user,
      existing.chapter.subject.code,
      existing.chapter.grade
    )
  ) {
    return NextResponse.json(
      { error: "Bạn không có quyền sửa bài học này." },
      { status: 403 }
    );
  }

  const body = await req.json();
  let nextStatus = body.status !== undefined ? String(body.status) : existing.status;

  if (
    nextStatus === "published" &&
    existing.status !== "published" &&
    user.role !== "super_admin" &&
    !user.canPublishDirectly
  ) {
    return NextResponse.json(
      {
        error:
          "Tài khoản của bạn cần gửi Chờ duyệt (In Review) để Super Admin xuất bản.",
      },
      { status: 403 }
    );
  }

  const nextChapterId =
    body.chapterId !== undefined ? String(body.chapterId) : existing.chapterId;

  const updated = await prisma.lesson.update({
    where: { id: lessonId },
    data: {
      chapterId: nextChapterId,
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      summary:
        body.summary !== undefined ? String(body.summary).trim() : existing.summary,
      status: nextStatus,
      publishedAt:
        nextStatus === "published" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
      gameConfig:
        body.gameConfig !== undefined
          ? JSON.stringify(body.gameConfig)
          : existing.gameConfig,
      updatedById: user.id,
      revisions: {
        create: {
          editorId: user.id,
          action:
            nextStatus !== existing.status ? "status_change" : "updated_meta",
          note:
            nextStatus !== existing.status
              ? `Đổi trạng thái từ ${existing.status} → ${nextStatus}`
              : `Cập nhật thông tin bài học`,
          snapshot: JSON.stringify({
            title: body.title ?? existing.title,
            status: nextStatus,
          }),
        },
      },
    },
  });

  return NextResponse.json({ lesson: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await context.params;
  const existing = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: { include: { subject: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }
  if (
    !canTeacherAccessScope(
      user,
      existing.chapter.subject.code,
      existing.chapter.grade
    )
  ) {
    return NextResponse.json({ error: "Không có quyền xóa." }, { status: 403 });
  }

  await prisma.lesson.delete({ where: { id: lessonId } });
  return NextResponse.json({ ok: true });
}
