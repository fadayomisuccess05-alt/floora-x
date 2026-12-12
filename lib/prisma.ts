// Legacy re-export — kept for compatibility. The app uses `db` from "@/lib/db",
// which is the single shared Prisma client (pg adapter, generated client in app/generated/prisma).
export { db as default, db as prisma } from "./db";
