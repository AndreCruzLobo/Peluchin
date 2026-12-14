import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateFollowUpDto {
  @ApiProperty({
    enum: ['Pendiente', 'En buen estado', 'Requiere apoyo'],
    example: 'En buen estado',
  })
  @IsIn(['Pendiente', 'En buen estado', 'Requiere apoyo'])
  estado: 'Pendiente' | 'En buen estado' | 'Requiere apoyo';

  @ApiPropertyOptional({ example: 'Mascota adaptada, vacunas al día.' })
  @IsOptional()
  @IsString()
  nota?: string;
}
