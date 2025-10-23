import crypto from "crypto";
import { prisma } from "./db";

let lastHash = "";

export async function writeAudit(input: {
  familyId: string; entityType: string; entityId: string;
  action: string; actorId: string; diff: unknown; ip?: string; userAgent?: string;
}) {
  const diffJson = JSON.stringify(input.diff);
  const hash = crypto.createHash("sha256").update(lastHash + diffJson).digest("hex");
  lastHash = hash;
  await prisma.auditLog.create({
    data: {
      familyId: input.familyId,
      entityType: input.entityType,
      entityId: input.entityId,
      action: input.action,
      actorId: input.actorId,
      ip: input.ip,
      userAgent: input.userAgent,
      diff: JSON.parse(diffJson),
      hash,
    },
  });
  return hash;
}
