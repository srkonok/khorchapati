export declare class CreateBillDto {
    family_id: string;
    bill_type: string;
    title: string;
    amount: number;
    due_date: string;
    payment_method?: string;
    reminder_enabled?: boolean;
}
export declare class UpdateBillDto {
    title?: string;
    amount?: number;
    due_date?: string;
    reminder_enabled?: boolean;
}
