import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'token-recibido-por-correo' })
  @IsString()
  @MinLength(1)
  token: string;

  @ApiProperty({ example: 'NuevaSegura123!' })
  @IsString()
  @MinLength(8)
  password: string;
}
