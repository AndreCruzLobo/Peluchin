import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'lucia@correo.bo' })
  @IsString()
  @MinLength(1)
  identifier: string;

  @ApiProperty({ example: 'Segura123!' })
  @IsString()
  @MinLength(1)
  password: string;

  @ApiProperty({ description: 'Token de respuesta emitido por Google reCAPTCHA', writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(4096)
  recaptchaToken: string;
}
