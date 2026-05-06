import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './setting.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
  ) {}

  async findAll(familyId: string) {
    const settings = await this.settingRepository.find({ where: { family_id: familyId } });
    // Return as a flat key-value map for easy consumption
    return settings.reduce((acc, s) => {
      acc[s.key] = s.value_json;
      return acc;
    }, {} as Record<string, any>);
  }

  async get(familyId: string, key: string) {
    return this.settingRepository.findOne({ where: { family_id: familyId, key } });
  }

  async set(familyId: string, key: string, value: any) {
    let setting = await this.settingRepository.findOne({ where: { family_id: familyId, key } });
    if (setting) {
      setting.value_json = value;
    } else {
      setting = this.settingRepository.create({ family_id: familyId, key, value_json: value });
    }
    return this.settingRepository.save(setting);
  }

  async upsertMany(familyId: string, settings: Record<string, any>) {
    const results: Setting[] = [];
    for (const [key, value] of Object.entries(settings)) {
      const saved = await this.set(familyId, key, value);
      results.push(saved);
    }
    return this.findAll(familyId);
  }

  async delete(familyId: string, key: string) {
    const setting = await this.settingRepository.findOne({ where: { family_id: familyId, key } });
    if (!setting) throw new Error('Setting not found');
    await this.settingRepository.remove(setting);
    return { success: true };
  }
}
