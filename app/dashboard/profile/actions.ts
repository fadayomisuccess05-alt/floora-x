"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

type Result = { ok: true } | { ok: false; error: string };

// "Residential, Land" -> ["Residential", "Land"]
function splitList(text: string, max: number, maxLen: number) {
  return Array.from(
    new Set(text.split(",").map((s) => s.trim().slice(0, maxLen)).filter(Boolean))
  ).slice(0, max);
}

export async function saveAgentProfile(input: unknown): Promise<Result> {
  const user = await requireUser(["AGENT"]);
  const parsed = z
    .object({
      biography: z.string().trim().max(1000, "Keep your bio under 1,000 characters."),
      yearsExperience: z.number().int().min(0).max(70).nullable(),
      specialisations: z.string().max(400),
      cities: z.string().max(400),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;

  const data = {
    biography: d.biography || null,
    yearsExperience: d.yearsExperience,
    specialisations: splitList(d.specialisations, 8, 40),
    operatingCities: splitList(d.cities, 10, 40),
  };
  await db.agentProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });
  revalidatePath("/dashboard/profile");
  revalidatePath(`/agents/${user.id}`);
  return { ok: true };
}

export async function saveAgencyProfile(input: unknown): Promise<Result> {
  const user = await requireUser(["AGENCY"]);
  const parsed = z
    .object({
      description: z.string().trim().max(1500, "Keep the description under 1,500 characters."),
      website: z.string().trim().max(200),
      phone: z.string().trim().max(30),
      address: z.string().trim().max(250),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;

  if (d.website && !/^https?:\/\/[^\s]+$/i.test(d.website)) {
    return { ok: false, error: "The website must start with http:// or https://" };
  }

  const agency = await db.agency.findFirst({ where: { ownerUserId: user.id } });
  if (!agency) return { ok: false, error: "Agency not found." };

  await db.agency.update({
    where: { id: agency.id },
    data: {
      description: d.description || null,
      website: d.website || null,
      companyPhone: d.phone || null,
      address: d.address || null,
    },
  });
  revalidatePath("/dashboard/profile");
  revalidatePath(`/agencies/${agency.id}`);
  return { ok: true };
}