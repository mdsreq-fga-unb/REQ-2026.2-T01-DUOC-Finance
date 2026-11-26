import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, type UsuarioAutenticado } from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsuarioDaSessao } from '../auth/usuario-autenticado.decorator.js';
import {
  AtualizarComissaoPipe,
  CriarVigenciaPipe,
  DecidirDiariasPipe,
  PeriodoPipe,
  type AtualizarComissaoDto,
  type CriarVigenciaDiariaDto,
  type DecidirDiariasDto,
} from './dto/fechamento.dto.js';
import type { PeriodoQuinzenal } from './periodo-quinzenal.util.js';
import { DiariasService } from './diarias.service.js';

type Sessao = UsuarioAutenticado & { usuarioId: string };

/** CAR-03 · RF27 e aprovação de diárias — exclusivo do ADMIN_FINANCEIRO */
@Controller('diarias')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_FINANCEIRO)
export class DiariasController {
  constructor(private readonly service: DiariasService) {}

  /** RF27 — histórico de vigências por categoria */
  @Get('tabela')
  listarTabela() {
    return this.service.listarTabela();
  }

  /** RF27 — nova vigência (encerra a vigência aberta anterior da categoria) */
  @Post('tabela')
  criarVigencia(
    @UsuarioDaSessao() usuario: Sessao,
    @Body(CriarVigenciaPipe) dto: CriarVigenciaDiariaDto,
  ) {
    return this.service.criarVigencia(usuario.usuarioId, dto);
  }

  /** RN31 — percentuais de comissão pactuados por contrato */
  @Get('comissoes')
  listarComissoes() {
    return this.service.listarComissoes();
  }

  @Patch('comissoes/:contratoId')
  atualizarComissao(
    @UsuarioDaSessao() usuario: Sessao,
    @Param('contratoId', new ParseUUIDPipe()) contratoId: string,
    @Body(AtualizarComissaoPipe) dto: AtualizarComissaoDto,
  ) {
    return this.service.atualizarComissao(usuario.usuarioId, contratoId, dto);
  }

  /** RVTs homologados da quinzena com a decisão de diária de cada um */
  @Get('aprovacao')
  listarParaAprovacao(@Query(PeriodoPipe) periodo: PeriodoQuinzenal) {
    return this.service.listarParaAprovacao(periodo);
  }

  /** Aprova (categoria vigente, RN25) ou glosa (justificativa) em lote */
  @Post('decisoes')
  decidir(
    @UsuarioDaSessao() usuario: Sessao,
    @Body(DecidirDiariasPipe) dto: DecidirDiariasDto,
  ) {
    return this.service.decidir(
      { usuarioId: usuario.usuarioId, colaboradorId: usuario.colaboradorId || undefined },
      dto,
    );
  }
}
