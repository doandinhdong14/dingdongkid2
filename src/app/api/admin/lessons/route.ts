import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { slugify } from "@/lib/json";

export async function GET(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const level = searchParams.get("level");
  const grade = searchParams.get("grade") ? Number(searchParams.get("grade")) : undefined;
  const subjectCode = searchParams.get("subject");
  const status = searchParams.get("status");
  const bookCode = searchParams.get("book");
  const q = searchParams.get("q")?.trim();

  const lessons = await prisma.lesson.findMany({
    where: {
      ...(status && status !== "all" ? { status } : {}),
      ...(q ? { title: { contains: q } } : {}),
      chapter: {
        ...(grade ? { grade } : {}),
        ...(bookCode ? { textbookSeries: { code: bookCode } } : {}),
        subject: {
          ...(level ? { educationLevel: level } : {}),
          ...(subjectCode ? { code: subjectCode } : {}),
        },
      },
    },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      createdBy: { select: { id: true, fullName: true } },
      updatedBy: { select: { id: true, fullName: true } },
      chapter: {
        include: {
          subject: true,
          textbookSeries: true,
        },
      },
      _count: {
        select: { theoryBlocks: true, exercises: true },
      },
    },
  });

  // Scope filter for teachers with restricted permissions
  const visible = lessons.filter((l) =>
    canTeacherAccessScope(user, l.chapter.subject.code, l.chapter.grade)
  );

  return NextResponse.json({
    lessons: visible.map((l) => ({
      id: l.id,
      title: l.title,
      slug: l.slug,
      summary: l.summary,
      status: l.status,
      orderIndex: l.orderIndex,
      chapterId: l.chapterId,
      chapterTitle: l.chapter.title,
      grade: l.chapter.grade,
      educationLevel: l.chapter.subject.educationLevel,
      subjectCode: l.chapter.subject.code,
      subjectName: l.chapter.subject.name,
      textbookCode: l.chapter.textbookSeries.code,
      textbookShortName: l.chapter.textbookSeries.shortName,
      theoryCount: l._count.theoryBlocks,
      exerciseCount: l._count.exercises,
      updatedAt: l.updatedAt,
      updatedBy: l.updatedBy?.fullName || l.createdBy?.fullName || "Hệ thống",
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const chapterId = String(body.chapterId || "");
    const title = String(body.title || "").trim();
    const summary = String(body.summary || "").trim();
    let status = String(body.status || "draft");

    if (!chapterId || !title) {
      return NextResponse.json(
        { error: "Vui lòng chọn chương và nhập tên bài học." },
        { status: 400 }
      );
    }

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { subject: true },
    });
    if (!chapter) {
      return NextResponse.json({ error: "Chương không tồn tại." }, { status: 404 });
    }

    if (!canTeacherAccessScope(user, chapter.subject.code, chapter.grade)) {
      return NextResponse.json(
        { error: "Bạn không có quyền tạo bài học cho môn/lớp này." },
        { status: 403 }
      );
    }

    if (status === "published" && user.role !== "super_admin" && !user.canPublishDirectly) {
      status = "in_review";
    }

    const baseSlug = slugify(title) || "lesson";
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    const maxOrder = await prisma.lesson.aggregate({
      where: { chapterId },
      _max: { orderIndex: true },
    });

    const withDefaultTheory = Boolean(body.withDefaultTheory);
    const gameTemplate = String(body.gameTemplate || "obstacle_run");
    const gameTitle = String(body.gameTitle || "").trim() || `Thử thách ${title}`;

    const lesson = await prisma.lesson.create({
      data: {
        chapterId,
        title,
        slug: uniqueSlug,
        summary,
        status,
        orderIndex: (maxOrder._max.orderIndex ?? 0) + 1,
        publishedAt: status === "published" ? new Date() : null,
        createdById: user.id,
        updatedById: user.id,
        gameConfig: JSON.stringify(
          body.gameConfig ?? {
            enabled: true,
            template: gameTemplate,
            title: gameTitle,
          }
        ),
        ...(withDefaultTheory
          ? {
              theoryBlocks: {
                create: [
                  {
                    blockType: "objective",
                    title: "Mục tiêu bài học",
                    orderIndex: 1,
                    content: JSON.stringify({
                      items: [
                        "Hiểu được kiến thức trọng tâm của bài học.",
                        "Vận dụng làm đúng các bài tập thực hành.",
                      ],
                    }),
                  },
                  {
                    blockType: "concept",
                    title: "Kiến thức trọng tâm",
                    orderIndex: 2,
                    content: JSON.stringify({
                      html: "<p>Nhập nội dung kiến thức chính tại đây...</p>",
                      image_url: "",
                      audio_url: "",
                      caption: "",
                    }),
                  },
                  {
                    blockType: "rule_callout",
                    title: "Quy tắc / Ghi nhớ",
                    orderIndex: 3,
                    content: JSON.stringify({
                      label: "Ghi nhớ quan trọng",
                      formula: "",
                      html: "<p>Nhập quy tắc hoặc công thức cần ghi nhớ...</p>",
                    }),
                  },
                  {
                    blockType: "worked_example",
                    title: "Ví dụ mẫu",
                    orderIndex: 4,
                    content: JSON.stringify({
                      problem: "Nhập đề bài ví dụ...",
                      steps: "Bước 1: ...\nBước 2: ...",
                      result: "Đáp số: ...",
                    }),
                  },
                  {
                    blockType: "summary",
                    title: "Tóm tắt nhanh",
                    orderIndex: 5,
                    content: JSON.stringify({
                      items: [
                        "Ôn lại quy tắc vừa học trước khi sang phần Bài tập nhé!",
                      ],
                    }),
                  },
                ],
              },
            }
          : {}),
        revisions: {
          create: {
            editorId: user.id,
            action: "created",
            note: `Tạo bài học mới (${status})`,
            snapshot: JSON.stringify({ title, status }),
          },
        },
      },
    });

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (err) {
    console.error("Create lesson error:", err);
    return NextResponse.json({ error: "Lỗi tạo bài học." }, { status: 500 });
  }
}
