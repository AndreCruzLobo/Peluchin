import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateAnimalDto {
  @ApiProperty({ example: 'Luna' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ enum: ['Perro', 'Gato'], example: 'Perro' })
  @IsIn(['Perro', 'Gato'])
  especie: 'Perro' | 'Gato';

  @ApiProperty({ example: '2 años' })
  @IsString()
  @MinLength(1)
  edad: string;

  @ApiProperty({ enum: ['Macho', 'Hembra'], example: 'Hembra' })
  @IsIn(['Macho', 'Hembra'])
  sexo: 'Macho' | 'Hembra';

  @ApiProperty({ example: 'Dulce, curiosa y disfruta los paseos tranquilos.' })
  @IsString()
  @MinLength(5)
  descripcion: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1552053831-71594a27632d' })
  @IsUrl()
  imagen: string;

  @ApiPropertyOptional({
    enum: ['Disponible', 'En proceso', 'Adoptado'],
    default: 'Disponible',
  })
  @IsOptional()
  @IsIn(['Disponible', 'En proceso', 'Adoptado'])
  estado?: 'Disponible' | 'En proceso' | 'Adoptado';

  @ApiPropertyOptional({ example: 'La Paz', default: 'La Paz' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  ubicacion?: string;
}
