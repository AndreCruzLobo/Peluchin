import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InventoryMovementType } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMovementDto } from './dto/create-movement.dto.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

function mapProduct(product: {
  id: number;
  nombre: string;
  categoria: string;
  unidad: string;
  stock: number;
  stockMinimo: number;
  activo: boolean;
}) {
  return {
    id: product.id,
    nombre: product.nombre,
    categoria: product.categoria,
    unidad: product.unidad,
    stock: product.stock,
    stockMinimo: product.stockMinimo,
    activo: product.activo,
    bajoStock: product.stock <= product.stockMinimo,
  };
}

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async findProducts() {
    const products = await this.prisma.inventoryProduct.findMany({
      orderBy: { nombre: 'asc' },
    });
    return products.map(mapProduct);
  }

  async findMovements() {
    const movements = await this.prisma.inventoryMovement.findMany({
      include: {
        product: { select: { nombre: true, unidad: true } },
        createdBy: { select: { nombre: true, apellido: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return movements.map((movement) => ({
      id: movement.id,
      productoId: movement.productId,
      producto: movement.product.nombre,
      unidad: movement.product.unidad,
      tipo: movement.type === InventoryMovementType.ENTRY ? 'Ingreso' : 'Salida',
      cantidad: movement.quantity,
      motivo: movement.reason,
      registradoPor: `${movement.createdBy.nombre} ${movement.createdBy.apellido}`.trim(),
      fecha: movement.createdAt.toISOString(),
    }));
  }

  async createProduct(dto: CreateProductDto, userId: string) {
    const product = await this.prisma.$transaction(async (tx) => {
      const created = await tx.inventoryProduct.create({
        data: {
          nombre: dto.nombre.trim(),
          categoria: dto.categoria.trim(),
          unidad: dto.unidad.trim(),
          stock: dto.stockInicial,
          stockMinimo: dto.stockMinimo,
        },
      });

      if (dto.stockInicial > 0) {
        await tx.inventoryMovement.create({
          data: {
            productId: created.id,
            createdById: userId,
            type: InventoryMovementType.ENTRY,
            quantity: dto.stockInicial,
            reason: 'Stock inicial',
          },
        });
      }
      return created;
    });
    return mapProduct(product);
  }

  async updateProduct(id: number, dto: UpdateProductDto) {
    await this.findProduct(id);
    const updated = await this.prisma.inventoryProduct.update({
      where: { id },
      data: {
        nombre: dto.nombre?.trim(),
        categoria: dto.categoria?.trim(),
        unidad: dto.unidad?.trim(),
        stockMinimo: dto.stockMinimo,
      },
    });
    return mapProduct(updated);
  }

  async softDeleteProduct(id: number) {
    await this.findProduct(id);
    const updated = await this.prisma.inventoryProduct.update({
      where: { id },
      data: { activo: false },
    });
    return mapProduct(updated);
  }

  async restoreProduct(id: number) {
    await this.findProduct(id);
    const updated = await this.prisma.inventoryProduct.update({
      where: { id },
      data: { activo: true },
    });
    return mapProduct(updated);
  }

  async createMovement(
    id: number,
    dto: CreateMovementDto,
    userId: string,
  ) {
    const type =
      dto.tipo === 'Ingreso'
        ? InventoryMovementType.ENTRY
        : InventoryMovementType.EXIT;

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.inventoryProduct.findUnique({ where: { id } });
      if (!existing) {
        throw new NotFoundException('Producto de inventario no encontrado.');
      }
      if (!existing.activo) {
        throw new BadRequestException('No puedes registrar movimientos en un producto inactivo.');
      }

      const updatedCount = await tx.inventoryProduct.updateMany({
        where: {
          id,
          activo: true,
          ...(type === InventoryMovementType.EXIT
            ? { stock: { gte: dto.cantidad } }
            : {}),
        },
        data: {
          stock: {
            [type === InventoryMovementType.ENTRY ? 'increment' : 'decrement']:
              dto.cantidad,
          },
        },
      });
      if (updatedCount.count !== 1) {
        throw new BadRequestException('El stock no alcanza para registrar esta salida.');
      }

      const movement = await tx.inventoryMovement.create({
        data: {
          productId: id,
          createdById: userId,
          type,
          quantity: dto.cantidad,
          reason: dto.motivo.trim(),
        },
        include: {
          product: { select: { nombre: true, unidad: true } },
          createdBy: { select: { nombre: true, apellido: true } },
        },
      });
      return {
        id: movement.id,
        productoId: movement.productId,
        producto: movement.product.nombre,
        unidad: movement.product.unidad,
        tipo: movement.type === InventoryMovementType.ENTRY ? 'Ingreso' : 'Salida',
        cantidad: movement.quantity,
        motivo: movement.reason,
        registradoPor: `${movement.createdBy.nombre} ${movement.createdBy.apellido}`.trim(),
        fecha: movement.createdAt.toISOString(),
      };
    });
  }

  private async findProduct(id: number) {
    const product = await this.prisma.inventoryProduct.findUnique({
      where: { id },
    });
    if (!product) {
      throw new NotFoundException('Producto de inventario no encontrado.');
    }
    return product;
  }
}
