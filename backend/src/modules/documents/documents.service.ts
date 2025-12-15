import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LetterNumberService } from '../letter-number/letter-number.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import {
  JenisNaskah,
  KategoriNaskah,
  StatusDokumen,
  TingkatKeamanan,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private letterNumberService: LetterNumberService,
  ) {}

  private getKategoriFromJenis(jenis: JenisNaskah): KategoriNaskah {
    const arahan = [
      'PERATURAN_DAERAH',
      'PERATURAN_KEPALA_DAERAH',
      'PERATURAN_BERSAMA',
      'INSTRUKSI',
      'SURAT_EDARAN',
      'SOP',
    ];
    const khusus = [
      'SURAT_KUASA',
      'BERITA_ACARA',
      'SKMT',
      'SURAT_IZIN',
      'PERJANJIAN',
      'LAPORAN',
      'TELAAHAN_STAF',
      'PENGUMUMAN',
    ];

    if (arahan.includes(jenis)) return KategoriNaskah.ARAHAN;
    if (khusus.includes(jenis)) return KategoriNaskah.KHUSUS;
    return KategoriNaskah.KORESPONDENSI;
  }

  async create(createDocumentDto: CreateDocumentDto, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const kategoriNaskah = this.getKategoriFromJenis(createDocumentDto.jenisNaskah);

    return this.prisma.document.create({
      data: {
        ...createDocumentDto,
        kategoriNaskah,
        organizationId: user.organizationId,
        creatorId: userId,
        status: StatusDokumen.DRAFT,
      },
      include: {
        classification: { select: { id: true, kode: true, nama: true } },
        organization: { select: { id: true, kodeOpd: true, nama: true } },
        creator: { select: { id: true, nip: true, nama: true, jabatan: true } },
      },
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    organizationId?: string;
    status?: StatusDokumen;
    jenisNaskah?: JenisNaskah;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    userId?: string;
    userRole?: UserRole;
  }) {
    const {
      skip = 0,
      take = 10,
      organizationId,
      status,
      jenisNaskah,
      startDate,
      endDate,
      search,
      userId,
      userRole,
    } = params;

    const where: any = { deletedAt: null };

    // Access control based on role
    if (userRole && !([UserRole.SUPER_ADMIN, UserRole.AUDITOR] as UserRole[]).includes(userRole)) {
      if (organizationId) {
        where.organizationId = organizationId;
      }
    }

    if (status) {
      where.status = status;
    }

    if (jenisNaskah) {
      where.jenisNaskah = jenisNaskah;
    }

    if (startDate || endDate) {
      where.tanggalSurat = {};
      if (startDate) where.tanggalSurat.gte = startDate;
      if (endDate) where.tanggalSurat.lte = endDate;
    }

    if (search) {
      where.OR = [
        { perihal: { contains: search, mode: 'insensitive' } },
        { nomorSurat: { contains: search } },
        { tujuan: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          nomorSurat: true,
          jenisNaskah: true,
          kategoriNaskah: true,
          perihal: true,
          tanggalSurat: true,
          tingkatUrgensi: true,
          tingkatKeamanan: true,
          status: true,
          tujuan: true,
          createdAt: true,
          classification: { select: { id: true, kode: true, nama: true } },
          organization: { select: { id: true, kodeOpd: true, nama: true } },
          creator: { select: { id: true, nama: true, jabatan: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.document.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: Math.floor(skip / take) + 1,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string, userId?: string, userRole?: UserRole) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        classification: true,
        organization: true,
        creator: {
          select: { id: true, nip: true, nama: true, jabatan: true, pangkat: true },
        },
        signatures: {
          include: {
            user: { select: { id: true, nama: true, jabatan: true } },
          },
          orderBy: { signedAt: 'asc' },
        },
        dispositions: {
          include: {
            fromUser: { select: { id: true, nama: true, jabatan: true } },
            toUser: { select: { id: true, nama: true, jabatan: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        attachments: true,
        logs: {
          include: { user: { select: { nama: true } } },
          orderBy: { timestamp: 'desc' },
          take: 10,
        },
      },
    });

    if (!document) {
      throw new NotFoundException('Dokumen tidak ditemukan');
    }

    // Check access for restricted documents
    if (
      document.tingkatKeamanan !== TingkatKeamanan.BIASA &&
      userRole &&
      !([UserRole.SUPER_ADMIN, UserRole.KEPALA_OPD] as UserRole[]).includes(userRole)
    ) {
      throw new ForbiddenException('Anda tidak memiliki akses ke dokumen ini');
    }

    // Log document access
    if (userId) {
      await this.prisma.documentLog.create({
        data: {
          documentId: id,
          userId,
          action: 'VIEW',
          detail: 'Melihat dokumen',
        },
      });
    }

    return document;
  }

  async update(id: string, updateDocumentDto: UpdateDocumentDto, userId: string) {
    const document = await this.findOne(id);

    if (document.status !== StatusDokumen.DRAFT) {
      throw new BadRequestException(
        'Dokumen hanya dapat diubah dalam status draft',
      );
    }

    const updated = await this.prisma.document.update({
      where: { id },
      data: updateDocumentDto,
      include: {
        classification: { select: { kode: true, nama: true } },
        organization: { select: { kodeOpd: true, nama: true } },
      },
    });

    await this.prisma.documentLog.create({
      data: {
        documentId: id,
        userId,
        action: 'UPDATE',
        detail: 'Mengubah dokumen',
      },
    });

    return updated;
  }

  async submitForApproval(id: string, userId: string) {
    const document = await this.findOne(id);

    if (document.status !== StatusDokumen.DRAFT) {
      throw new BadRequestException('Dokumen sudah diajukan');
    }

    const updated = await this.prisma.document.update({
      where: { id },
      data: { status: StatusDokumen.MENUNGGU_PARAF },
    });

    await this.prisma.documentLog.create({
      data: {
        documentId: id,
        userId,
        action: 'SUBMIT',
        detail: 'Mengajukan dokumen untuk persetujuan',
      },
    });

    return updated;
  }

  async approve(id: string, userId: string, level: 'paraf' | 'tanda_tangan') {
    const document = await this.findOne(id);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    // Create signature
    await this.prisma.documentSignature.create({
      data: {
        documentId: id,
        userId,
        jenisTte: 'TIDAK_TERSERTIFIKASI',
        level,
      },
    });

    // Update status based on level
    let newStatus = document.status;
    if (level === 'paraf') {
      newStatus = StatusDokumen.MENUNGGU_TANDA_TANGAN;
    } else if (level === 'tanda_tangan') {
      newStatus = StatusDokumen.MENUNGGU_PENOMORAN;
    }

    const updated = await this.prisma.document.update({
      where: { id },
      data: {
        status: newStatus,
        penandatanganId: level === 'tanda_tangan' ? userId : document.penandatanganId,
      },
    });

    await this.prisma.documentLog.create({
      data: {
        documentId: id,
        userId,
        action: level === 'paraf' ? 'PARAF' : 'SIGN',
        detail: `${level === 'paraf' ? 'Memaraf' : 'Menandatangani'} dokumen`,
      },
    });

    return updated;
  }

  async assignNumber(id: string, userId: string) {
    const document = await this.findOne(id);

    if (document.status !== StatusDokumen.MENUNGGU_PENOMORAN) {
      throw new BadRequestException('Dokumen belum siap untuk penomoran');
    }

    // Generate letter number
    const nomorSurat = await this.letterNumberService.generateNumber(
      document.organizationId,
      document.classification.kode,
    );

    // Generate QR Code data (URL for verification)
    const qrCode = `https://earsip.pemda.go.id/verify/${id}`;

    // Generate document hash
    const hashDokumen = crypto
      .createHash('sha256')
      .update(`${id}${nomorSurat}${new Date().toISOString()}`)
      .digest('hex');

    const updated = await this.prisma.document.update({
      where: { id },
      data: {
        nomorSurat,
        qrCode,
        hashDokumen,
        status: StatusDokumen.TERKIRIM,
      },
    });

    await this.prisma.documentLog.create({
      data: {
        documentId: id,
        userId,
        action: 'NUMBER',
        detail: `Penomoran surat: ${nomorSurat}`,
      },
    });

    return updated;
  }

  async archive(id: string, userId: string) {
    const document = await this.findOne(id);

    const updated = await this.prisma.document.update({
      where: { id },
      data: { status: StatusDokumen.ARSIP },
    });

    await this.prisma.documentLog.create({
      data: {
        documentId: id,
        userId,
        action: 'ARCHIVE',
        detail: 'Mengarsipkan dokumen',
      },
    });

    return updated;
  }

  async softDelete(id: string, userId: string) {
    await this.findOne(id);

    const updated = await this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.prisma.documentLog.create({
      data: {
        documentId: id,
        userId,
        action: 'DELETE',
        detail: 'Menghapus dokumen (soft delete)',
      },
    });

    return updated;
  }

  async getStatistics(organizationId?: string) {
    const where: any = { deletedAt: null };
    if (organizationId) {
      where.organizationId = organizationId;
    }

    const [total, byStatus, byJenis, byMonth] = await Promise.all([
      this.prisma.document.count({ where }),
      this.prisma.document.groupBy({
        by: ['status'],
        where,
        _count: true,
      }),
      this.prisma.document.groupBy({
        by: ['jenisNaskah'],
        where,
        _count: true,
      }),
      this.prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('month', tanggal_surat) as month,
          COUNT(*)::int as count
        FROM documents
        WHERE deleted_at IS NULL
        ${organizationId ? this.prisma.$queryRaw`AND organization_id = ${organizationId}` : this.prisma.$queryRaw``}
        GROUP BY DATE_TRUNC('month', tanggal_surat)
        ORDER BY month DESC
        LIMIT 12
      `,
    ]);

    return {
      total,
      byStatus: byStatus.map((s) => ({ status: s.status, count: s._count })),
      byJenis: byJenis.map((j) => ({ jenis: j.jenisNaskah, count: j._count })),
      byMonth,
    };
  }
}
