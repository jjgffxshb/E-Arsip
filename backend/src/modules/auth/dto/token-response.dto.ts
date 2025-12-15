import { ApiProperty } from '@nestjs/swagger';

export class TokenResponseDto {
  @ApiProperty({ description: 'JWT Access Token' })
  accessToken: string;

  @ApiProperty({ description: 'Refresh Token untuk memperbarui access token' })
  refreshToken: string;

  @ApiProperty({ description: 'Waktu kadaluarsa access token', example: '15m' })
  expiresIn: string;

  @ApiProperty({ description: 'Data pengguna' })
  user: {
    id: string;
    nip: string;
    email: string;
    nama: string;
    jabatan: string;
    role: string;
    organization: {
      id: string;
      kodeOpd: string;
      nama: string;
    } | null;
  };
}
