import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async create(createOrganizationDto: CreateOrganizationDto) {
    const existing = await this.prisma.organization.findUnique({
      where: { kodeOpd: createOrganizationDto.kodeOpd },
    });

    if (existing) {
      throw new ConflictException('Kode OPD sudah terdaftar');
    }

    return this.prisma.organization.create({
      data: createOrganizationDto,
    });
  }

  async findAll(params: { parentId?: string; search?: string }) {
    const { parentId, search } = params;

    const where: any = { isActive: true };

    if (parentId) {
      where.parentId = parentId;
    }

    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { kodeOpd: { contains: search } },
        { singkatan: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.organization.findMany({
      where,
      include: {
        parent: { select: { id: true, kodeOpd: true, nama: true } },
        _count: { select: { users: true, children: true } },
      },
      orderBy: [{ level: 'asc' }, { nama: 'asc' }],
    });
  }

  async findOne(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        parent: { select: { id: true, kodeOpd: true, nama: true } },
        children: {
          select: { id: true, kodeOpd: true, nama: true, singkatan: true },
        },
        _count: { select: { users: true } },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organisasi tidak ditemukan');
    }

    return organization;
  }

  async findByKode(kodeOpd: string) {
    return this.prisma.organization.findUnique({
      where: { kodeOpd },
    });
  }

  async update(id: string, updateOrganizationDto: UpdateOrganizationDto) {
    await this.findOne(id);

    if (updateOrganizationDto.kodeOpd) {
      const existing = await this.prisma.organization.findFirst({
        where: { kodeOpd: updateOrganizationDto.kodeOpd, NOT: { id } },
      });
      if (existing) {
        throw new ConflictException('Kode OPD sudah digunakan');
      }
    }

    return this.prisma.organization.update({
      where: { id },
      data: updateOrganizationDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.organization.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getHierarchy() {
    const organizations = await this.prisma.organization.findMany({
      where: { isActive: true, parentId: null },
      include: {
        children: {
          include: {
            children: {
              include: { children: true },
            },
          },
        },
      },
      orderBy: { level: 'asc' },
    });

    return organizations;
  }
}
