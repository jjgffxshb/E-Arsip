import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationDto {
  @ApiProperty({ example: '400', description: 'Kode OPD unik' })
  @IsString()
  @IsNotEmpty({ message: 'Kode OPD wajib diisi' })
  kodeOpd: string;

  @ApiProperty({ example: 'Dinas Pendidikan' })
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  nama: string;

  @ApiProperty({ example: 'DISDIK', required: false })
  @IsOptional()
  @IsString()
  singkatan?: string;

  @ApiProperty({ example: 'Jl. Pendidikan No. 10', required: false })
  @IsOptional()
  @IsString()
  alamat?: string;

  @ApiProperty({ example: '(021) 1234567', required: false })
  @IsOptional()
  @IsString()
  telepon?: string;

  @ApiProperty({ example: 'disdik@pemda.go.id', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'https://disdik.pemda.go.id', required: false })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiProperty({ description: 'ID organisasi induk', required: false })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiProperty({ example: 1, description: 'Level hierarki', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  level?: number;
}
