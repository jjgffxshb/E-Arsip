import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDispositionDto } from './dto/create-disposition.dto';
import { UpdateDispositionDto } from './dto/update-disposition.dto';
import { StatusDisposisi, StatusDokumen } from '@prisma/client';

@Injectable()
export class DispositionsService {
  constructor(private prisma: PrismaService) {}

  async create(createDispositionDto: CreateDispositionDto, fromUserId: string) {
    const document = await this.prisma.document.findUnique({
      where: { id: createDispositionDto.documentId },
    });

    if (!document) {
      throw new NotFoundException('Dokumen tidak ditemukan');
    }

    // Update document status to DISPOSISI if not already
    if (document.status !== StatusDokumen.DISPOSISI) {
      await this.prisma.document.update({
        where: { id: document.id },
        data: { status: StatusDokumen.DISPOSISI },
      });
    }

    const disposition = await this.prisma.disposition.create({
      data: {
        ...createDispositionDto,
        fromUserId,
        status: StatusDisposisi.BELUM_DIBACA,
      },
      include: {
        document: { select: { nomorSurat: true, perihal: true } },
        fromUser: { select: { nama: true, jabatan: true } },
        toUser: { select: { nama: true, jabatan: true } },
      },
    });

    // Log the disposition
    await this.prisma.documentLog.create({
      data: {
        documentId: createDispositionDto.documentId,
        userId: fromUserId,
        action: 'DISPOSITION',
        detail: `Disposisi ke ${disposition.toUser.nama}: ${createDispositionDto.instruksi}`,
      },
    });

    return disposition;
  }

  async findByDocument(documentId: string) {
    return this.prisma.disposition.findMany({
      where: { documentId },
      include: {
        fromUser: { select: { id: true, nama: true, jabatan: true } },
        toUser: { select: { id: true, nama: true, jabatan: true } },
        children: {
          include: {
            fromUser: { select: { nama: true, jabatan: true } },
            toUser: { select: { nama: true, jabatan: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUser(userId: string, status?: StatusDisposisi) {
    const where: any = { toUserId: userId };
    if (status) {
      where.status = status;
    }

    return this.prisma.disposition.findMany({
      where,
      include: {
        document: {
          select: {
            id: true,
            nomorSurat: true,
            perihal: true,
            jenisNaskah: true,
            tingkatUrgensi: true,
            tanggalSurat: true,
          },
        },
        fromUser: { select: { nama: true, jabatan: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string) {
    const disposition = await this.prisma.disposition.findUnique({
      where: { id },
      include: {
        document: true,
        fromUser: { select: { id: true, nama: true, jabatan: true } },
        toUser: { select: { id: true, nama: true, jabatan: true } },
        parent: {
          include: {
            fromUser: { select: { nama: true, jabatan: true } },
          },
        },
        children: {
          include: {
            toUser: { select: { nama: true, jabatan: true } },
          },
        },
      },
    });

    if (!disposition) {
      throw new NotFoundException('Disposisi tidak ditemukan');
    }

    return disposition;
  }

  async markAsRead(id: string, userId: string) {
    const disposition = await this.findOne(id);

    if (disposition.toUserId !== userId) {
      throw new BadRequestException('Anda tidak memiliki akses ke disposisi ini');
    }

    if (disposition.status !== StatusDisposisi.BELUM_DIBACA) {
      return disposition;
    }

    return this.prisma.disposition.update({
      where: { id },
      data: {
        status: StatusDisposisi.SUDAH_DIBACA,
        readAt: new Date(),
      },
    });
  }

  async process(id: string, userId: string) {
    const disposition = await this.findOne(id);

    if (disposition.toUserId !== userId) {
      throw new BadRequestException('Anda tidak memiliki akses ke disposisi ini');
    }

    return this.prisma.disposition.update({
      where: { id },
      data: { status: StatusDisposisi.DIPROSES },
    });
  }

  async complete(id: string, userId: string, catatan?: string) {
    const disposition = await this.findOne(id);

    if (disposition.toUserId !== userId) {
      throw new BadRequestException('Anda tidak memiliki akses ke disposisi ini');
    }

    const updated = await this.prisma.disposition.update({
      where: { id },
      data: {
        status: StatusDisposisi.SELESAI,
        completedAt: new Date(),
        catatan: catatan || disposition.catatan,
      },
    });

    // Log completion
    await this.prisma.documentLog.create({
      data: {
        documentId: disposition.documentId,
        userId,
        action: 'DISPOSITION_COMPLETE',
        detail: `Disposisi selesai: ${catatan || 'Tanpa catatan'}`,
      },
    });

    // Check if all dispositions for this document are complete
    const pendingDispositions = await this.prisma.disposition.count({
      where: {
        documentId: disposition.documentId,
        status: { not: StatusDisposisi.SELESAI },
      },
    });

    if (pendingDispositions === 0) {
      await this.prisma.document.update({
        where: { id: disposition.documentId },
        data: { status: StatusDokumen.SELESAI },
      });
    }

    return updated;
  }

  async forward(id: string, dto: CreateDispositionDto, fromUserId: string) {
    const parentDisposition = await this.findOne(id);

    if (parentDisposition.toUserId !== fromUserId) {
      throw new BadRequestException('Anda tidak memiliki akses ke disposisi ini');
    }

    // Update parent status
    await this.prisma.disposition.update({
      where: { id },
      data: { status: StatusDisposisi.DITERUSKAN },
    });

    // Create new disposition
    return this.create(
      {
        ...dto,
        documentId: parentDisposition.documentId,
        parentId: id,
      },
      fromUserId,
    );
  }

  async getTemplates() {
    return this.prisma.dispositionTemplate.findMany({
      where: { isActive: true },
      orderBy: { nama: 'asc' },
    });
  }

  async getStatistics(userId: string) {
    const [unread, inProgress, completed, overdue] = await Promise.all([
      this.prisma.disposition.count({
        where: { toUserId: userId, status: StatusDisposisi.BELUM_DIBACA },
      }),
      this.prisma.disposition.count({
        where: { toUserId: userId, status: StatusDisposisi.DIPROSES },
      }),
      this.prisma.disposition.count({
        where: { toUserId: userId, status: StatusDisposisi.SELESAI },
      }),
      this.prisma.disposition.count({
        where: {
          toUserId: userId,
          status: { notIn: [StatusDisposisi.SELESAI] },
          deadline: { lt: new Date() },
        },
      }),
    ]);

    return { unread, inProgress, completed, overdue };
  }
}
