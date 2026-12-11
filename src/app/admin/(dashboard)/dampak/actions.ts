"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createImpactAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "ADMIN_PROGRAM", "EDITOR"]);

  const title = (formData.get("title") as string)?.trim();
  const rawSlug = (formData.get("slug") as string)?.trim();
  const slug = slugify(rawSlug || title || "");
  const beneficiaryLabel = (formData.get("beneficiaryLabel") as string)?.trim();
  const summary = (formData.get("summary") as string)?.trim();
  const body = (formData.get("body") as string)?.trim();
  const consentVerified = formData.get("consentVerified") === "on";
  const status = (formData.get("status") as string) || "DRAFT";
  const coverImageRaw = (formData.get("coverImage") as string) || "";
  const coverImage = coverImageRaw.trim() !== "" ? coverImageRaw.trim() : null;

  if (!title || !slug || !beneficiaryLabel || !summary || !body) {
    throw new Error("Judul, label penerima, ringkasan, dan isi cerita wajib diisi.");
  }

  const existing = await db.impactStory.findUnique({ where: { slug } });
  if (existing) {
    throw new Error(`Slug '${slug}' sudah digunakan oleh cerita lain.`);
  }

  await db.impactStory.create({
    data: {
      title,
      slug,
      beneficiaryLabel,
      summary,
      body,
      consentVerified,
      status,
      coverImage,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "IMPACT_CREATED",
    entity: "ImpactStory",
    entityId: slug,
    details: `Cerita dampak '${title}' dibuat (status: ${status})`,
  });

  revalidatePath("/dampak");
  revalidatePath("/admin/dampak");
  redirect("/admin/dampak");
}

export async function updateImpactAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "ADMIN_PROGRAM", "EDITOR"]);

  const id = formData.get("id") as string;
  const title = (formData.get("title") as string)?.trim();
  const beneficiaryLabel = (formData.get("beneficiaryLabel") as string)?.trim();
  const summary = (formData.get("summary") as string)?.trim();
  const body = (formData.get("body") as string)?.trim();
  const consentVerified = formData.get("consentVerified") === "on";
  const status = (formData.get("status") as string) || "DRAFT";
  const coverImageRaw = (formData.get("coverImage") as string) || "";
  const coverImage = coverImageRaw.trim() !== "" ? coverImageRaw.trim() : null;

  if (!id || !title || !beneficiaryLabel || !summary || !body) {
    throw new Error("Field wajib belum terisi lengkap.");
  }

  const updated = await db.impactStory.update({
    where: { id },
    data: {
      title,
      beneficiaryLabel,
      summary,
      body,
      consentVerified,
      status,
      coverImage,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "IMPACT_UPDATED",
    entity: "ImpactStory",
    entityId: updated.slug,
    details: `Cerita dampak '${title}' diperbarui (status: ${status})`,
  });

  revalidatePath("/dampak");
  revalidatePath("/admin/dampak");
  redirect("/admin/dampak");
}

export async function deleteImpactAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "ADMIN_PROGRAM", "EDITOR"]);
  const id = formData.get("id") as string;
  if (!id) return;

  const deleted = await db.impactStory.delete({ where: { id } });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "IMPACT_DELETED",
    entity: "ImpactStory",
    entityId: deleted.slug,
    details: `Cerita dampak '${deleted.title}' dihapus`,
  });

  revalidatePath("/dampak");
  revalidatePath("/admin/dampak");
}
