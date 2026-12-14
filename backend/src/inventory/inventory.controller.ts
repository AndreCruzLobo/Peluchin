import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CreateMovementDto } from './dto/create-movement.dto.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { InventoryService } from './inventory.service.js';

@ApiTags('Inventario')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('products')
  @ApiOperation({ summary: 'Listar productos y alertas de stock bajo' })
  findProducts() {
    return this.inventoryService.findProducts();
  }

  @Get('movements')
  @ApiOperation({ summary: 'Consultar los últimos 200 movimientos de inventario' })
  findMovements() {
    return this.inventoryService.findMovements();
  }

  @Post('products')
  @ApiOperation({ summary: 'Registrar producto y su stock inicial' })
  createProduct(
    @Body() dto: CreateProductDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.inventoryService.createProduct(dto, request.user.userId);
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Actualizar datos y mínimo de stock de un producto' })
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.inventoryService.updateProduct(id, dto);
  }

  @Delete('products/:id')
  @ApiOperation({ summary: 'Desactivar producto sin borrar su historial' })
  softDeleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryService.softDeleteProduct(id);
  }

  @Patch('products/:id/restore')
  @ApiOperation({ summary: 'Restaurar producto desactivado' })
  restoreProduct(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryService.restoreProduct(id);
  }

  @Post('products/:id/movements')
  @ApiOperation({ summary: 'Registrar un ingreso o salida con motivo y responsable' })
  createMovement(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateMovementDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.inventoryService.createMovement(
      id,
      dto,
      request.user.userId,
    );
  }
}
