import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  especieToPrisma,
  estadoAnimalToPrisma,
  mapAnimalResponse,
  sexoToPrisma,
} from '../common/mappers.js';
import { CreateAnimalDto } from './dto/create-animal.dto.js';
import { UpdateAnimalDto } from './dto/update-animal.dto.js';

@Injectable()
export class AnimalsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(incluirInactivos = false) {
    const animals = await this.prisma.animal.findMany({
      where: incluirInactivos ? undefined : { activo: true },
      orderBy: { id: 'asc' },
    });
    return animals.map(mapAnimalResponse);
  }

  async findOne(id: number) {
    const animal = await this.prisma.animal.findUnique({ where: { id } });
    if (!animal) {
      throw new NotFoundException('Animal no encontrado.');
    }
    return mapAnimalResponse(animal);
  }

  async create(dto: CreateAnimalDto) {
    const created = await this.prisma.animal.create({
      data: {
        nombre: dto.nombre.trim(),
        especie: especieToPrisma[dto.especie],
        edad: dto.edad.trim(),
        sexo: sexoToPrisma[dto.sexo],
        descripcion: dto.descripcion.trim(),
        imagen: dto.imagen.trim(),
        estado: dto.estado ? estadoAnimalToPrisma[dto.estado] : undefined,
        ubicacion: dto.ubicacion?.trim() || 'La Paz',
        activo: true,
      },
    });
    return mapAnimalResponse(created);
  }

  async update(id: number, dto: UpdateAnimalDto) {
    await this.findOne(id);
    const updated = await this.prisma.animal.update({
      where: { id },
      data: {
        nombre: dto.nombre?.trim(),
        especie: dto.especie ? especieToPrisma[dto.especie] : undefined,
        edad: dto.edad?.trim(),
        sexo: dto.sexo ? sexoToPrisma[dto.sexo] : undefined,
        descripcion: dto.descripcion?.trim(),
        imagen: dto.imagen?.trim(),
        estado: dto.estado ? estadoAnimalToPrisma[dto.estado] : undefined,
        ubicacion: dto.ubicacion?.trim(),
        activo: dto.activo,
      },
    });
    return mapAnimalResponse(updated);
  }

  async softDelete(id: number) {
    await this.findOne(id);
    const updated = await this.prisma.animal.update({
      where: { id },
      data: { activo: false },
    });
    return mapAnimalResponse(updated);
  }

  async restore(id: number) {
    await this.findOne(id);
    const updated = await this.prisma.animal.update({
      where: { id },
      data: { activo: true },
    });
    return mapAnimalResponse(updated);
  }
}
