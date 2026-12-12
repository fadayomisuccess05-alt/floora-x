// One-time utility: set a password for an existing user account.
// Usage:  npm run set-password -- email@example.com "YourPassword123"
// Never logs the password or hash.

import dotenv from "dotenv";
dotenv.config({ path: ".env" });       // Prisma config uses DIRECT_URL from here
dotenv.config({ path: ".env.local" }); // Next.js uses this at runtime

import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const [emailArg, passwordArg] = process.argv.slice(2);

  if (!emailArg || !passwordArg) {
    console.error("Usage: npm run set-password -- <email> <new-password>");
    console.error('Example: npm run set-password -- admin@example.com "MySecret123"');
    process.exit(1);
  }

  const email = emailArg.trim().toLowerCase();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`❌ No user found with email: ${email}`);
    process.exit(1);
  }

  if (passwordArg.length < 8) {
    console.error("❌ Password must be at least 8 characters.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(passwordArg, 10);

  await prisma.user.update({
    where: { email },
    data: { passwordHash: hash },
  });

  console.log(`✅ Password set for ${email} (${user.accountType}). You can now log in.`);
}

main()
  .catch((e) => {
    console.error("❌ Failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });