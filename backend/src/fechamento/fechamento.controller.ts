import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, type UsuarioAutenticado } from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsuarioDaSessao } from '../auth/usuario-autenticado.decorator.js';
import {
  EstornarPipe,
  HomologarPipe,
  LancarComissaoPipe,
  PeriodoPipe,
  type EstornarFechamentoDto,
  type HomologarFechamentoDto,
  type LancarComissaoDto,
} from './dto/fechamento.dto.js';
import { FechamentoService } from './fechamento.service.js';
import type { PeriodoQuinzenal } from './periodo-quinzenal.util.js';

type Sessao = UsuarioAutenticado & { usuarioId: string };

/** CAR-03 · RF05 / RF06 / RF21 e comissões — exclusivo do ADMIN_FINANCEIRO */
@Controller('fechamentos')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_FINANCEIRO)
export class FechamentoController {
  constructor(private readonly service: FechamentoService) {}

  @Get()
  listar() {
    return this.service.listar();
  }

  /** Painel da quinzena (?ano=&mes=&quinzena=) */
  @Get('quinzena')
  consultarQuinzena(@Query(PeriodoPipe) periodo: PeriodoQuinzenal) {
    return this.service.consultarQuinzena(periodo);
  }

  /** Comissão livre do colaborador na quinzena (valor decidido pelo chefe) */
  @Put('comissoes')
  lancarComissao(
    @UsuarioDaSessao() usuario: Sessao,
    @Body(LancarComissaoPipe) dto: LancarComissaoDto,
  ) {
    return this.service.lancarComissao(
      { usuarioId: usuario.usuarioId, colaboradorId: usuario.colaboradorId || undefined },
      dto,
    );
  }

  @Get(':id')
  detalhar(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.detalhar(id);
  }

  /** RF05 — gera ou atualiza a prévia da quinzena */
  @Post('previa')
  gerarPrevia(
    @UsuarioDaSessao() usuario: Sessao,
    @Body(PeriodoPipe) periodo: PeriodoQuinzenal,
  ) {
    return this.service.gerarPrevia(usuario.usuarioId, periodo);
  }

  /** RF06 — homologa a prévia conferida (hashItens) e trava o período */
  @Post(':id/homologacao')
  homologar(
    @UsuarioDaSessao() usuario: Sessao,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(HomologarPipe) dto: HomologarFechamentoDto,
  ) {
    return this.service.homologar(usuario.usuarioId, id, dto);
  }

  /** RF21 — estorno com justificativa obrigatória (mín. 15 caracteres) */
  @Post(':id/estorno')
  estornar(
    @UsuarioDaSessao() usuario: Sessao,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(EstornarPipe) dto: EstornarFechamentoDto,
  ) {
    return this.service.estornar(usuario.usuarioId, id, dto);
  }
}
