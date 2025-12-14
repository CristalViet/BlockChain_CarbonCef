import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const projects = [
    { name: "Reforestation Program", description: "Tree planting initiative" },
    { name: "Renewable Energy", description: "Solar farm expansion" },
  ];
  for (const project of projects) {
    await prisma.project.upsert({
      where: { name: project.name },
      update: project,
      create: project,
    });
  }
  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

