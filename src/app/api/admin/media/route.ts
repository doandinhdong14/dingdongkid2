import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // image | audio | all
  const q = searchParams.get("q")?.trim();

  const assets = await prisma.mediaAsset.findMany({
    where: {
      ...(type && type !== "all" ? { fileType: type } : {}),
      ...(q ? { fileName: { contains: q } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      uploadedBy: { select: { fullName: true } },
    },
  });

  return NextResponse.json({
    assets: assets.map((a) => ({
      id: a.id,
      fileUrl: a.fileUrl,
      fileType: a.fileType,
      fileName: a.fileName,
      mimeType: a.mimeType,
      fileSize: a.fileSize,
      uploadedBy: a.uploadedBy?.fullName || "Hệ thống",
      createdAt: a.createdAt,
    })),
  });
}
