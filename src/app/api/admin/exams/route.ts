import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { countExamQuestions } from "@/lib/exam";
import { safeJsonStringify } from "@/lib/json";
import {
  EXAM_TYPE_DEFAULT_DURATION,
  type ExamType,
} from "@/types/curriculum";

export async function GET(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const grade = searchParams.get("grade")
    ? Number(searchParams.get("grade"))
    : undefined;
  const subjectCode = searchParams.get("subject");
  const examType = searchParams.get("type");
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();

  const exams = await prisma.exam.findMany({
    where: {
      ...(grade ? { grade } : {}),
      ...(examType && examType !== "all" ? { examType } : {}),
      ...(status && status !== "all" ? { status } : {}),
      ...(q ? { title: { contains: q } } : {}),
      subject: {
        educationLevel: "secondary",
        ...(subjectCode && subjectCode !== "all" ? { code: subjectCode } : {}),
      },
    },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      subject: true,
      createdBy: { select: { fullName: true } },
      _count: { select: { attempts: true } },
    },
  });

  const visible = exams.filter((e) =>
    canTeacherAccessScope(user, e.subject.code, e.grade)
  );

  return NextResponse.json({
    exams: visible.map((e) => ({
      id: e.id,
      title: e.title,
      grade: e.grade,
      examType: e.examType,
      chapterScope: e.chapterScope,
      durationMinutes: e.durationMinutes,
      status: e.status,
      subjectId: e.subjectId,
      subjectCode: e.subject.code,
      subjectName: e.subject.name,
      questionCount: countExamQuestions(e),
      attemptsCount: e._count.attempts,
      createdByName: e.createdBy?.fullName || "Hệ thống",
      updatedAt: e.updatedAt,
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
    const title = String(body.title || "").trim();
    const grade = Number(body.grade || 7);
    const subjectCode = String(body.subjectCode || "math");
    const examType = (String(body.examType || "45p") as ExamType);
    const chapterScope = String(body.chapterScope || "").trim();
    const durationMinutes = Number(
      body.durationMinutes || EXAM_TYPE_DEFAULT_DURATION[examType] || 45
    );
    let status = String(body.status || "draft");

    if (!title || grade < 6 || grade > 9) {
      return NextResponse.json(
        { error: "Vui lòng nhập tiêu đề và chọn khối lớp 6–9 hợp lệ." },
        { status: 400 }
      );
    }

    const subject = await prisma.subject.findUnique({
      where: {
        code_educationLevel: {
          code: subjectCode,
          educationLevel: "secondary",
        },
      },
    });

    if (!subject) {
      return NextResponse.json(
        { error: "Môn học Cấp 2 không tồn tại." },
        { status: 404 }
      );
    }

    if (!canTeacherAccessScope(user, subject.code, grade)) {
      return NextResponse.json(
        { error: "Bạn không có quyền tạo đề thi cho môn/lớp này." },
        { status: 403 }
      );
    }

    if (
      status === "published" &&
      user.role !== "super_admin" &&
      !user.canPublishDirectly
    ) {
      status = "draft";
    }

    const exam = await prisma.exam.create({
      data: {
        subjectId: subject.id,
        grade,
        examType,
        title,
        chapterScope,
        durationMinutes,
        questionIds: safeJsonStringify(
          Array.isArray(body.questionIds) ? body.questionIds : []
        ),
        exercises: safeJsonStringify(
          Array.isArray(body.exercises) ? body.exercises : []
        ),
        status,
        publishedAt: status === "published" ? new Date() : null,
        createdById: user.id,
      },
    });

    return NextResponse.json({ exam }, { status: 201 });
  } catch (err) {
    console.error("Create exam error:", err);
    return NextResponse.json(
      { error: "Lỗi tạo đề thi." },
      { status: 500 }
    );
  }
}
