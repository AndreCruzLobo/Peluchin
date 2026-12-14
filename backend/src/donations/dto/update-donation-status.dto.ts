import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UpdateDonationStatusDto {
  @ApiProperty({ enum: ['Recibida', 'Cancelada'] })
  @IsIn(['Recibida', 'Cancelada'])
  estado: 'Recibida' | 'Cancelada';
}
