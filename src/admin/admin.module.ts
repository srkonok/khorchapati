import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './services/admin.service';
import { AdminController } from './controllers/admin.controller';
import { User } from '../users/entities/user.entity';
import { Family } from '../families/entities/family.entity';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { StorageUsage } from '../storage/storage-usage.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { AiAlert } from '../ai/entities/ai-alert.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Family, Subscription, StorageUsage, Transaction, AiAlert]),
  ],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
