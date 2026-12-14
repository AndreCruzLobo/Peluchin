import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateVolunteerDto {
  @ApiProperty({ example: 'Sábados por la mañana' })
  @IsString()
  @MinLength(3)
  disponibilidad: string;

  @ApiProperty({ example: 'Puedo ayudar en paseos y limpieza del albergue.' })
  @IsString()
  @MinLength(10)
  motivacion: string;
}
