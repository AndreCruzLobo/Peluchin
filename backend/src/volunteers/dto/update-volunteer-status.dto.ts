import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UpdateVolunteerStatusDto {
  @ApiProperty({ enum: ['Aceptada', 'No aprobada', 'Cerrada'] })
  @IsIn(['Aceptada', 'No aprobada', 'Cerrada'])
  estado: 'Aceptada' | 'No aprobada' | 'Cerrada';
}
