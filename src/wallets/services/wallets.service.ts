import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from '../entities/wallet.entity';
import { FamiliesService } from '../../families/services/families.service';

@Injectable()
export class WalletsService {
  constructor(
    @InjectRepository(Wallet)
    private walletsRepository: Repository<Wallet>,
    private familiesService: FamiliesService,
  ) {}

  async create(createWalletDto: any, userId: string) {
    // Validate family access
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === createWalletDto.family_id)) {
      throw new Error('Unauthorized family access');
    }

    const wallet = this.walletsRepository.create(createWalletDto);
    return this.walletsRepository.save(wallet);
  }

  async findByFamily(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }
    return this.walletsRepository.find({ where: { family_id: familyId } });
  }

  async findById(id: string, userId: string) {
    const wallet = await this.walletsRepository.findOne({ where: { id } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === wallet.family_id)) throw new Error('Unauthorized');
    return wallet;
  }

  async update(id: string, updateDto: any, userId: string) {
    const wallet = await this.findById(id, userId);
    Object.assign(wallet, updateDto);
    return this.walletsRepository.save(wallet);
  }

  async remove(id: string, userId: string) {
    const wallet = await this.findById(id, userId);
    await this.walletsRepository.remove(wallet);
    return { success: true };
  }

  async updateBalance(id: string, amountChange: number) {
    const wallet = await this.walletsRepository.findOne({ where: { id } });
    if (wallet) {
      wallet.current_balance = Number(wallet.current_balance) + Number(amountChange);
      await this.walletsRepository.save(wallet);
    }
  }
}
