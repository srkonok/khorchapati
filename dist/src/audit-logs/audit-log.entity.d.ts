export declare class AuditLog {
    id: string;
    family_id: string;
    user_id: string;
    action: string;
    entity_type: string;
    entity_id: string;
    old_value_json: any;
    new_value_json: any;
    created_at: Date;
}
