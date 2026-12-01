import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export const MODULOS_AUDITORIA = [
  'ACESSOS',
  'COLABORADORES',
  'RVT',
  'REEMBOLSOS',
  'ADIANTAMENTOS',
  'CONTRATOS',
] as const;

export type ModuloAuditoria = (typeof MODULOS_AUDITORIA)[number];

export interface RegistrarAuditoriaInput {
  modulo: ModuloAuditoria;
  acao: string;
  entidade: string;
  entidadeId: string;
  registro: string;
  antes?: string | null;
  depois?: string | null;
  motivo?: string | null;
  autorId?: string | null;
  autorEmail?: string | null;
  autorPapel?: string | null;
  metadados?: Record<string, unknown>;
}

export interface FiltroAuditoria {
  busca?: string;
  modulo?: string;
  inicio?: string;
  fim?: string;
  page?: number;
  limit?: number;
}

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

function escaparCsv(valor: string | null | undefined): string {
  const texto = (valor ?? '').replaceAll('\r\n', ' ').replaceAll('\n', ' ');
  return `"${texto.replaceAll('"', '""')}"`;
}

@Injectable()
export class AuditoriaService {
  private readonly logger = new Logger(AuditoriaService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * CAR-08 — gravação append-only na trilha de auditoria.
   * Não existem métodos de atualização ou exclusão neste serviço.
   */
  async registrar(entrada: RegistrarAuditoriaInput): Promise<void> {
    try {
      let autorEmail = entrada.autorEmail?.trim() || '';
      let autorPapel = entrada.autorPapel?.trim() || '';

      if (entrada.autorId && (!autorEmail || !autorPapel)) {
        const autor = await this.prisma.usuario.findUnique({
          where: { id: entrada.autorId },
          select: { email: true, papel: true },
        });
        if (autor) {
          autorEmail = autorEmail || autor.email;
          autorPapel = autorPapel || autor.papel;
        }
      }

      const codigo = `EVT-${randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase()}`;
      await this.prisma.trilhaAuditoria.create({
        data: {
          codigo,
          modulo: entrada.modulo,
          acao: entrada.acao,
          entidade: entrada.entidade,
          entidadeId: entrada.entidadeId,
          registro: entrada.registro.slice(0, 160),
          antes: entrada.antes ? entrada.antes.slice(0, 255) : null,
          depois: entrada.depois ? entrada.depois.slice(0, 255) : null,
          motivo: entrada.motivo ?? null,
          autorId: entrada.autorId ?? null,
          autorEmail: autorEmail || 'sistema@duoc.com.br',
          autorPapel: autorPapel || 'SISTEMA',
          metadados: (entrada.metadados ?? undefined) as
            | Prisma.InputJsonValue
            | undefined,
        },
      });
    } catch (erro) {
      this.logger.warn(
        `Falha ao gravar trilha de auditoria (${entrada.acao}): ${erro instanceof Error ? erro.message : 'erro desconhecido'}`,
      );
    }
  }

  private montarWhere(filtro: FiltroAuditoria): Prisma.TrilhaAuditoriaWhereInput {
    const where: Prisma.TrilhaAuditoriaWhereInput = {};

    if (filtro.modulo && filtro.modulo !== 'TODOS') {
      if (!MODULOS_AUDITORIA.includes(filtro.modulo as ModuloAuditoria)) {
        throw new BadRequestException('Módulo de auditoria inválido.');
      }
      where.modulo = filtro.modulo;
    }

    if (filtro.inicio || filtro.fim) {
      const ocorridoEm: Prisma.DateTimeFilter = {};
      if (filtro.inicio) {
        if (!DATA_ISO.test(filtro.inicio)) {
          throw new BadRequestException('Data inicial inválida (use YYYY-MM-DD).');
        }
        ocorridoEm.gte = new Date(`${filtro.inicio}T00:00:00.000Z`);
      }
      if (filtro.fim) {
        if (!DATA_ISO.test(filtro.fim)) {
          throw new BadRequestException('Data final inválida (use YYYY-MM-DD).');
        }
        ocorridoEm.lte = new Date(`${filtro.fim}T23:59:59.999Z`);
      }
      where.ocorridoEm = ocorridoEm;
    }

    const busca = filtro.busca?.trim();
    if (busca) {
      where.OR = [
        { codigo: { contains: busca, mode: 'insensitive' } },
        { registro: { contains: busca, mode: 'insensitive' } },
        { autorEmail: { contains: busca, mode: 'insensitive' } },
        { acao: { contains: busca, mode: 'insensitive' } },
        { motivo: { contains: busca, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  /** RF15 — consulta paginada e filtrada da trilha de auditoria. */
  async listar(filtro: FiltroAuditoria) {
    const page = Math.max(1, Number(filtro.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filtro.limit) || 20));
    const where = this.montarWhere(filtro);

    const [itens, total] = await Promise.all([
      this.prisma.trilhaAuditoria.findMany({
        where,
        orderBy: { ocorridoEm: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.trilhaAuditoria.count({ where }),
    ]);

    return {
      itens: itens.map((item) => ({
        ...item,
        ocorridoEm: item.ocorridoEm.toISOString(),
      })),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  /** RF16 — exportação em CSV ou JSON respeitando os mesmos filtros da consulta. */
  async exportar(filtro: FiltroAuditoria, formato: string) {
    if (formato !== 'csv' && formato !== 'json') {
      throw new BadRequestException('Formato inválido. Use "csv" ou "json".');
    }

    const where = this.montarWhere(filtro);
    const itens = await this.prisma.trilhaAuditoria.findMany({
      where,
      orderBy: { ocorridoEm: 'desc' },
      take: 2000,
    });

    const dataStamp = new Date().toISOString().slice(0, 10);

    if (formato === 'json') {
      return {
        conteudo: JSON.stringify(
          itens.map((item) => ({
            ...item,
            ocorridoEm: item.ocorridoEm.toISOString(),
          })),
          null,
          2,
        ),
        mimeType: 'application/json; charset=utf-8',
        nomeArquivo: `trilha-auditoria-${dataStamp}.json`,
      };
    }

    const cabecalho = [
      'Codigo',
      'Data/Hora (UTC)',
      'Modulo',
      'Acao',
      'Registro',
      'Antes',
      'Depois',
      'Motivo',
      'Autor',
      'Papel',
    ].join(';');

    const linhas = itens.map((item) =>
      [
        escaparCsv(item.codigo),
        escaparCsv(item.ocorridoEm.toISOString()),
        escaparCsv(item.modulo),
        escaparCsv(item.acao),
        escaparCsv(item.registro),
        escaparCsv(item.antes),
        escaparCsv(item.depois),
        escaparCsv(item.motivo),
        escaparCsv(item.autorEmail),
        escaparCsv(item.autorPapel),
      ].join(';'),
    );

    return {
      conteudo: `\uFEFF${[cabecalho, ...linhas].join('\r\n')}`,
      mimeType: 'text/csv; charset=utf-8',
      nomeArquivo: `trilha-auditoria-${dataStamp}.csv`,
    };
  }
}
