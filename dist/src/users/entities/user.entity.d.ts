export declare class User {
    id: string;
    name: string | null;
    mobile: string | null;
    email: string | null;
    password_hash: string | null;
    mobile_verified: boolean;
    email_verified: boolean;
    language: string;
    pin_enabled: boolean;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date;
}
