import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { ClassificationsModule } from './modules/classifications/classifications.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { DispositionsModule } from './modules/dispositions/dispositions.module';
import { LetterNumberModule } from './modules/letter-number/letter-number.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    ClassificationsModule,
    DocumentsModule,
    DispositionsModule,
    LetterNumberModule,
  ],
})
export class AppModule {}
