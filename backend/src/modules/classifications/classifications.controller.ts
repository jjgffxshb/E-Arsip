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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { ClassificationsService } from './classifications.service';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('classifications')
@Controller('classifications')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ClassificationsController {
  constructor(private readonly classificationsService: ClassificationsService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ARSIPARIS)
  @ApiOperation({ summary: 'Buat klasifikasi arsip baru (Permendagri 83/2022)' })
  create(@Body() createClassificationDto: CreateClassificationDto) {
    return this.classificationsService.create(createClassificationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Daftar klasifikasi arsip' })
  @ApiQuery({ name: 'parentId', required: false, description: 'Gunakan "root" untuk level utama' })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query('parentId') parentId?: string,
    @Query('search') search?: string,
  ) {
    return this.classificationsService.findAll({ parentId, search });
  }

  @Get('hierarchy')
  @ApiOperation({ summary: 'Hierarki klasifikasi arsip' })
  getHierarchy() {
    return this.classificationsService.getHierarchy();
  }

  @Get('search')
  @ApiOperation({ summary: 'Cari klasifikasi' })
  @ApiQuery({ name: 'q', required: true })
  search(@Query('q') query: string) {
    return this.classificationsService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail klasifikasi' })
  findOne(@Param('id') id: string) {
    return this.classificationsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ARSIPARIS)
  @ApiOperation({ summary: 'Update klasifikasi' })
  update(
    @Param('id') id: string,
    @Body() updateClassificationDto: UpdateClassificationDto,
  ) {
    return this.classificationsService.update(id, updateClassificationDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Nonaktifkan klasifikasi' })
  remove(@Param('id') id: string) {
    return this.classificationsService.remove(id);
  }
}
