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

export async function createReportAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "FINANCE", "APPROVER", "ADMIN_PROGRAM"]);

  const title = (formData.get("title") as string)?.trim();
  const rawSlug = (formData.get("slug") as string)?.trim();
  const slug = slugify(rawSlug || title || "");
  const summary = (formData.get("summary") as string)?.trim();
  const periodStartRaw = formData.get("periodStart") as string;
  const periodEndRaw = formData.get("periodEnd") as string;
  const totalCollected = parseInt(formData.get("totalCollected") as string, 10) || 0;
  const totalDisbursed = parseInt(formData.get("totalDisbursed") as string, 10) || 0;
  const status = (formData.get("status") as string) || "DRAFT";
  const documentUrlRaw = (formData.get("documentUrl") as string) || "";
  const documentUrl = documentUrlRaw.trim() !== "" ? documentUrlRaw.trim() : null;

  if (!title || !slug || !summary || !periodStartRaw || !periodEndRaw) {
    throw new Error("Judul, ringkasan, dan periode laporan wajib diisi.");
  }

  const existing = await db.report.findUnique({ where: { slug } });
  if (existing) {
    throw new Error(`Slug '${slug}' sudah digunakan oleh laporan lain.`);
  }

  await db.report.create({
    data: {
      title,
      slug,
      summary,
      periodStart: new Date(periodStartRaw),
      periodEnd: new Date(periodEndRaw),
      totalCollected,
      totalDisbursed,
      status,
      documentUrl,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "REPORT_CREATED",
    entity: "Report",
    entityId: slug,
    details: `Laporan '${title}' dibuat dengan status ${status}`,
  });

  revalidatePath("/laporan");
  revalidatePath("/admin/laporan");
  redirect("/admin/laporan");
}

export async function updateReportAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "FINANCE", "APPROVER", "ADMIN_PROGRAM"]);

  const id = formData.get("id") as string;
  const title = (formData.get("title") as string)?.trim();
  const summary = (formData.get("summary") as string)?.trim();
  const periodStartRaw = formData.get("periodStart") as string;
  const periodEndRaw = formData.get("periodEnd") as string;
  const totalCollected = parseInt(formData.get("totalCollected") as string, 10) || 0;
  const totalDisbursed = parseInt(formData.get("totalDisbursed") as string, 10) || 0;
  const status = (formData.get("status") as string) || "DRAFT";
  const documentUrlRaw = (formData.get("documentUrl") as string) || "";
  const documentUrl = documentUrlRaw.trim() !== "" ? documentUrlRaw.trim() : null;

  if (!id || !title || !summary || !periodStartRaw || !periodEndRaw) {
    throw new Error("Field wajib belum terisi lengkap.");
  }

  const existing = await db.report.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Laporan tidak ditemukan.");
  }

  const updated = await db.report.update({
    where: { id },
    data: {
      title,
      summary,
      periodStart: new Date(periodStartRaw),
      periodEnd: new Date(periodEndRaw),
      totalCollected,
      totalDisbursed,
      status,
      documentUrl,
      publishedAt:
        status === "PUBLISHED" ? existing.publishedAt || new Date() : null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "REPORT_UPDATED",
    entity: "Report",
    entityId: updated.slug,
    details: `Laporan '${title}' diperbarui (status: ${status})`,
  });

  revalidatePath("/laporan");
  revalidatePath("/admin/laporan");
  redirect("/admin/laporan");
}

export async function deleteReportAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "FINANCE", "APPROVER"]);
  const id = formData.get("id") as string;
  if (!id) return;

  const deleted = await db.report.delete({ where: { id } });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "REPORT_DELETED",
    entity: "Report",
    entityId: deleted.slug,
    details: `Laporan '${deleted.title}' dihapus`,
  });

  revalidatePath("/laporan");
  revalidatePath("/admin/laporan");
}
