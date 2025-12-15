import { PartialType } from '@nestjs/swagger';
import { CreateClassificationDto } from './create-classification.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateClassificationDto extends PartialType(CreateClassificationDto) {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
