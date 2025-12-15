import { Module } from '@nestjs/common';
import { DispositionsService } from './dispositions.service';
import { DispositionsController } from './dispositions.controller';

@Module({
  controllers: [DispositionsController],
  providers: [DispositionsService],
  exports: [DispositionsService],
})
export class DispositionsModule {}
