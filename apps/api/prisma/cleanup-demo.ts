/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Local/dev ma'lumotlarini tozalaydi:
 * - barcha markazlar va ularga bog'langan center admin, teacher, student, parent yozuvlari;
 * - task, davomat, coin, to'lov, schedule, notification va boshqa center scope yozuvlari;
 * - centerga bog'lanmagan SUPERADMIN foydalanuvchilari saqlanadi.
 */
async function main() {
  console.log('Center va role ma\'lumotlari tozalanmoqda...');

  const centers = await prisma.center.findMany({ select: { id: true, name: true, slug: true } });
  const centerIds = centers.map((center) => center.id);

  const [groups, students, teachers, parents, badges, challenges, products, centerUsers, nonSuperUsers] =
    await Promise.all([
      prisma.group.findMany({ where: { centerId: { in: centerIds } }, select: { id: true } }),
      prisma.student.findMany({ where: { centerId: { in: centerIds } }, select: { id: true, userId: true } }),
      prisma.teacher.findMany({ where: { centerId: { in: centerIds } }, select: { id: true, userId: true } }),
      prisma.parent.findMany({ where: { centerId: { in: centerIds } }, select: { id: true, userId: true } }),
      prisma.badgeDefinition.findMany({ where: { centerId: { in: centerIds } }, select: { id: true } }),
      prisma.challenge.findMany({ where: { centerId: { in: centerIds } }, select: { id: true } }),
      prisma.product.findMany({ where: { centerId: { in: centerIds } }, select: { id: true } }),
      prisma.user.findMany({ where: { centerId: { in: centerIds } }, select: { id: true } }),
      prisma.user.findMany({ where: { role: { not: 'SUPERADMIN' }, centerId: null }, select: { id: true } }),
    ]);

  const groupIds = groups.map((item) => item.id);
  const studentIds = students.map((item) => item.id);
  const teacherIds = teachers.map((item) => item.id);
  const parentIds = parents.map((item) => item.id);
  const badgeIds = badges.map((item) => item.id);
  const challengeIds = challenges.map((item) => item.id);
  const productIds = products.map((item) => item.id);
  const userIds = [
    ...centerUsers.map((item) => item.id),
    ...students.map((item) => item.userId),
    ...teachers.map((item) => item.userId),
    ...parents.map((item) => item.userId),
    ...nonSuperUsers.map((item) => item.id),
  ];

  const deleted = await prisma.$transaction(async (tx) => {
    const summary: Record<string, number> = {};
    const record = async (name: string, result: { count: number }) => {
      summary[name] = result.count;
    };

    await record('notifications', await tx.notification.deleteMany({
      where: { OR: [{ centerId: { in: centerIds } }, { recipientId: { in: userIds } }] },
    }));
    await record('auditLogs', await tx.auditLog.deleteMany({
      where: { OR: [{ centerId: { in: centerIds } }, { userId: { in: userIds } }] },
    }));
    await record('sessions', await tx.session.deleteMany({ where: { userId: { in: userIds } } }));
    await record('qrSessions', await tx.qrSession.deleteMany({ where: { groupId: { in: groupIds } } }));
    await record('attendances', await tx.attendance.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('coinTransactions', await tx.coinTransaction.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('tasks', await tx.task.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('earnedBadges', await tx.earnedBadge.deleteMany({
      where: { OR: [{ studentId: { in: studentIds } }, { badgeId: { in: badgeIds } }] },
    }));
    await record('challengeParticipants', await tx.challengeParticipant.deleteMany({
      where: { OR: [{ challengeId: { in: challengeIds } }, { studentId: { in: studentIds } }] },
    }));
    await record('challenges', await tx.challenge.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('teacherComments', await tx.teacherComment.deleteMany({
      where: { OR: [{ teacherId: { in: teacherIds } }, { studentId: { in: studentIds } }] },
    }));
    await record('orders', await tx.order.deleteMany({
      where: { OR: [{ studentId: { in: studentIds } }, { productId: { in: productIds } }] },
    }));
    await record('invoices', await tx.invoice.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('products', await tx.product.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('schedules', await tx.schedule.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('holidays', await tx.holiday.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('parentStudentLinks', await tx.parentStudent.deleteMany({
      where: { OR: [{ parentId: { in: parentIds } }, { studentId: { in: studentIds } }] },
    }));
    await record('teacherGroupLinks', await tx.teacherGroup.deleteMany({
      where: { OR: [{ teacherId: { in: teacherIds } }, { groupId: { in: groupIds } }] },
    }));
    await record('studentGroupLinks', await tx.studentGroup.deleteMany({
      where: { OR: [{ studentId: { in: studentIds } }, { groupId: { in: groupIds } }] },
    }));
    await record('groups', await tx.group.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('students', await tx.student.deleteMany({ where: { id: { in: studentIds } } }));
    await record('teachers', await tx.teacher.deleteMany({ where: { id: { in: teacherIds } } }));
    await record('parents', await tx.parent.deleteMany({ where: { id: { in: parentIds } } }));
    await record('badgeDefinitions', await tx.badgeDefinition.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('levelConfigs', await tx.levelConfig.deleteMany({ where: { centerId: { in: centerIds } } }));
    await record('users', await tx.user.deleteMany({ where: { id: { in: userIds } } }));
    await record('centers', await tx.center.deleteMany({ where: { id: { in: centerIds } } }));

    return summary;
  });

  if (centers.length === 0 && userIds.length === 0) {
    console.log('Tozalash uchun center yoki role ma\'lumoti topilmadi.');
  } else {
    for (const center of centers) {
      console.log(`- Center o'chirildi: ${center.name} (${center.slug})`);
    }
    console.table(deleted);
  }

  console.log('Tozalash yakunlandi. SUPERADMIN foydalanuvchilari saqlandi.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
