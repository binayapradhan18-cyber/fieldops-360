import { prisma } from '../prisma.ts';

const publicFields = {
  id: true,
  email: true,
  name: true,
  isActive: true,
  role: { select: { name: true } },
};

export function usersIn(organizationId: number) {
  return {
    list() {
      return prisma.user.findMany({
        where: { organizationId },
        select: publicFields,
        orderBy: { id: 'asc' },
      });
    },

    findById(id: number) {
      return prisma.user.findFirst({
        where: { id, organizationId },
        select: publicFields,
      });
    },

    async setActive(id: number, isActive: boolean) {
      const result = await prisma.user.updateMany({
        where: { id, organizationId },
        data: { isActive },
      });
      return result.count === 1;
    },
  };
}
