import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { CreateUserDto } from '../../users/dto/create-user.dto.js';

export class RegisterDto extends CreateUserDto {
  @ApiProperty({
    description: 'Token de respuesta emitido por Google reCAPTCHA',
    writeOnly: true,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(4096)
  recaptchaToken: string;
}
