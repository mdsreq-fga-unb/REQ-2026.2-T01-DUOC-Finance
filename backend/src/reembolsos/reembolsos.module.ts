import { Module } from '@nestjs/common';
import { NotificacoesFinanceirasController } from './notificacoes-financeiras.controller.js';
import { NotificacoesFinanceirasService } from './notificacoes-financeiras.service.js';
import { AdiantamentosController } from './adiantamentos.controller.js';
import { AdiantamentosService } from './adiantamentos.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ComprovanteStorageService } from './comprovante-storage.service.js';
import { ReembolsosController } from './reembolsos.controller.js';
import { ReembolsosService } from './reembolsos.service.js';

/** CAR-04 · Prestação de Contas / RF07 */
@Module({
  controllers: [ReembolsosController, AdiantamentosController, NotificacoesFinanceirasController],
  providers: [NotificacoesFinanceirasService, AdiantamentosService, ReembolsosService, ComprovanteStorageService, JwtAuthGuard, RolesGuard],
})
export class ReembolsosModule {}
