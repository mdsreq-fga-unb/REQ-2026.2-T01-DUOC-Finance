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
  ConfirmarPresencasPipe,
  PeriodoPipe,
  ValoresCargoPipe,
  type AtualizarValoresCargoDto,
  type ConfirmarPresencasDto,
} from './dto/fechamento.dto.js';
import type { PeriodoQuinzenal } from './periodo-quinzenal.util.js';
import { DiariasService } from './diarias.service.js';

type Sessao = UsuarioAutenticado & { usuarioId: string };

/** CAR-03 · Valores por cargo e presença da quinzena — exclusivo do ADMIN_FINANCEIRO */
@Controller('diarias')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_FINANCEIRO)
export class DiariasController {
  constructor(private readonly service: DiariasService) {}

  /** valor_diaria (diarista/PJ) e valor_dia_mes (CLT) de cada cargo */
  @Get('cargos')
  listarCargos() {
    return this.service.listarCargos();
  }

  @Patch('cargos/:cargoId')
  atualizarValoresCargo(
    @UsuarioDaSessao() usuario: Sessao,
    @Param('cargoId', new ParseUUIDPipe()) cargoId: string,
    @Body(ValoresCargoPipe) dto: AtualizarValoresCargoDto,
  ) {
    return this.service.atualizarValoresCargo(usuario.usuarioId, cargoId, dto);
  }

  /** Presença sugerida pelos RVTs homologados e a confirmada, por colaborador */
  @Get('aprovacao')
  listarPresencas(@Query(PeriodoPipe) periodo: PeriodoQuinzenal) {
    return this.service.listarPresencas(periodo);
  }

  /** Confirma a presença sugerida ou a corrige com justificativa, em lote */
  @Post('presencas')
  confirmarPresencas(
    @UsuarioDaSessao() usuario: Sessao,
    @Body(ConfirmarPresencasPipe) dto: ConfirmarPresencasDto,
  ) {
    return this.service.confirmarPresencas(
      { usuarioId: usuario.usuarioId, colaboradorId: usuario.colaboradorId || undefined },
      dto,
    );
  }
}
