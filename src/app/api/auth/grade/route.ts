import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const grade = Number(body.grade);
    if (!Number.isInteger(grade) || grade < 1 || grade > 9) {
      return NextResponse.json({ error: "Khối lớp không hợp lệ." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { gradeId: grade },
    });

    return NextResponse.json({ ok: true, gradeId: grade });
  } catch (err) {
    console.error("Update grade error:", err);
    return NextResponse.json({ error: "Không thể cập nhật lớp." }, { status: 500 });
  }
}
