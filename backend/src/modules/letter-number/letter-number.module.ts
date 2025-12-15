import { Module } from '@nestjs/common';
import { LetterNumberService } from './letter-number.service';

@Module({
  providers: [LetterNumberService],
  exports: [LetterNumberService],
})
export class LetterNumberModule {}
