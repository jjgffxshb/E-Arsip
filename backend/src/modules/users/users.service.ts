import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: createUserDto.email }, { nip: createUserDto.nip }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Email atau NIP sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    return this.prisma.user.create({
      data: {
        ...createUserDto,
        password: hashedPassword,
      },
      select: {
        id: true,
        nip: true,
        email: true,
        nama: true,
        jabatan: true,
        pangkat: true,
        golongan: true,
        role: true,
        organizationId: true,
        isActive: true,
        createdAt: true,
        organization: {
          select: { id: true, kodeOpd: true, nama: true },
        },
      },
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    organizationId?: string;
    role?: UserRole;
    search?: string;
  }) {
    const { skip = 0, take = 10, organizationId, role, search } = params;

    const where: any = { deletedAt: null };

    if (organizationId) {
      where.organizationId = organizationId;
    }

    if (role) {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { nip: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          nip: true,
          email: true,
          nama: true,
          jabatan: true,
          pangkat: true,
          golongan: true,
          role: true,
          isActive: true,
          lastLogin: true,
          organization: {
            select: { id: true, kodeOpd: true, nama: true },
          },
        },
        orderBy: { nama: 'asc' },
      }),
      this.prisma.user.count({ where }),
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

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        nip: true,
        email: true,
        nama: true,
        jabatan: true,
        pangkat: true,
        golongan: true,
        role: true,
        organizationId: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        organization: {
          select: { id: true, kodeOpd: true, nama: true, alamat: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    await this.findOne(id);

    if (updateUserDto.email) {
      const existingUser = await this.prisma.user.findFirst({
        where: { email: updateUserDto.email, NOT: { id } },
      });
      if (existingUser) {
        throw new ConflictException('Email sudah digunakan');
      }
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
      select: {
        id: true,
        nip: true,
        email: true,
        nama: true,
        jabatan: true,
        role: true,
        isActive: true,
        organization: {
          select: { id: true, kodeOpd: true, nama: true },
        },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getByOrganization(organizationId: string) {
    return this.prisma.user.findMany({
      where: { organizationId, isActive: true },
      select: {
        id: true,
        nip: true,
        nama: true,
        jabatan: true,
        role: true,
      },
      orderBy: { nama: 'asc' },
    });
  }
}
