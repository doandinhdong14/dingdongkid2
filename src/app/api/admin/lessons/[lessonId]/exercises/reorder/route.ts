import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await context.params;
  const body = await req.json();
  const orderedIds: string[] = Array.isArray(body.orderedIds) ? body.orderedIds : [];

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.exercise.updateMany({
        where: { id, lessonId },
        data: { orderIndex: index + 1 },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
