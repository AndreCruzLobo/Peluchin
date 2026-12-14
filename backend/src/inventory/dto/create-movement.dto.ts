import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsString, Min, MinLength } from 'class-validator';

export class CreateMovementDto {
  @ApiProperty({ enum: ['Ingreso', 'Salida'] })
  @IsIn(['Ingreso', 'Salida'])
  tipo: 'Ingreso' | 'Salida';

  @ApiProperty({ example: 4, minimum: 1 })
  @IsInt()
  @Min(1)
  cantidad: number;

  @ApiProperty({ example: 'Reposición semanal del albergue.' })
  @IsString()
  @MinLength(5)
  motivo: string;
}
