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
import {
  JwtAuthGuard,
  type UsuarioAutenticado as Usuario,
} from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UsuarioDaSessao } from '../auth/usuario-autenticado.decorator.js';
import { ColaboradoresService } from './colaboradores.service.js';
import {
  AfastarColaboradorValidationPipe,
  ColaboradorValidationPipe,
  type AfastarColaboradorDto,
  type ColaboradorDto,
} from './dto/colaborador.dto.js';

@Controller('colaboradores')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_SISTEMA, Role.ADMIN_FINANCEIRO)
export class ColaboradoresController {
  constructor(private readonly service: ColaboradoresService) {}

  @Get()
  listar(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('regime') regime?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listar({
      search,
      status,
      regime,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get(':id')
  obter(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.obter(id);
  }

  @Post()
  criar(
    @UsuarioDaSessao() usuario: Usuario & { usuarioId: string },
    @Body(new ColaboradorValidationPipe(false)) dto: ColaboradorDto,
  ) {
    return this.service.criar(dto, usuario.usuarioId);
  }

  @Patch(':id')
  atualizar(
    @UsuarioDaSessao() usuario: Usuario & { usuarioId: string },
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ColaboradorValidationPipe(true)) dto: ColaboradorDto,
  ) {
    return this.service.atualizar(id, dto, usuario.usuarioId);
  }

  @Patch(':id/afastamento')
  afastar(
    @UsuarioDaSessao() usuario: Usuario & { usuarioId: string },
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new AfastarColaboradorValidationPipe()) dto: AfastarColaboradorDto,
  ) {
    return this.service.afastar(id, dto, usuario.usuarioId);
  }
}
