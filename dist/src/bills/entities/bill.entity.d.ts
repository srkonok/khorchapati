export declare class Bill {
    id: string;
    family_id: string;
    bill_type: string;
    title: string;
    amount: number;
    due_date: Date;
    paid_date: Date;
    status: string;
    payment_method: string;
    reminder_enabled: boolean;
    created_at: Date;
    updated_at: Date;
}
