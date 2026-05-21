/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/**
 * Faqat birinchi SUPERADMIN yaratiladi — boshqa hech qanday demo data emas.
 * Markazlar, o'qituvchilar, o'quvchilar real foydalanuvchilar tomonidan
 * platforma orqali yaratiladi.
 *
 * SUPERADMIN login:
 *   Telefon:  .env.SUPERADMIN_PHONE    (default: +998901234567)
 *   Parol:    .env.SUPERADMIN_PASSWORD (default: changeme123)
 *
 * Birinchi marta kirgandan keyin parolni darhol o'zgartiring.
 */
async function main() {
  console.log('🌱 EduPulse seed — superadmin only');

  const phone = process.env.SUPERADMIN_PHONE ?? '+998901234567';
  const rawPassword = process.env.SUPERADMIN_PASSWORD ?? 'changeme123';
  const password = await bcrypt.hash(rawPassword, 12);

  const existing = await prisma.user.findFirst({ where: { phone, role: 'SUPERADMIN' } });
  if (existing) {
    console.log(`✅ Superadmin allaqachon mavjud (${phone})`);
    return;
  }

  await prisma.user.create({
    data: {
      phone,
      password,
      firstName: 'Platform',
      lastName: 'Admin',
      role: 'SUPERADMIN',
      emailVerified: false,
    },
  });

  console.log('✅ Superadmin yaratildi');
  console.log(`   Telefon: ${phone}`);
  console.log(`   Parol:   ${rawPassword}`);
  console.log('   ⚠️  Birinchi kirishdan keyin parolni darhol o\'zgartiring.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
