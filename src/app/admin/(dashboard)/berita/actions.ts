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

export async function createArticleAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "ADMIN_PROGRAM", "EDITOR"]);

  const title = (formData.get("title") as string)?.trim();
  const rawSlug = (formData.get("slug") as string)?.trim();
  const slug = slugify(rawSlug || title || "");
  const authorName = (formData.get("authorName") as string)?.trim() || "Tim Ar-Rahmah Care";
  const excerpt = (formData.get("excerpt") as string)?.trim();
  const body = (formData.get("body") as string)?.trim();
  const status = (formData.get("status") as string) || "DRAFT";
  const coverImageRaw = (formData.get("coverImage") as string) || "";
  const coverImage = coverImageRaw.trim() !== "" ? coverImageRaw.trim() : null;

  if (!title || !slug || !excerpt || !body) {
    throw new Error("Judul, ringkasan, dan isi artikel wajib diisi.");
  }

  const existing = await db.article.findUnique({ where: { slug } });
  if (existing) {
    throw new Error(`Slug '${slug}' sudah digunakan oleh artikel lain.`);
  }

  await db.article.create({
    data: {
      title,
      slug,
      authorName,
      excerpt,
      body,
      status,
      coverImage,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "ARTICLE_CREATED",
    entity: "Article",
    entityId: slug,
    details: `Artikel '${title}' dibuat (status: ${status})`,
  });

  revalidatePath("/berita");
  revalidatePath(`/berita/${slug}`);
  revalidatePath("/admin/berita");
  redirect("/admin/berita");
}

export async function updateArticleAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "ADMIN_PROGRAM", "EDITOR"]);

  const id = formData.get("id") as string;
  const title = (formData.get("title") as string)?.trim();
  const authorName = (formData.get("authorName") as string)?.trim() || "Tim Ar-Rahmah Care";
  const excerpt = (formData.get("excerpt") as string)?.trim();
  const body = (formData.get("body") as string)?.trim();
  const status = (formData.get("status") as string) || "DRAFT";
  const coverImageRaw = (formData.get("coverImage") as string) || "";
  const coverImage = coverImageRaw.trim() !== "" ? coverImageRaw.trim() : null;

  if (!id || !title || !excerpt || !body) {
    throw new Error("Field wajib belum terisi lengkap.");
  }

  const existing = await db.article.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Artikel tidak ditemukan.");
  }

  const updated = await db.article.update({
    where: { id },
    data: {
      title,
      authorName,
      excerpt,
      body,
      status,
      coverImage,
      publishedAt:
        status === "PUBLISHED" ? existing.publishedAt || new Date() : null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "ARTICLE_UPDATED",
    entity: "Article",
    entityId: updated.slug,
    details: `Artikel '${title}' diperbarui (status: ${status})`,
  });

  revalidatePath("/berita");
  revalidatePath(`/berita/${updated.slug}`);
  revalidatePath("/admin/berita");
  redirect("/admin/berita");
}

export async function deleteArticleAction(formData: FormData) {
  const session = await requireAuth(["SUPER_ADMIN", "ADMIN_PROGRAM", "EDITOR"]);
  const id = formData.get("id") as string;
  if (!id) return;

  const deleted = await db.article.delete({ where: { id } });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "ARTICLE_DELETED",
    entity: "Article",
    entityId: deleted.slug,
    details: `Artikel '${deleted.title}' dihapus`,
  });

  revalidatePath("/berita");
  revalidatePath(`/berita/${deleted.slug}`);
  revalidatePath("/admin/berita");
}
