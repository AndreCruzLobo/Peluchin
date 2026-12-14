import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpdateFollowUpDto } from './dto/update-followup.dto.js';
import { FollowupsService } from './followups.service.js';

@ApiTags('Seguimientos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('followups')
export class FollowupsController {
  constructor(private readonly followupsService: FollowupsService) {}

  @Get('solicitud/:solicitudId')
  @ApiOperation({ summary: 'Listar hitos de seguimiento de una adopción' })
  findBySolicitud(
    @Param('solicitudId') solicitudId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.followupsService.findBySolicitud(
      solicitudId,
      request.user.userId,
      request.user.role === 'admin',
    );
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar estado y nota de un control post-adopción' })
  update(@Param('id') id: string, @Body() dto: UpdateFollowUpDto) {
    return this.followupsService.update(id, dto);
  }
}
