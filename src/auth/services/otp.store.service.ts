import { Injectable } from '@nestjs/common';

export interface OtpMeta {
  name?: string;
  mobile?: string;
  email?: string;
}

interface OtpEntry {
  otp: string;
  expiresAt: number;
  wrongAttempts: number;
  meta: OtpMeta;
}

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_WRONG_ATTEMPTS = 5;
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

export type OtpVerifyResult = 'ok' | 'invalid' | 'expired' | 'too_many_attempts';

@Injectable()
export class OtpStoreService {
  private readonly otps = new Map<string, OtpEntry>();
  private readonly rateLimits = new Map<string, RateLimitEntry>();

  canRequest(mobile: string): boolean {
    const rl = this.rateLimits.get(mobile);
    if (!rl) return true;
    if (Date.now() - rl.windowStart > RATE_LIMIT_WINDOW_MS) return true;
    return rl.count < RATE_LIMIT_MAX;
  }

  recordRequest(mobile: string): void {
    const now = Date.now();
    const rl = this.rateLimits.get(mobile);
    if (!rl || now - rl.windowStart > RATE_LIMIT_WINDOW_MS) {
      this.rateLimits.set(mobile, { count: 1, windowStart: now });
    } else {
      rl.count++;
    }
  }

  set(mobile: string, otp: string, meta: OtpMeta = {}): void {
    this.otps.set(mobile, {
      otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      wrongAttempts: 0,
      meta,
    });
  }

  getMeta(mobile: string): OtpMeta {
    return this.otps.get(mobile)?.meta ?? {};
  }

  verify(mobile: string, otp: string): OtpVerifyResult {
    const entry = this.otps.get(mobile);

    if (!entry) return 'invalid';

    if (Date.now() > entry.expiresAt) {
      this.otps.delete(mobile);
      return 'expired';
    }

    if (entry.wrongAttempts >= MAX_WRONG_ATTEMPTS) {
      return 'too_many_attempts';
    }

    if (entry.otp !== otp) {
      entry.wrongAttempts++;
      return 'invalid';
    }

    this.otps.delete(mobile);
    return 'ok';
  }

  clear(mobile: string): void {
    this.otps.delete(mobile);
  }
}
