import "server-only";
import { db } from "@/lib/db";

// The one row of Trust settings. It is created with the defaults the first time it is needed.
export async function getTrustSettings() {
  return db.trustSettings.upsert({ where: { id: "default" }, create: {}, update: {} });
}