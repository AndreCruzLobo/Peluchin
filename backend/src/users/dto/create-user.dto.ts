import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Lucía' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 'Mendoza' })
  @IsString()
  @MinLength(2)
  apellido: string;

  @ApiProperty({ example: 'lucia@correo.bo' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: 'lucia.mendoza' })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({ example: '+591 70000000' })
  @IsString()
  @MinLength(7)
  telefono: string;

  @ApiProperty({ example: 'Segura123!' })
  @IsString()
  @MinLength(6)
  password: string;
}
