import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Comparison } from "@/lib/domain";
import ReadingForm, {
  type ParamDTO,
  type ExistingReading,
} from "@/components/ReadingForm";

export const metadata: Metadata = { title: "Edit reading · Voda" };
export const dynamic = "force-dynamic";

const EditReadingPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  const [reading, cities, rawParams] = await Promise.all([
    prisma.reading.findUnique({
      where: { id },
      include: { values: { select: { parameterId: true, value: true } } },
    }),
    prisma.city.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.parameter.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        key: true,
        name: true,
        unit: true,
        minValue: true,
        maxValue: true,
        comparison: true,
        required: true,
      },
    }),
  ]);

  if (!reading) notFound();

  const parameters: ParamDTO[] = rawParams.map((p) => ({
    ...p,
    comparison: p.comparison as Comparison,
  }));

  const existing: ExistingReading = {
    id: reading.id,
    cityId: reading.cityId,
    sampledAt: reading.sampledAt.toISOString(),
    samplingPoint: reading.samplingPoint,
    notes: reading.notes,
    values: reading.values,
  };

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">Edit reading</h1>
      <p className="mb-6 text-sm text-slate-500">
        Update the measurements. The verdict recomputes on save.
      </p>
      <ReadingForm cities={cities} parameters={parameters} existing={existing} />
    </div>
  );
};

export default EditReadingPage;
