import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionsService } from './services/subscriptions.service';
import { SubscriptionLimitsService } from './services/subscription-limits.service';
import { SubscriptionsController } from './controllers/subscriptions.controller';
import { Subscription } from './entities/subscription.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { Staff } from '../staff/entities/staff.entity';
import { Car } from '../cars/entities/car.entity';
import { FamiliesModule } from '../families/families.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, Transaction, Staff, Car]),
    FamiliesModule,
  ],
  providers: [SubscriptionsService, SubscriptionLimitsService],
  controllers: [SubscriptionsController],
  exports: [SubscriptionsService, SubscriptionLimitsService],
})
export class SubscriptionsModule {}
