import { ConflictException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';

export const MENSAGEM_CONFLITO_FINANCEIRO =
  'Outra operação financeira foi registrada ao mesmo tempo. Atualize a página e tente novamente.';

/**
 * Transação serializável (RNF05/RN17): a mutação, a checagem de período e
 * o evento de auditoria são confirmados juntos ou nenhum deles é. Conflitos
 * de serialização (P2034) e de unicidade (P2002) viram 409.
 */
export async function emTransacaoSerializavel<T>(
  prisma: PrismaService,
  operacao: (tx: Prisma.TransactionClient) => Promise<T>,
  mensagemConflito = MENSAGEM_CONFLITO_FINANCEIRO,
): Promise<T> {
  try {
    return await prisma.$transaction(operacao, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 15_000,
    });
  } catch (erro) {
    if (
      erro instanceof Prisma.PrismaClientKnownRequestError &&
      (erro.code === 'P2034' || erro.code === 'P2002')
    ) {
      throw new ConflictException(mensagemConflito);
    }
    throw erro;
  }
}
