import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'lucia@correo.bo' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Token de respuesta emitido por Google reCAPTCHA', writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(4096)
  recaptchaToken: string;
}
