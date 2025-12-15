import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';

@Injectable()
export class ClassificationsService {
  constructor(private prisma: PrismaService) {}

  async create(createClassificationDto: CreateClassificationDto) {
    const existing = await this.prisma.classification.findUnique({
      where: { kode: createClassificationDto.kode },
    });

    if (existing) {
      throw new ConflictException('Kode klasifikasi sudah terdaftar');
    }

    return this.prisma.classification.create({
      data: createClassificationDto,
    });
  }

  async findAll(params: { parentId?: string; search?: string }) {
    const { parentId, search } = params;

    const where: any = { isActive: true };

    if (parentId === 'root') {
      where.parentId = null;
    } else if (parentId) {
      where.parentId = parentId;
    }

    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { kode: { contains: search } },
        { deskripsi: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.classification.findMany({
      where,
      include: {
        parent: { select: { id: true, kode: true, nama: true } },
        _count: { select: { children: true, documents: true } },
      },
      orderBy: { kode: 'asc' },
    });
  }

  async findOne(id: string) {
    const classification = await this.prisma.classification.findUnique({
      where: { id },
      include: {
        parent: { select: { id: true, kode: true, nama: true } },
        children: {
          select: { id: true, kode: true, nama: true },
          orderBy: { kode: 'asc' },
        },
      },
    });

    if (!classification) {
      throw new NotFoundException('Klasifikasi tidak ditemukan');
    }

    return classification;
  }

  async findByKode(kode: string) {
    return this.prisma.classification.findUnique({
      where: { kode },
    });
  }

  async update(id: string, updateClassificationDto: UpdateClassificationDto) {
    await this.findOne(id);

    if (updateClassificationDto.kode) {
      const existing = await this.prisma.classification.findFirst({
        where: { kode: updateClassificationDto.kode, NOT: { id } },
      });
      if (existing) {
        throw new ConflictException('Kode klasifikasi sudah digunakan');
      }
    }

    return this.prisma.classification.update({
      where: { id },
      data: updateClassificationDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.classification.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getHierarchy() {
    const classifications = await this.prisma.classification.findMany({
      where: { isActive: true, parentId: null },
      include: {
        children: {
          where: { isActive: true },
          include: {
            children: {
              where: { isActive: true },
              orderBy: { kode: 'asc' },
            },
          },
          orderBy: { kode: 'asc' },
        },
      },
      orderBy: { kode: 'asc' },
    });

    return classifications;
  }

  async search(query: string) {
    return this.prisma.classification.findMany({
      where: {
        isActive: true,
        OR: [
          { kode: { contains: query } },
          { nama: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
      orderBy: { kode: 'asc' },
    });
  }
}
