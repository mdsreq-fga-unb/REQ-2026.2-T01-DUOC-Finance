import { BadRequestException, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type UsuarioAutenticado } from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsuarioDaSessao } from '../auth/usuario-autenticado.decorator.js';
import { NotificacoesFinanceirasService } from './notificacoes-financeiras.service.js';

@Controller('notificacoes-financeiras')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_SISTEMA, Role.TECNICO_CAMPO, Role.GESTOR_OBRAS, Role.ADMIN_FINANCEIRO)
export class NotificacoesFinanceirasController {
  constructor(private readonly service: NotificacoesFinanceirasService) {}

  @Get()
  listar(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string }) {
    return this.service.listarNaoLidas(usuario.usuarioId);
  }

  @Post(':tipo/:id/lida')
  marcarLida(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string },
    @Param('tipo') tipo: string, @Param('id', new ParseUUIDPipe()) id: string) {
    if (tipo !== 'reembolso' && tipo !== 'adiantamento') throw new BadRequestException('Tipo de notificação inválido.');
    return this.service.marcarLida(usuario.usuarioId, tipo, id);
  }
}
