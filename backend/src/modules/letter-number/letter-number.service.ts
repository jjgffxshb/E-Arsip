import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LetterNumberService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generate nomor surat sesuai format Permendagri 1/2023
   * Format: [Kode OPD]/[Nomor Urut]/[Kode Klasifikasi]/[Bulan Romawi]/[Tahun]
   * Contoh: 400/125/400.1/III/2024
   */
  async generateNumber(
    organizationId: string,
    classificationCode: string,
  ): Promise<string> {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    // Get organization code
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { kodeOpd: true },
    });

    if (!organization) {
      throw new Error('Organisasi tidak ditemukan');
    }

    // Get or create letter number counter for this organization and year
    const letterNumber = await this.prisma.letterNumber.upsert({
      where: {
        organizationId_tahun: {
          organizationId,
          tahun: currentYear,
        },
      },
      create: {
        organizationId,
        tahun: currentYear,
        nomorTerakhir: 1,
      },
      update: {
        nomorTerakhir: { increment: 1 },
      },
    });

    // Convert month to Roman numerals
    const romanMonth = this.toRoman(currentMonth);

    // Format: [Kode OPD]/[Nomor Urut]/[Kode Klasifikasi]/[Bulan]/[Tahun]
    const formattedNumber = `${organization.kodeOpd}/${letterNumber.nomorTerakhir}/${classificationCode}/${romanMonth}/${currentYear}`;

    return formattedNumber;
  }

  /**
   * Reserve a letter number for priority/urgent letters
   */
  async reserveNumber(
    organizationId: string,
    count: number = 1,
  ): Promise<{ start: number; end: number }> {
    const currentYear = new Date().getFullYear();

    const letterNumber = await this.prisma.letterNumber.upsert({
      where: {
        organizationId_tahun: {
          organizationId,
          tahun: currentYear,
        },
      },
      create: {
        organizationId,
        tahun: currentYear,
        nomorTerakhir: count,
      },
      update: {
        nomorTerakhir: { increment: count },
      },
    });

    return {
      start: letterNumber.nomorTerakhir - count + 1,
      end: letterNumber.nomorTerakhir,
    };
  }

  /**
   * Get current counter for an organization
   */
  async getCurrentCounter(organizationId: string): Promise<number> {
    const currentYear = new Date().getFullYear();

    const letterNumber = await this.prisma.letterNumber.findUnique({
      where: {
        organizationId_tahun: {
          organizationId,
          tahun: currentYear,
        },
      },
    });

    return letterNumber?.nomorTerakhir || 0;
  }

  /**
   * Convert number to Roman numerals
   */
  private toRoman(num: number): string {
    const romanNumerals: [number, string][] = [
      [10, 'X'],
      [9, 'IX'],
      [5, 'V'],
      [4, 'IV'],
      [1, 'I'],
    ];

    let result = '';
    for (const [value, symbol] of romanNumerals) {
      while (num >= value) {
        result += symbol;
        num -= value;
      }
    }
    return result;
  }

  /**
   * Parse letter number to extract components
   */
  parseLetterNumber(letterNumber: string): {
    kodeOpd: string;
    nomorUrut: number;
    kodeKlasifikasi: string;
    bulan: string;
    tahun: number;
  } | null {
    const parts = letterNumber.split('/');
    if (parts.length !== 5) return null;

    return {
      kodeOpd: parts[0],
      nomorUrut: parseInt(parts[1], 10),
      kodeKlasifikasi: parts[2],
      bulan: parts[3],
      tahun: parseInt(parts[4], 10),
    };
  }
}
