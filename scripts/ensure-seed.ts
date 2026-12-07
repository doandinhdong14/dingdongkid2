import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { seedMath3Curriculum } from "../prisma/seedMath3";

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  const bookCount = await prisma.textbookSeries.count();
  if (userCount === 0 || bookCount === 0) {
    console.log("Database is empty — running initial seed...");
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
    return;
  }

  console.log(
    `Database already initialized (${userCount} users, ${bookCount} textbook series). Checking Toán 3 HK1 sync...`
  );

  // Sync Toán 3 HK1 (7 Chủ đề + 5 bài mẫu) if not yet present
  const pMath = await prisma.subject.findFirst({
    where: { code: "math", educationLevel: "primary" },
  });
  const gdpt = await prisma.textbookSeries.findFirst({
    where: { code: "gdpt2018" },
  });
  const teacher = await prisma.user.findFirst({
    where: { role: { in: ["teacher", "super_admin"] } },
  });

  if (pMath && gdpt && teacher) {
    const hasTopic1 = await prisma.chapter.findFirst({
      where: {
        subjectId: pMath.id,
        grade: 3,
        title: "Chủ đề 1: Ôn tập và bổ sung",
      },
    });
    if (!hasTopic1) {
      console.log("Syncing Toán 3 HK1 (7 Chủ đề + 5 bài mẫu)...");
      await prisma.chapter.deleteMany({
        where: { subjectId: pMath.id, grade: 3 },
      });
      await seedMath3Curriculum({
        prisma,
        teacherId: teacher.id,
        pMathId: pMath.id,
        textbookSeriesId: gdpt.id,
      });
      console.log("Toán 3 HK1 sync completed.");
    }
  }
}

main()
  .catch((err) => {
    console.error("ensure-seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
