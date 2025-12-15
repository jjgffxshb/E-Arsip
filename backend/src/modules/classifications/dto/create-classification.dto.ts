import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { NasibAkhirArsip } from '@prisma/client';

export class CreateClassificationDto {
  @ApiProperty({ example: '400.1', description: 'Kode klasifikasi sesuai Permendagri 83/2022' })
  @IsString()
  @IsNotEmpty({ message: 'Kode wajib diisi' })
  kode: string;

  @ApiProperty({ example: 'Pendidikan' })
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  nama: string;

  @ApiProperty({ example: 'Arsip terkait urusan pendidikan', required: false })
  @IsOptional()
  @IsString()
  deskripsi?: string;

  @ApiProperty({ description: 'ID klasifikasi induk', required: false })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiProperty({ example: 2, description: 'Retensi aktif dalam tahun' })
  @IsOptional()
  @IsInt()
  @Min(0)
  retensiAktif?: number;

  @ApiProperty({ example: 5, description: 'Retensi inaktif dalam tahun' })
  @IsOptional()
  @IsInt()
  @Min(0)
  retensiInaktif?: number;

  @ApiProperty({ enum: NasibAkhirArsip, example: NasibAkhirArsip.MUSNAH })
  @IsOptional()
  @IsEnum(NasibAkhirArsip)
  nasibAkhir?: NasibAkhirArsip;
}
