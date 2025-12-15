import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ example: '199001012020011001', description: 'NIP pegawai' })
  @IsString()
  @IsNotEmpty({ message: 'NIP wajib diisi' })
  nip: string;

  @ApiProperty({ example: 'user@pemda.go.id' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email wajib diisi' })
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password: string;

  @ApiProperty({ example: 'Ahmad Sudirman' })
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  nama: string;

  @ApiProperty({ example: 'Kepala Bidang' })
  @IsString()
  @IsNotEmpty({ message: 'Jabatan wajib diisi' })
  jabatan: string;

  @ApiProperty({ example: 'Pembina', required: false })
  @IsOptional()
  @IsString()
  pangkat?: string;

  @ApiProperty({ example: 'IV/a', required: false })
  @IsOptional()
  @IsString()
  golongan?: string;

  @ApiProperty({ enum: UserRole, example: UserRole.STAFF })
  @IsEnum(UserRole, { message: 'Role tidak valid' })
  role: UserRole;

  @ApiProperty({ description: 'ID Organisasi/OPD' })
  @IsUUID('4', { message: 'Organization ID tidak valid' })
  organizationId: string;
}
