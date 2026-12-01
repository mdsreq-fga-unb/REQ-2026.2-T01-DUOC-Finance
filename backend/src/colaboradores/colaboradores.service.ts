import {
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { AuditoriaService } from '../auditoria/auditoria.service.js';
import {
  StatusColaborador,
  TipoContrato,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  limparCpf,
  type AfastarColaboradorDto,
  type ColaboradorDto,
} from './dto/colaborador.dto.js';

export interface FiltrosColaborador {
  search?: string;
  status?: string;
  regime?: string;
  page?: number;
  limit?: number;
}

const INCLUDE_COLABORADOR = {
  cargo: true,
  dadosBancarios: {
    where: { ativo: true },
    orderBy: { createdAt: 'desc' as const },
    take: 1,
  },
} as const;

function mapearTipoContrato(regime?: string): TipoContrato {
  if (regime === 'PJ') return TipoContrato.PJ;
  if (regime === 'DIARISTA') return TipoContrato.DIARISTA;
  return TipoContrato.CLT;
}

function mapearStatusEntrada(status?: string): StatusColaborador {
  if (status === 'Afastado' || status === 'AFASTADO') {
    return StatusColaborador.AFASTADO;
  }
  if (status === 'Desligado' || status === 'DESLIGADO') {
    return StatusColaborador.DESLIGADO;
  }
  return StatusColaborador.ATIVO;
}

function mapearStatusSaida(
  status: StatusColaborador,
): 'Ativo' | 'Afastado' | 'Desligado' {
  if (status === StatusColaborador.AFASTADO) return 'Afastado';
  if (status === StatusColaborador.DESLIGADO) return 'Desligado';
  return 'Ativo';
}

function extrairBancoCompe(banco: string): string {
  const digitos = banco.replace(/\D/g, '');
  if (digitos.length >= 3) return digitos.slice(0, 3);
  return banco.trim().slice(0, 3).padEnd(3, '0');
}

function serializarColaborador(registro: {
  id: string;
  cpf: string;
  nome: string;
  email: string;
  tipoContrato: TipoContrato;
  status: StatusColaborador;
  contratacao: Date;
  createdAt: Date;
  updatedAt: Date;
  cargo?: { funcao: string } | null;
  dadosBancarios?: Array<{
    bancoCompe: string;
    agencia: string;
    conta: string;
    chavePix: string | null;
  }>;
}) {
  const bancoAtivo = registro.dadosBancarios?.[0];
  return {
    id: registro.id,
    nome: registro.nome,
    cpf: registro.cpf,
    email: registro.email,
    telefone: '',
    dataAdmissao: registro.contratacao.toISOString().slice(0, 10),
    cargo: registro.cargo?.funcao ?? '',
    regime: registro.tipoContrato === TipoContrato.PJ ? 'PJ' : 'CLT',
    remuneracao: 0,
    status: mapearStatusSaida(registro.status),
    dadosBancarios: {
      banco: bancoAtivo?.bancoCompe ?? '001',
      agencia: bancoAtivo?.agencia ?? '',
      conta: bancoAtivo?.conta ?? '',
      tipoConta: 'Corrente' as const,
      ...(bancoAtivo?.chavePix ? { chavePix: bancoAtivo.chavePix } : {}),
    },
    createdAt: registro.createdAt.toISOString(),
    updatedAt: registro.updatedAt.toISOString(),
  };
}

@Injectable()
export class ColaboradoresService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly auditoria?: AuditoriaService,
  ) {}

  async listar(filtros: FiltrosColaborador = {}) {
    const page = Math.max(1, Number(filtros.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(filtros.limit) || 8));
    const where: Record<string, unknown> = {};

    if (filtros.status && filtros.status !== 'Todos') {
      where.status = mapearStatusEntrada(filtros.status);
    }
    if (filtros.regime && filtros.regime !== 'Todos') {
      where.tipoContrato = mapearTipoContrato(filtros.regime);
    }
    if (filtros.search && filtros.search.trim()) {
      const termo = filtros.search.trim();
      const digitos = limparCpf(termo);
      where.OR = [
        { nome: { contains: termo, mode: 'insensitive' } },
        { email: { contains: termo, mode: 'insensitive' } },
        ...(digitos ? [{ cpf: { contains: digitos } }] : []),
      ];
    }

    const [registros, total] = await Promise.all([
      this.prisma.colaborador.findMany({
        where,
        include: INCLUDE_COLABORADOR,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.colaborador.count({ where }),
    ]);

    return {
      data: registros.map(serializarColaborador),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async obter(id: string) {
    const registro = await this.prisma.colaborador.findUnique({
      where: { id },
      include: INCLUDE_COLABORADOR,
    });
    if (!registro) {
      throw new NotFoundException('Colaborador não encontrado.');
    }
    return serializarColaborador(registro);
  }

  async criar(dto: ColaboradorDto, operadorId?: string) {
    const cpf = limparCpf(dto.cpf ?? '');
    const email = (dto.email ?? '').trim().toLowerCase();

    const existenteCpf = await this.prisma.colaborador.findUnique({
      where: { cpf },
      select: { id: true },
    });
    if (existenteCpf) {
      throw new ConflictException(
        'Já existe um colaborador cadastrado com este CPF (RN22).',
      );
    }

    const existenteEmail = await this.prisma.colaborador.findUnique({
      where: { emailCorp: email },
      select: { id: true },
    });
    if (existenteEmail) {
      throw new ConflictException(
        'Já existe um colaborador cadastrado com este e-mail.',
      );
    }

    const criado = await this.prisma.$transaction(async (tx) => {
      const cargo = await tx.cargo.upsert({
        where: {
          funcao_setor: {
            funcao: dto.cargo ?? 'Técnico de Campo',
            setor: 'Operacional',
          },
        },
        update: {},
        create: {
          funcao: dto.cargo ?? 'Técnico de Campo',
          setor: 'Operacional',
        },
      });

      let endereco = await tx.endereco.findFirst({
        where: { cep: '00000000' },
      });
      if (!endereco) {
        endereco = await tx.endereco.create({
          data: {
            cep: '00000000',
            bairro: 'Não informado',
            cidade: 'Brasília/DF',
          },
        });
      }

      const registro = await tx.colaborador.create({
        data: {
          cpf,
          nome: dto.nome ?? '',
          email,
          emailCorp: email,
          tipoContrato: mapearTipoContrato(dto.regime),
          cargoId: cargo.id,
          enderecoId: endereco.id,
          status: mapearStatusEntrada(dto.status),
          contratacao: new Date(`${dto.dataAdmissao}T00:00:00.000Z`),
          ...(dto.dadosBancarios
            ? {
                dadosBancarios: {
                  create: {
                    bancoCompe: extrairBancoCompe(dto.dadosBancarios.banco),
                    agencia: dto.dadosBancarios.agencia,
                    conta: dto.dadosBancarios.conta,
                    chavePix: dto.dadosBancarios.chavePix ?? null,
                    ativo: true,
                  },
                },
              }
            : {}),
        },
        include: INCLUDE_COLABORADOR,
      });

      // Vincula automaticamente conta de usuário com o mesmo e-mail caso ainda não possua colaboradorId
      await tx.usuario.updateMany({
        where: { email, colaboradorId: null },
        data: { colaboradorId: registro.id },
      });

      return registro;
    });

    await this.auditoria?.registrar({
      modulo: 'COLABORADORES',
      acao: 'COLABORADOR_CRIADO',
      entidade: 'Colaborador',
      entidadeId: criado.id,
      registro: `Colaborador ${criado.nome} (${criado.email})`,
      antes: null,
      depois: criado.status,
      motivo: 'Cadastro de colaborador (RF01)',
      autorId: operadorId,
    });

    return serializarColaborador(criado);
  }

  async atualizar(id: string, dto: ColaboradorDto, operadorId?: string) {
    const atual = await this.prisma.colaborador.findUnique({
      where: { id },
      include: INCLUDE_COLABORADOR,
    });
    if (!atual) {
      throw new NotFoundException('Colaborador não encontrado para edição.');
    }

    if (dto.cpf) {
      const cpf = limparCpf(dto.cpf);
      const duplicado = await this.prisma.colaborador.findFirst({
        where: { cpf, NOT: { id } },
        select: { id: true },
      });
      if (duplicado) {
        throw new ConflictException(
          'Já existe outro colaborador cadastrado com este CPF.',
        );
      }
    }

    const atualizado = await this.prisma.$transaction(async (tx) => {
      let cargoId: string | undefined;
      if (dto.cargo) {
        const cargo = await tx.cargo.upsert({
          where: {
            funcao_setor: { funcao: dto.cargo, setor: 'Operacional' },
          },
          update: {},
          create: { funcao: dto.cargo, setor: 'Operacional' },
        });
        cargoId = cargo.id;
      }

      if (dto.dadosBancarios) {
        await tx.dadosBancarios.updateMany({
          where: { colaboradorId: id, ativo: true },
          data: { ativo: false },
        });
        await tx.dadosBancarios.create({
          data: {
            colaboradorId: id,
            bancoCompe: extrairBancoCompe(dto.dadosBancarios.banco),
            agencia: dto.dadosBancarios.agencia,
            conta: dto.dadosBancarios.conta,
            chavePix: dto.dadosBancarios.chavePix ?? null,
            ativo: true,
          },
        });
      }

      const email = dto.email ? dto.email.trim().toLowerCase() : undefined;
      return tx.colaborador.update({
        where: { id },
        data: {
          ...(dto.nome !== undefined ? { nome: dto.nome } : {}),
          ...(dto.cpf !== undefined ? { cpf: limparCpf(dto.cpf) } : {}),
          ...(email !== undefined ? { email, emailCorp: email } : {}),
          ...(dto.regime !== undefined
            ? { tipoContrato: mapearTipoContrato(dto.regime) }
            : {}),
          ...(cargoId ? { cargoId } : {}),
          ...(dto.status !== undefined
            ? { status: mapearStatusEntrada(dto.status) }
            : {}),
          ...(dto.dataAdmissao !== undefined
            ? { contratacao: new Date(`${dto.dataAdmissao}T00:00:00.000Z`) }
            : {}),
        },
        include: INCLUDE_COLABORADOR,
      });
    });

    await this.auditoria?.registrar({
      modulo: 'COLABORADORES',
      acao: 'COLABORADOR_ATUALIZADO',
      entidade: 'Colaborador',
      entidadeId: atualizado.id,
      registro: `Colaborador ${atualizado.nome}`,
      antes: atual.status,
      depois: atualizado.status,
      motivo: 'Atualização cadastral de colaborador (RF02)',
      autorId: operadorId,
    });

    return serializarColaborador(atualizado);
  }

  /** RF03 / RN23 — afasta ou desliga colaborador e revoga credenciais da conta vinculada. */
  async afastar(id: string, dto: AfastarColaboradorDto, operadorId?: string) {
    const atual = await this.prisma.colaborador.findUnique({
      where: { id },
      include: { ...INCLUDE_COLABORADOR, usuario: true },
    });
    if (!atual) {
      throw new NotFoundException('Colaborador não encontrado.');
    }

    const novoStatus = mapearStatusEntrada(dto.status);
    const atualizado = await this.prisma.$transaction(async (tx) => {
      const registro = await tx.colaborador.update({
        where: { id },
        data: { status: novoStatus },
        include: INCLUDE_COLABORADOR,
      });

      if (atual.usuario) {
        await tx.usuario.update({
          where: { id: atual.usuario.id },
          data: { ativo: false },
        });
        await tx.sessao.updateMany({
          where: { usuarioId: atual.usuario.id, revogadaEm: null },
          data: { revogadaEm: new Date(), refreshTokenHash: null },
        });
      }

      return registro;
    });

    await this.auditoria?.registrar({
      modulo: 'COLABORADORES',
      acao: 'COLABORADOR_AFASTADO',
      entidade: 'Colaborador',
      entidadeId: id,
      registro: `Colaborador ${atual.nome}`,
      antes: atual.status,
      depois: novoStatus,
      motivo: dto.motivo,
      autorId: operadorId,
    });

    return serializarColaborador(atualizado);
  }
}
