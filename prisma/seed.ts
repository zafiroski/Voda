// Seeds the admin user, North Macedonia cities, and the standard parameter set.
// Run with: npm run db:seed  (also runs automatically after `prisma migrate reset`)
import { PrismaClient } from "../app/generated/prisma";
import bcrypt from "bcryptjs";
import { MACEDONIA_CITIES, STANDARD_PARAMETERS } from "../lib/domain";

const prisma = new PrismaClient();

const main = async () => {
  // --- Admin user ---
  const name = process.env.SEED_ADMIN_NAME ?? "Admin";
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "watertracker123";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { name, role: "ADMIN" },
    create: { name, email, passwordHash, role: "ADMIN" },
  });
  console.log(`✓ Admin user ready: ${email}`);

  // --- Cities ---
  for (const c of MACEDONIA_CITIES) {
    await prisma.city.upsert({
      where: { name: c.name },
      update: { latitude: c.latitude, longitude: c.longitude },
      create: { name: c.name, latitude: c.latitude, longitude: c.longitude },
    });
  }
  console.log(`✓ Seeded ${MACEDONIA_CITIES.length} cities`);

  // --- Parameters ---
  for (const p of STANDARD_PARAMETERS) {
    await prisma.parameter.upsert({
      where: { key: p.key },
      update: {
        name: p.name,
        unit: p.unit,
        minValue: p.minValue,
        maxValue: p.maxValue,
        comparison: p.comparison,
        required: p.required,
        sortOrder: p.sortOrder,
      },
      create: p,
    });
  }
  console.log(`✓ Seeded ${STANDARD_PARAMETERS.length} parameters`);
};

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
