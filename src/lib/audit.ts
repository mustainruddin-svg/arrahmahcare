import { db } from "@/lib/db";

interface AuditLogInput {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: string | null;
}

/**
 * Safely write an audit log entry without failing if the session's userId
 * came from a previous database instance (e.g. post-migration stale cookie).
 */
export async function logAudit(input: AuditLogInput): Promise<void> {
  try {
    let validActorId: string | null = null;

    if (input.actorId) {
      const userById = await db.user.findUnique({
        where: { id: input.actorId },
        select: { id: true },
      });
      if (userById) {
        validActorId = userById.id;
      }
    }

    if (!validActorId && input.actorEmail) {
      const userByEmail = await db.user.findUnique({
        where: { email: input.actorEmail },
        select: { id: true },
      });
      if (userByEmail) {
        validActorId = userByEmail.id;
      }
    }

    await db.auditLog.create({
      data: {
        actorId: validActorId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        details: input.details ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
