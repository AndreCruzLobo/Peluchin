import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdoptionsModule } from './adoptions/adoptions.module.js';
import { AnimalsModule } from './animals/animals.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { FollowupsModule } from './followups/followups.module.js';
import { DonationsModule } from './donations/donations.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { VolunteersModule } from './volunteers/volunteers.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    AnimalsModule,
    AdoptionsModule,
    FollowupsModule,
    VolunteersModule,
    DonationsModule,
    InventoryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
