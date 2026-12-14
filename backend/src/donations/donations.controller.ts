import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CreateDonationDto } from './dto/create-donation.dto.js';
import { UpdateDonationStatusDto } from './dto/update-donation-status.dto.js';
import { DonationsService } from './donations.service.js';

@ApiTags('Donaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('donations')
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Get('mine')
  @Roles('user')
  @ApiOperation({ summary: 'Listar las donaciones registradas por el usuario' })
  findMine(@Req() request: AuthenticatedRequest) {
    return this.donationsService.findMine(request.user.userId);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Listar donaciones recibidas o pendientes' })
  findAll() {
    return this.donationsService.findAll();
  }

  @Post()
  @Roles('user')
  @ApiOperation({ summary: 'Registrar una intención de donación sin pasarela de pago' })
  create(
    @Body() dto: CreateDonationDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.donationsService.create(dto, request.user.userId);
  }

  @Patch(':id/status')
  @Roles('admin')
  @ApiOperation({ summary: 'Marcar una donación pendiente como recibida o cancelada' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateDonationStatusDto,
  ) {
    return this.donationsService.updateStatus(id, dto);
  }
}
