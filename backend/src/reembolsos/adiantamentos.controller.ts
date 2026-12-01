import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, type UsuarioAutenticado } from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsuarioDaSessao } from '../auth/usuario-autenticado.decorator.js';
import { AdiantamentosService } from './adiantamentos.service.js';
import { CriarAdiantamentoValidationPipe, type CriarAdiantamentoDto } from './dto/criar-adiantamento.dto.js';
import { LiberarAdiantamentoValidationPipe, type LiberarAdiantamentoDto } from './dto/liberar-adiantamento.dto.js';
import { DeliberarAdiantamentoValidationPipe } from './dto/deliberar-adiantamento.dto.js';
import type { DeliberarReembolsoDto } from './dto/deliberar-reembolso.dto.js';

@Controller('adiantamentos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdiantamentosController {
  constructor(private readonly service: AdiantamentosService) {}

  @Post()
  @Roles(Role.ADMIN_SISTEMA, Role.TECNICO_CAMPO)
  criar(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string },
    @Body(CriarAdiantamentoValidationPipe) dto: CriarAdiantamentoDto) {
    return this.service.criar(usuario.usuarioId, dto);
  }

  @Get('contratos-elegiveis')
  @Roles(Role.ADMIN_SISTEMA, Role.TECNICO_CAMPO)
  listarContratosElegiveis(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string }) {
    return this.service.listarContratosElegiveis(usuario.usuarioId);
  }

  @Get('meus')
  @Roles(Role.ADMIN_SISTEMA, Role.TECNICO_CAMPO)
  listarMeus(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string }) {
    return this.service.listarMeus(usuario.usuarioId);
  }

  @Get()
  @Roles(Role.ADMIN_SISTEMA, Role.ADMIN_FINANCEIRO)
  listarAdministrativo() { return this.service.listarAdministrativo(); }

  @Post(':id/liberacao')
  @Roles(Role.ADMIN_FINANCEIRO)
  liberar(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string },
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(LiberarAdiantamentoValidationPipe) dto: LiberarAdiantamentoDto) {
    return this.service.liberar(usuario.usuarioId, id, dto);
  }

  @Post(':id/deliberacao')
  @Roles(Role.ADMIN_SISTEMA, Role.ADMIN_FINANCEIRO)
  deliberar(@UsuarioDaSessao() usuario: UsuarioAutenticado & { usuarioId: string },
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(DeliberarAdiantamentoValidationPipe) dto: DeliberarReembolsoDto) {
    return this.service.deliberar(usuario.usuarioId, id, dto);
  }
}
