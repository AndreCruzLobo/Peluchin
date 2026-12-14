import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MinLength } from 'class-validator';

export class ReportProblemDto {
  @ApiProperty({
    enum: ['Apoyo o consulta', 'Devolución segura'],
    example: 'Apoyo o consulta',
  })
  @IsIn(['Apoyo o consulta', 'Devolución segura'])
  tipo: 'Apoyo o consulta' | 'Devolución segura';

  @ApiProperty({ example: 'Necesito orientación sobre alimentación o cuidado.' })
  @IsString()
  @MinLength(5)
  motivo: string;
}
