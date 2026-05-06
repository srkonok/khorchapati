import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CarsService } from './services/cars.service';
import { CarsController } from './controllers/cars.controller';
import { Car } from './entities/car.entity';
import { FuelLog } from './entities/fuel-log.entity';
import { FamiliesModule } from '../families/families.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Car, FuelLog]),
    FamiliesModule,
    SubscriptionsModule,
  ],
  providers: [CarsService],
  controllers: [CarsController],
  exports: [CarsService],
})
export class CarsModule {}
