import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AnimalsService } from './animals.service.js';
import { CreateAnimalDto } from './dto/create-animal.dto.js';
import { UpdateAnimalDto } from './dto/update-animal.dto.js';

@ApiTags('Animales')
@Controller('animals')
export class AnimalsController {
  constructor(private readonly animalsService: AnimalsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar animales activos del catálogo público' })
  findAll() {
    return this.animalsService.findAll();
  }

  @Get('admin/all')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Listar todos los animales, incluidos los inactivos' })
  findAllForAdmin() {
    return this.animalsService.findAll(true);
  }

  @Get('admin/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener cualquier animal por ID (solo administración)' })
  findOneForAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.animalsService.findOne(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un animal por ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const animal = await this.animalsService.findOne(id);
    if (!animal.activo) {
      throw new NotFoundException('Animal no encontrado.');
    }
    return animal;
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Registrar nuevo animal en el albergue' })
  create(@Body() dto: CreateAnimalDto) {
    return this.animalsService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar datos de un animal' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAnimalDto) {
    return this.animalsService.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Desactivar animal (eliminación lógica)' })
  softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.animalsService.softDelete(id);
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Restaurar animal desactivado' })
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.animalsService.restore(id);
  }
}
