/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, phone: true, firstName: true, lastName: true, role: true },
  });
  const centers = await prisma.center.findMany({ select: { id: true, name: true, slug: true } });

  console.log('\n=== USERS ===');
  console.table(users);
  console.log('\n=== CENTERS ===');
  console.table(centers);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
