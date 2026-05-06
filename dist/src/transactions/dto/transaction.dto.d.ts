export declare class CreateTransactionDto {
    family_id: string;
    wallet_id: string;
    category_id: string;
    amount: number;
    type: string;
    description?: string;
    transaction_date?: Date;
}
