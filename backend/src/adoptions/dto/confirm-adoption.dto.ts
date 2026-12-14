import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Equals, IsBoolean, IsOptional, IsString } from 'class-validator';

export class ConfirmAdoptionDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  @Equals(true, { message: 'Debes confirmar la verificación presencial del CI.' })
  verificacionCI: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  @Equals(true, {
    message: 'Debes confirmar la firma del compromiso físico bajo la Ley 700.',
  })
  compromisoFisicoFirmado: boolean;

  @ApiPropertyOptional({ example: 'Entrevista favorable en el albergue, presentó CI.' })
  @IsOptional()
  @IsString()
  observacionVisita?: string;
}
