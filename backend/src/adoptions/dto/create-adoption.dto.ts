import { ApiProperty } from '@nestjs/swagger';
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  Min,
  MinLength,
  IsString,
} from 'class-validator';

export class CreateAdoptionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  animalId: number;

  @ApiProperty({ example: 'Lucía Mendoza' })
  @IsString()
  @MinLength(2)
  usuarioNombre: string;

  @ApiProperty({ example: 'lucia@correo.bo' })
  @IsEmail()
  usuarioEmail: string;

  @ApiProperty({ example: '+591 70000000' })
  @IsString()
  @MinLength(7)
  telefono: string;

  @ApiProperty({ example: 'Sopocachi, La Paz' })
  @IsString()
  @MinLength(4)
  direccion: string;

  @ApiProperty({ example: 'Tengo espacio y tiempo para paseos diarios.' })
  @IsString()
  @MinLength(10)
  motivo: string;

  @ApiProperty({ enum: ['Sí', 'No'], example: 'No' })
  @IsIn(['Sí', 'No'])
  tieneOtrosAnimales: 'Sí' | 'No';

  @ApiProperty({ enum: ['Sí', 'No'], example: 'Sí' })
  @IsIn(['Sí', 'No'])
  tieneEspacio: 'Sí' | 'No';

  @ApiProperty({
    example: true,
    description: 'Aceptación obligatoria de verificación presencial de CI y Ley 700.',
  })
  @IsBoolean()
  @Equals(true, {
    message:
      'Debes aceptar la verificación presencial de CI y el compromiso bajo la Ley 700.',
  })
  aceptaLey700: boolean;
}
