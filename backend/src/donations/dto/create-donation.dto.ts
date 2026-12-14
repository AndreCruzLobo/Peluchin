import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateDonationDto {
  @ApiProperty({ enum: ['Dinero', 'Alimento', 'Medicamentos', 'Insumos'] })
  @IsIn(['Dinero', 'Alimento', 'Medicamentos', 'Insumos'])
  tipo: 'Dinero' | 'Alimento' | 'Medicamentos' | 'Insumos';

  @ApiProperty({ example: 'Aporte para alimento de perros adultos.' })
  @IsString()
  @MinLength(5)
  descripcion: string;

  @ApiPropertyOptional({ example: 50, description: 'Monto en bolivianos, solo para donaciones de dinero.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  montoBs?: number;
}
