export interface OtpMeta {
    name?: string;
    mobile?: string;
    email?: string;
}
export type OtpVerifyResult = 'ok' | 'invalid' | 'expired' | 'too_many_attempts';
export declare class OtpStoreService {
    private readonly otps;
    private readonly rateLimits;
    canRequest(mobile: string): boolean;
    recordRequest(mobile: string): void;
    set(mobile: string, otp: string, meta?: OtpMeta): void;
    getMeta(mobile: string): OtpMeta;
    verify(mobile: string, otp: string): OtpVerifyResult;
    clear(mobile: string): void;
}
