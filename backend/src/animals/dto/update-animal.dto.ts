import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class UpdateAnimalDto {
  @ApiPropertyOptional({ example: 'Luna' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  nombre?: string;

  @ApiPropertyOptional({ enum: ['Perro', 'Gato'] })
  @IsOptional()
  @IsIn(['Perro', 'Gato'])
  especie?: 'Perro' | 'Gato';

  @ApiPropertyOptional({ example: '2 años' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  edad?: string;

  @ApiPropertyOptional({ enum: ['Macho', 'Hembra'] })
  @IsOptional()
  @IsIn(['Macho', 'Hembra'])
  sexo?: 'Macho' | 'Hembra';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(5)
  descripcion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  imagen?: string;

  @ApiPropertyOptional({ enum: ['Disponible', 'En proceso', 'Adoptado'] })
  @IsOptional()
  @IsIn(['Disponible', 'En proceso', 'Adoptado'])
  estado?: 'Disponible' | 'En proceso' | 'Adoptado';

  @ApiPropertyOptional({ example: 'La Paz' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  ubicacion?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
