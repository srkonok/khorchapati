import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FamiliesService } from './services/families.service';
import { FamiliesController } from './controllers/families.controller';
import { Family } from './entities/family.entity';
import { FamilyMember } from './entities/family-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Family, FamilyMember])],
  providers: [FamiliesService],
  controllers: [FamiliesController],
  exports: [FamiliesService, TypeOrmModule],
})
export class FamiliesModule {}
