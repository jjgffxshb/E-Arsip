import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  JenisNaskah,
  TingkatUrgensi,
  TingkatKeamanan,
  SifatSurat,
} from '@prisma/client';

export class CreateDocumentDto {
  @ApiProperty({
    enum: JenisNaskah,
    example: JenisNaskah.SURAT_DINAS,
    description: 'Jenis naskah dinas sesuai Permendagri 1/2023',
  })
  @IsEnum(JenisNaskah, { message: 'Jenis naskah tidak valid' })
  jenisNaskah: JenisNaskah;

  @ApiProperty({ example: 'Permohonan Data Pegawai' })
  @IsString()
  @IsNotEmpty({ message: 'Perihal wajib diisi' })
  perihal: string;

  @ApiProperty({ example: '2024-01-15' })
  @IsDateString()
  @IsNotEmpty({ message: 'Tanggal surat wajib diisi' })
  tanggalSurat: string;

  @ApiProperty({
    enum: TingkatUrgensi,
    example: TingkatUrgensi.BIASA,
    required: false,
  })
  @IsOptional()
  @IsEnum(TingkatUrgensi)
  tingkatUrgensi?: TingkatUrgensi;

  @ApiProperty({
    enum: TingkatKeamanan,
    example: TingkatKeamanan.BIASA,
    description: 'Tingkat keamanan sesuai Pasal 21-22',
    required: false,
  })
  @IsOptional()
  @IsEnum(TingkatKeamanan)
  tingkatKeamanan?: TingkatKeamanan;

  @ApiProperty({
    enum: SifatSurat,
    example: SifatSurat.EKSTERNAL,
    required: false,
  })
  @IsOptional()
  @IsEnum(SifatSurat)
  sifatSurat?: SifatSurat;

  @ApiProperty({ description: 'ID klasifikasi arsip (Permendagri 83/2022)' })
  @IsUUID('4', { message: 'Classification ID tidak valid' })
  classificationId: string;

  @ApiProperty({ example: 'Kepala Dinas Kesehatan Kab. XYZ', required: false })
  @IsOptional()
  @IsString()
  tujuan?: string;

  @ApiProperty({
    example: ['Sekretaris Daerah', 'Arsip'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tembusan?: string[];

  @ApiProperty({
    example: 'Dengan hormat, bersama ini kami sampaikan...',
    required: false,
  })
  @IsOptional()
  @IsString()
  isiSurat?: string;
}
