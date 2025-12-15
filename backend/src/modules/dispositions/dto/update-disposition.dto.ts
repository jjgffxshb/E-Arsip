import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateDispositionDto } from './create-disposition.dto';

export class UpdateDispositionDto extends PartialType(
  OmitType(CreateDispositionDto, ['documentId', 'toUserId'] as const),
) {}
