import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { StatusDisposisi, UserRole } from '@prisma/client';
import { DispositionsService } from './dispositions.service';
import { CreateDispositionDto } from './dto/create-disposition.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('dispositions')
@Controller('dispositions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DispositionsController {
  constructor(private readonly dispositionsService: DispositionsService) {}

  @Post()
  @Roles(UserRole.KEPALA_OPD, UserRole.KEPALA_BIDANG, UserRole.KEPALA_SEKSI)
  @ApiOperation({ summary: 'Buat disposisi baru' })
  create(
    @Body() createDispositionDto: CreateDispositionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.dispositionsService.create(createDispositionDto, userId);
  }

  @Get('my')
  @ApiOperation({ summary: 'Daftar disposisi untuk saya' })
  @ApiQuery({ name: 'status', required: false, enum: StatusDisposisi })
  findMy(@CurrentUser('id') userId: string, @Query('status') status?: StatusDisposisi) {
    return this.dispositionsService.findByUser(userId, status);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Statistik disposisi' })
  getStatistics(@CurrentUser('id') userId: string) {
    return this.dispositionsService.getStatistics(userId);
  }

  @Get('templates')
  @ApiOperation({ summary: 'Template instruksi disposisi' })
  getTemplates() {
    return this.dispositionsService.getTemplates();
  }

  @Get('document/:documentId')
  @ApiOperation({ summary: 'Daftar disposisi berdasarkan dokumen' })
  findByDocument(@Param('documentId') documentId: string) {
    return this.dispositionsService.findByDocument(documentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail disposisi' })
  findOne(@Param('id') id: string) {
    return this.dispositionsService.findOne(id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Tandai disposisi sudah dibaca' })
  markAsRead(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.dispositionsService.markAsRead(id, userId);
  }

  @Patch(':id/process')
  @ApiOperation({ summary: 'Tandai disposisi sedang diproses' })
  process(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.dispositionsService.process(id, userId);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Tandai disposisi selesai' })
  complete(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() body: { catatan?: string },
  ) {
    return this.dispositionsService.complete(id, userId, body.catatan);
  }

  @Post(':id/forward')
  @Roles(UserRole.KEPALA_OPD, UserRole.KEPALA_BIDANG, UserRole.KEPALA_SEKSI)
  @ApiOperation({ summary: 'Teruskan disposisi' })
  forward(
    @Param('id') id: string,
    @Body() createDispositionDto: CreateDispositionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.dispositionsService.forward(id, createDispositionDto, userId);
  }
}
