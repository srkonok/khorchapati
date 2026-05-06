export declare class CreateBudgetDto {
    family_id: string;
    category_id: string;
    month: number;
    year: number;
    limit_amount: number;
    warning_threshold?: number;
}
export declare class UpdateBudgetDto {
    limit_amount?: number;
    warning_threshold?: number;
}
