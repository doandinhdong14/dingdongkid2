import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  const bookCount = await prisma.textbookSeries.count();
  if (userCount === 0 || bookCount === 0) {
    console.log("Database is empty — running initial seed...");
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  } else {
    console.log(
      `Database already initialized (${userCount} users, ${bookCount} textbook series). Skipping seed.`
    );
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
