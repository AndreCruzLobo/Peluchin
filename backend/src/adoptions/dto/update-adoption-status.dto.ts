import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UpdateAdoptionStatusDto {
  @ApiProperty({
    enum: ['Pendiente', 'Aprobada para visita', 'No aprobada', 'Cerrada'],
    example: 'Aprobada para visita',
  })
  @IsIn(['Pendiente', 'Aprobada para visita', 'No aprobada', 'Cerrada'])
  estado: 'Pendiente' | 'Aprobada para visita' | 'No aprobada' | 'Cerrada';
}
