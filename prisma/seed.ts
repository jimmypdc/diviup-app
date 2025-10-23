import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: { email: "alice@example.com", name: "Alice" },
  });
  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: { email: "bob@example.com", name: "Bob" },
  });

  const fam = await prisma.family.create({ data: { name: "Alice & Bob Family" } });

  await prisma.familyMember.createMany({
    data: [
      { familyId: fam.id, userId: alice.id, role: "parent" },
      { familyId: fam.id, userId: bob.id, role: "parent" },
    ],
  });

  console.log({ fam, alice, bob });
}
main().finally(() => prisma.$disconnect());
