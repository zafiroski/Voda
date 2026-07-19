import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Comparison } from "@/lib/domain";
import ReadingForm, { type ParamDTO } from "@/components/ReadingForm";

export const metadata: Metadata = { title: "New reading · Voda" };
export const dynamic = "force-dynamic";

const NewReadingPage = async () => {
  const [cities, rawParams] = await Promise.all([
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

  const parameters: ParamDTO[] = rawParams.map((p) => ({
    ...p,
    comparison: p.comparison as Comparison,
  }));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">New water reading</h1>
      <p className="mb-6 text-sm text-slate-500">
        Enter today&apos;s measurements. The verdict updates live as you type.
      </p>
      <ReadingForm cities={cities} parameters={parameters} />
    </div>
  );
};

export default NewReadingPage;
