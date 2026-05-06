import { Repository } from 'typeorm';
import { Setting } from './setting.entity';
export declare class SettingsService {
    private settingRepository;
    constructor(settingRepository: Repository<Setting>);
    findAll(familyId: string): Promise<Record<string, any>>;
    get(familyId: string, key: string): Promise<Setting | null>;
    set(familyId: string, key: string, value: any): Promise<Setting>;
    upsertMany(familyId: string, settings: Record<string, any>): Promise<Record<string, any>>;
    delete(familyId: string, key: string): Promise<{
        success: boolean;
    }>;
}
