import { UnprocessableEntityException } from '@nestjs/common';
import { StatusFechamento } from '../generated/prisma/client.js';
import { dataIso } from './periodo-quinzenal.util.js';

/** Recorte mínimo do client (serve tanto o PrismaService quanto um tx) */
export interface ConsultaFechamentos {
  fechamentoFinanceiro: {
    findFirst(args: {
      where: {
        status: StatusFechamento;
        periodoInicio: { lte: Date };
        periodoFim: { gte: Date };
      };
      select: { codigo: true };
    }): PromiseLike<{ codigo: string } | null>;
  };
}

/**
 * RF06 — depois da homologação a quinzena fica travada: nenhum RVT,
 * presença, comissão ou reembolso do período pode ser criado ou alterado.
 * Só o estorno (RF21) reabre o período. Deve rodar dentro da mesma
 * transação serializável da mutação para não haver janela de corrida.
 */
export async function garantirPeriodoAberto(
  cliente: ConsultaFechamentos,
  data: Date,
  objeto = 'O registro',
): Promise<void> {
  const fechamento = await cliente.fechamentoFinanceiro.findFirst({
    where: {
      status: StatusFechamento.HOMOLOGADO,
      periodoInicio: { lte: data },
      periodoFim: { gte: data },
    },
    select: { codigo: true },
  });
  if (fechamento) {
    const br = dataIso(data).split('-').reverse().join('/');
    throw new UnprocessableEntityException(
      `${objeto} de ${br} pertence ao fechamento homologado ${fechamento.codigo} ` +
        'e não pode ser alterado. Solicite o estorno do fechamento (RF21).',
    );
  }
}
