import { Repository } from 'typeorm';
import { AiAlert } from '../entities/ai-alert.entity';
import { Budget } from '../../budgets/entities/budget.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { FuelLog } from '../../cars/entities/fuel-log.entity';
import { Staff } from '../../staff/entities/staff.entity';
import { StaffSalary } from '../../staff/entities/staff-salary.entity';
import { Bill } from '../../bills/entities/bill.entity';
import { StorageUsage } from '../../storage/storage-usage.entity';
export declare class AiRuleEngineService {
    private alertRepo;
    private budgetRepo;
    private transactionRepo;
    private fuelLogRepo;
    private staffRepo;
    private salaryRepo;
    private billRepo;
    private storageRepo;
    constructor(alertRepo: Repository<AiAlert>, budgetRepo: Repository<Budget>, transactionRepo: Repository<Transaction>, fuelLogRepo: Repository<FuelLog>, staffRepo: Repository<Staff>, salaryRepo: Repository<StaffSalary>, billRepo: Repository<Bill>, storageRepo: Repository<StorageUsage>);
    private createAlert;
    checkBudgetWarnings(familyId: string): Promise<AiAlert[]>;
    checkCashflowWarning(familyId: string): Promise<AiAlert[]>;
    checkFuelWarnings(familyId: string): Promise<AiAlert[]>;
    checkStaffSalaryReminders(familyId: string): Promise<AiAlert[]>;
    checkBillAlerts(familyId: string): Promise<AiAlert[]>;
    checkStorageWarnings(familyId: string): Promise<AiAlert[]>;
    checkDailySpendingAlert(familyId: string): Promise<AiAlert[]>;
    runAllRules(familyId: string): Promise<AiAlert[]>;
}
