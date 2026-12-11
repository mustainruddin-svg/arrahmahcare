import { db } from "@/lib/db";

export interface GlobalImpactStats {
  totalCollected: number;
  totalDisbursed: number;
  remainingBalance: number;
  totalBeneficiaries: number;
  activeProgramsCount: number;
  totalDonorsCount: number;
  lastUpdatedAt: Date;
}

export interface ProgramStats {
  programId: string;
  collectedAmount: number;
  disbursedAmount: number;
  remainingAmount: number;
  donationsCount: number;
  progressPercent: number;
}

/**
 * Calculate verified global impact stats strictly from database ledgers
 */
export async function getGlobalImpactStats(): Promise<GlobalImpactStats> {
  const [collectedAgg, disbursedAgg, activeProgramsCount, donorsCount] = await Promise.all([
    // Only PAID donations from non-archived programs count!
    db.donation.aggregate({
      _sum: { amount: true },
      where: {
        status: "PAID",
        program: { status: { not: "ARCHIVED" } },
      },
    }),
    // Only POSTED disbursements from non-archived programs count!
    db.disbursement.aggregate({
      _sum: {
        amount: true,
        beneficiaryCount: true,
      },
      where: {
        status: "POSTED",
        program: { status: { not: "ARCHIVED" } },
      },
    }),
    db.program.count({
      where: { status: "PUBLISHED" },
    }),
    db.donor.count(),
  ]);

  const totalCollected = collectedAgg._sum.amount || 0;
  const totalDisbursed = disbursedAgg._sum.amount || 0;
  const remainingBalance = Math.max(0, totalCollected - totalDisbursed);
  const totalBeneficiaries = disbursedAgg._sum.beneficiaryCount || 0;

  return {
    totalCollected,
    totalDisbursed,
    remainingBalance,
    totalBeneficiaries,
    activeProgramsCount,
    totalDonorsCount: donorsCount,
    lastUpdatedAt: new Date(),
  };
}

/**
 * Calculate financial metrics for a single program
 */
export async function getProgramStats(programId: string, targetAmount: number): Promise<ProgramStats> {
  const [collectedAgg, disbursedAgg, donationsCount] = await Promise.all([
    db.donation.aggregate({
      _sum: { amount: true },
      where: {
        programId,
        status: "PAID",
      },
    }),
    db.disbursement.aggregate({
      _sum: { amount: true },
      where: {
        programId,
        status: "POSTED",
      },
    }),
    db.donation.count({
      where: {
        programId,
        status: "PAID",
      },
    }),
  ]);

  const collectedAmount = collectedAgg._sum.amount || 0;
  const disbursedAmount = disbursedAgg._sum.amount || 0;
  const remainingAmount = Math.max(0, collectedAmount - disbursedAmount);

  let progressPercent = 0;
  if (targetAmount > 0) {
    progressPercent = Math.min(100, Math.round((collectedAmount / targetAmount) * 100));
  }

  return {
    programId,
    collectedAmount,
    disbursedAmount,
    remainingAmount,
    donationsCount,
    progressPercent,
  };
}

/**
 * Calculate financial metrics for multiple programs in a single batched query
 */
export async function getMultipleProgramsStats(
  programs: Array<{ id: string; targetAmount: number }>
): Promise<Map<string, ProgramStats>> {
  if (programs.length === 0) return new Map();
  const programIds = programs.map((p) => p.id);

  const [collectedGroup, disbursedGroup, donationCountGroup] = await Promise.all([
    db.donation.groupBy({
      by: ["programId"],
      _sum: { amount: true },
      where: {
        programId: { in: programIds },
        status: "PAID",
      },
    }),
    db.disbursement.groupBy({
      by: ["programId"],
      _sum: { amount: true },
      where: {
        programId: { in: programIds },
        status: "POSTED",
      },
    }),
    db.donation.groupBy({
      by: ["programId"],
      _count: { id: true },
      where: {
        programId: { in: programIds },
        status: "PAID",
      },
    }),
  ]);

  const collectedMap = new Map(collectedGroup.map((c) => [c.programId, c._sum.amount || 0]));
  const disbursedMap = new Map(disbursedGroup.map((d) => [d.programId, d._sum.amount || 0]));
  const countMap = new Map(donationCountGroup.map((c) => [c.programId, c._count.id || 0]));

  const result = new Map<string, ProgramStats>();
  for (const p of programs) {
    const collectedAmount = collectedMap.get(p.id) || 0;
    const disbursedAmount = disbursedMap.get(p.id) || 0;
    const donationsCount = countMap.get(p.id) || 0;
    const remainingAmount = Math.max(0, collectedAmount - disbursedAmount);
    let progressPercent = 0;
    if (p.targetAmount > 0) {
      progressPercent = Math.min(100, Math.round((collectedAmount / p.targetAmount) * 100));
    }
    result.set(p.id, {
      programId: p.id,
      collectedAmount,
      disbursedAmount,
      remainingAmount,
      donationsCount,
      progressPercent,
    });
  }

  return result;
}
