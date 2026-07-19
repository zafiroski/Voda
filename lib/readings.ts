// Persistence for readings, including verdict computation on save.
import { prisma } from "./prisma";
import { computeVerdict, type ParamLike } from "./verdict";
import type { Comparison } from "./domain";
import type { ReadingInput } from "./validation";

const readingInclude = {
  city: { select: { id: true, name: true } },
  createdBy: { select: { id: true, name: true } },
  values: {
    include: {
      parameter: {
        select: { id: true, key: true, name: true, unit: true, sortOrder: true },
      },
    },
  },
} as const;

/**
 * Create or update a reading. Computes the pass flag per value and the overall
 * verdict from the current active parameters. Values with no numeric reading are
 * skipped. Returns the persisted reading with relations, or null if the city
 * does not exist (caller maps that to a 400).
 */
export const saveReading = async (
  input: ReadingInput,
  userId: string,
  existingId?: string,
) => {
  const city = await prisma.city.findUnique({ where: { id: input.cityId } });
  if (!city) return null;

  const parameters = await prisma.parameter.findMany({ where: { active: true } });
  const byId = new Map(parameters.map((p) => [p.id, p]));

  const paramLikes: ParamLike[] = parameters.map((p) => ({
    key: p.key,
    name: p.name,
    unit: p.unit,
    comparison: p.comparison as Comparison,
    minValue: p.minValue,
    maxValue: p.maxValue,
    required: p.required,
  }));

  const provided = input.values.filter(
    (v) => byId.has(v.parameterId) && v.value !== null,
  );

  const measured = provided.map((v) => ({
    parameterKey: byId.get(v.parameterId)!.key,
    value: v.value,
  }));

  const result = computeVerdict(paramLikes, measured);

  const valueRows = provided.map((v) => {
    const p = byId.get(v.parameterId)!;
    return {
      parameterId: p.id,
      value: v.value,
      pass: result.passByKey[p.key] ?? null,
    };
  });

  const base = {
    cityId: input.cityId,
    sampledAt: new Date(input.sampledAt),
    samplingPoint: input.samplingPoint ?? null,
    notes: input.notes ?? null,
    verdict: result.verdict,
  };

  if (existingId) {
    return prisma.$transaction(async (tx) => {
      await tx.value.deleteMany({ where: { readingId: existingId } });
      return tx.reading.update({
        where: { id: existingId },
        data: { ...base, values: { create: valueRows } },
        include: readingInclude,
      });
    });
  }

  return prisma.reading.create({
    data: { ...base, createdById: userId, values: { create: valueRows } },
    include: readingInclude,
  });
};
