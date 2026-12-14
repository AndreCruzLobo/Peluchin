import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Alimento para perro adulto' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 'Alimento' })
  @IsString()
  @MinLength(2)
  categoria: string;

  @ApiProperty({ example: 'kg' })
  @IsString()
  @MinLength(1)
  unidad: string;

  @ApiProperty({ example: 10, minimum: 0 })
  @IsInt()
  @Min(0)
  stockInicial: number;

  @ApiProperty({ example: 3, minimum: 0 })
  @IsInt()
  @Min(0)
  stockMinimo: number;
}
