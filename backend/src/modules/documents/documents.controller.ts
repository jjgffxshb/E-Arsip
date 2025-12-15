import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { JenisNaskah, StatusDokumen, UserRole } from '@prisma/client';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('documents')
@Controller('documents')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({ summary: 'Buat naskah dinas baru (sesuai Permendagri 1/2023)' })
  @ApiResponse({ status: 201, description: 'Naskah dinas berhasil dibuat' })
  create(@Body() createDocumentDto: CreateDocumentDto, @CurrentUser('id') userId: string) {
    return this.documentsService.create(createDocumentDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Daftar naskah dinas' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: StatusDokumen })
  @ApiQuery({ name: 'jenisNaskah', required: false, enum: JenisNaskah })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: StatusDokumen,
    @Query('jenisNaskah') jenisNaskah?: JenisNaskah,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
  ) {
    const skip = page && limit ? (page - 1) * limit : 0;
    const take = limit || 10;

    return this.documentsService.findAll({
      skip,
      take,
      organizationId: user.organizationId,
      status,
      jenisNaskah,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      search,
      userId: user.id,
      userRole: user.role,
    });
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Statistik naskah dinas' })
  getStatistics(@CurrentUser() user: any) {
    const organizationId =
      user.role === UserRole.SUPER_ADMIN ? undefined : user.organizationId;
    return this.documentsService.getStatistics(organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail naskah dinas' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.documentsService.findOne(id, user.id, user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update naskah dinas (hanya status draft)' })
  update(
    @Param('id') id: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.documentsService.update(id, updateDocumentDto, userId);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Ajukan naskah untuk persetujuan' })
  submitForApproval(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.submitForApproval(id, userId);
  }

  @Post(':id/paraf')
  @Roles(UserRole.KEPALA_BIDANG, UserRole.KEPALA_SEKSI, UserRole.KEPALA_OPD)
  @ApiOperation({ summary: 'Paraf naskah dinas' })
  paraf(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.approve(id, userId, 'paraf');
  }

  @Post(':id/sign')
  @Roles(UserRole.KEPALA_OPD, UserRole.KEPALA_BIDANG)
  @ApiOperation({ summary: 'Tanda tangan naskah dinas' })
  sign(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.approve(id, userId, 'tanda_tangan');
  }

  @Post(':id/number')
  @Roles(UserRole.ADMIN_OPD, UserRole.STAFF, UserRole.ARSIPARIS)
  @ApiOperation({ summary: 'Berikan nomor surat (sesuai Pasal 23-24 Permendagri 1/2023)' })
  assignNumber(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.assignNumber(id, userId);
  }

  @Post(':id/archive')
  @Roles(UserRole.ARSIPARIS, UserRole.ADMIN_OPD)
  @ApiOperation({ summary: 'Arsipkan naskah dinas' })
  archive(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.archive(id, userId);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_OPD)
  @ApiOperation({ summary: 'Hapus naskah dinas (soft delete)' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.softDelete(id, userId);
  }
}
