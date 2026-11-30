import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type UsuarioAutenticado } from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsuarioDaSessao } from '../auth/usuario-autenticado.decorator.js';
import { VincularAdiantamentoPipe, type VincularAdiantamentoDto } from './dto/vincular-adiantamento.dto.js';
import { PrestacaoAdiantamentoService } from './prestacao-adiantamento.service.js';

@Controller('prestacao-adiantamentos')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_FINANCEIRO)
export class PrestacaoAdiantamentoController {
  constructor(private readonly service: PrestacaoAdiantamentoService) {}

  @Get(':reembolsoId')
  consultar(@Param('reembolsoId', new ParseUUIDPipe()) id: string) {
    return this.service.consultar(id);
  }

  @Post(':reembolsoId')
  vincular(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string },
    @Param('reembolsoId', new ParseUUIDPipe()) id: string,
    @Body(VincularAdiantamentoPipe) dto: VincularAdiantamentoDto) {
    return this.service.vincular(usuario.usuarioId, id, dto);
  }
}
