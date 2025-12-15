import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDispositionDto {
  @ApiProperty({ description: 'ID dokumen yang didisposisikan' })
  @IsUUID('4', { message: 'Document ID tidak valid' })
  documentId: string;

  @ApiProperty({ description: 'ID user tujuan disposisi' })
  @IsUUID('4', { message: 'To User ID tidak valid' })
  toUserId: string;

  @ApiProperty({ example: 'Mohon ditindaklanjuti sesuai ketentuan yang berlaku' })
  @IsString()
  @IsNotEmpty({ message: 'Instruksi wajib diisi' })
  instruksi: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  catatan?: string;

  @ApiProperty({ example: '2024-01-20', required: false })
  @IsOptional()
  @IsDateString()
  deadline?: string;

  @ApiProperty({ description: 'ID disposisi induk (untuk disposisi bertingkat)', required: false })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
