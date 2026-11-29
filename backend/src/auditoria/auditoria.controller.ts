import { Controller, Get, Query, StreamableFile, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AuditoriaService } from './auditoria.service.js';

/** CAR-08 (RF15 / RF16) — consulta e exportação somente leitura da trilha de auditoria. */
@Controller('auditoria')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN_SISTEMA, Role.ADMIN_FINANCEIRO)
export class AuditoriaController {
  constructor(private readonly service: AuditoriaService) {}

  @Get()
  listar(
    @Query('busca') busca?: string,
    @Query('modulo') modulo?: string,
    @Query('inicio') inicio?: string,
    @Query('fim') fim?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listar({
      busca,
      modulo,
      inicio,
      fim,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get('exportar')
  async exportar(
    @Query('formato') formato = 'csv',
    @Query('busca') busca?: string,
    @Query('modulo') modulo?: string,
    @Query('inicio') inicio?: string,
    @Query('fim') fim?: string,
  ): Promise<StreamableFile> {
    const arquivo = await this.service.exportar(
      { busca, modulo, inicio, fim },
      formato,
    );
    return new StreamableFile(Buffer.from(arquivo.conteudo, 'utf8'), {
      type: arquivo.mimeType,
      disposition: `attachment; filename="${arquivo.nomeArquivo}"`,
    });
  }
}
