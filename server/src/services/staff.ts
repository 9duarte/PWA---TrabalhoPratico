import type { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { HttpError } from './errors.js';
import { publicUser } from './userFields.js';

/**
 * Altera um funcionário sem nunca deixar o museu sem um Administrador ativo.
 * A transação é serializável para dois Administradores não se poderem desativar um ao outro.
 */
export function updateStaff(id: number, data: Prisma.UserUpdateInput) {
  return prisma.$transaction(
    async (tx) => {
      const { count } = await tx.user.updateMany({
        where: { id, status: { not: 'PENDING' } },
        data,
      });
      if (!count) throw new HttpError(404, 'Funcionário não encontrado');

      const admins = await tx.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } });
      if (!admins) throw new HttpError(409, 'Tem de existir pelo menos um Administrador ativo');

      return tx.user.findUniqueOrThrow({ where: { id }, select: publicUser });
    },
    { isolationLevel: 'Serializable' },
  );
}
