import { Module } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { DiariasController } from './diarias.controller.js';
import { DiariasService } from './diarias.service.js';
import { FechamentoController } from './fechamento.controller.js';
import { FechamentoService } from './fechamento.service.js';

/** CAR-03 · Fechamento de diárias e comissões (RF05, RF06, RF21, RF27) */
@Module({
  controllers: [DiariasController, FechamentoController],
  providers: [DiariasService, FechamentoService, JwtAuthGuard, RolesGuard],
})
export class FechamentoModule {}
