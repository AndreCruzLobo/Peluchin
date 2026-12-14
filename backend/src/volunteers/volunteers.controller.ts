import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CreateVolunteerDto } from './dto/create-volunteer.dto.js';
import { UpdateVolunteerStatusDto } from './dto/update-volunteer-status.dto.js';
import { VolunteersService } from './volunteers.service.js';

@ApiTags('Voluntariado')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('volunteers')
export class VolunteersController {
  constructor(private readonly volunteersService: VolunteersService) {}

  @Get('mine')
  @Roles('user')
  @ApiOperation({ summary: 'Listar las postulaciones del usuario autenticado' })
  findMine(@Req() request: AuthenticatedRequest) {
    return this.volunteersService.findMine(request.user.userId);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Listar postulaciones de voluntariado (administración)' })
  findAll() {
    return this.volunteersService.findAll();
  }

  @Post()
  @Roles('user')
  @ApiOperation({ summary: 'Enviar una postulación de voluntariado' })
  create(
    @Body() dto: CreateVolunteerDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.volunteersService.create(dto, request.user.userId);
  }

  @Patch(':id/status')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar estado de una postulación' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateVolunteerStatusDto,
  ) {
    return this.volunteersService.updateStatus(id, dto);
  }
}
