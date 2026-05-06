import { SettingsService } from './settings.service';
export declare class SettingsController {
    private settingsService;
    constructor(settingsService: SettingsService);
    findAll(familyId: string): Promise<Record<string, any>>;
    upsertMany(familyId: string, settings: Record<string, any>): Promise<Record<string, any>>;
    set(familyId: string, key: string, value: any): Promise<import("./setting.entity").Setting>;
    delete(familyId: string, key: string): Promise<{
        success: boolean;
    }>;
}
