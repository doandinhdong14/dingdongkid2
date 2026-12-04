import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn tệp hình ảnh hoặc âm thanh." },
        { status: 400 }
      );
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Dung lượng tệp tối đa 15MB." },
        { status: 400 }
      );
    }

    const stored = await saveUploadedFile(file);

    const asset = await prisma.mediaAsset.create({
      data: {
        fileUrl: stored.fileUrl,
        fileType: stored.fileType,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        fileSize: stored.fileSize,
        uploadedById: user.id,
      },
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("Upload media error:", err);
    return NextResponse.json(
      { error: "Không thể tải tệp lên." },
      { status: 500 }
    );
  }
}
