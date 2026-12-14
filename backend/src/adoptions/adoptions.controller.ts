import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdoptionsService } from './adoptions.service.js';
import { ConfirmAdoptionDto } from './dto/confirm-adoption.dto.js';
import { CreateAdoptionDto } from './dto/create-adoption.dto.js';
import { ReportProblemDto } from './dto/report-problem.dto.js';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto.js';

@ApiTags('Adopciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('adoptions')
export class AdoptionsController {
  constructor(private readonly adoptionsService: AdoptionsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar solicitudes de adopción (opcionalmente por usuario)' })
  @ApiQuery({ name: 'usuarioId', required: false, type: String })
  findAll(
    @Query('usuarioId') usuarioId: string | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adoptionsService.findAll(
      request.user.role === 'admin' ? usuarioId : request.user.userId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de una solicitud de adopción' })
  async findOne(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const solicitud = await this.adoptionsService.findOne(id);
    if (
      request.user.role !== 'admin' &&
      solicitud.usuarioId !== request.user.userId
    ) {
      throw new ForbiddenException('No tienes acceso a esta solicitud.');
    }
    return solicitud;
  }

  @Post()
  @ApiOperation({ summary: 'Crear solicitud de adopción (exige aceptación Ley 700)' })
  @Roles('user')
  create(
    @Body() dto: CreateAdoptionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adoptionsService.create(dto, request.user.userId);
  }

  @Patch(':id/status')
  @Roles('admin')
  @ApiOperation({ summary: 'Cambiar estado de revisión de la solicitud' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateAdoptionStatusDto) {
    return this.adoptionsService.updateStatus(id, dto);
  }

  @Post(':id/confirm')
  @Roles('admin')
  @ApiOperation({
    summary:
      'Confirmar adopción presencial (verifica CI, compromiso Ley 700, crea seguimientos y cierra postulaciones abiertas)',
  })
  confirmAdoption(
    @Param('id') id: string,
    @Body() dto: ConfirmAdoptionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adoptionsService.confirmAdoption(id, dto, request.user.email);
  }

  @Post(':id/report')
  @ApiOperation({ summary: 'Reportar problema o solicitar devolución segura' })
  reportProblem(
    @Param('id') id: string,
    @Body() dto: ReportProblemDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adoptionsService.reportProblem(id, dto, request.user.userId);
  }

  @Patch(':id/report/attend')
  @Roles('admin')
  @ApiOperation({ summary: 'Marcar aviso/reporte de adopción como atendido' })
  markReportAttended(@Param('id') id: string) {
    return this.adoptionsService.markReportAttended(id);
  }
}
