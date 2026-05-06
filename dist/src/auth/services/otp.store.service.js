"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtpStoreService = void 0;
const common_1 = require("@nestjs/common");
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_WRONG_ATTEMPTS = 5;
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
let OtpStoreService = class OtpStoreService {
    otps = new Map();
    rateLimits = new Map();
    canRequest(mobile) {
        const rl = this.rateLimits.get(mobile);
        if (!rl)
            return true;
        if (Date.now() - rl.windowStart > RATE_LIMIT_WINDOW_MS)
            return true;
        return rl.count < RATE_LIMIT_MAX;
    }
    recordRequest(mobile) {
        const now = Date.now();
        const rl = this.rateLimits.get(mobile);
        if (!rl || now - rl.windowStart > RATE_LIMIT_WINDOW_MS) {
            this.rateLimits.set(mobile, { count: 1, windowStart: now });
        }
        else {
            rl.count++;
        }
    }
    set(mobile, otp, meta = {}) {
        this.otps.set(mobile, {
            otp,
            expiresAt: Date.now() + OTP_TTL_MS,
            wrongAttempts: 0,
            meta,
        });
    }
    getMeta(mobile) {
        return this.otps.get(mobile)?.meta ?? {};
    }
    verify(mobile, otp) {
        const entry = this.otps.get(mobile);
        if (!entry)
            return 'invalid';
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
    clear(mobile) {
        this.otps.delete(mobile);
    }
};
exports.OtpStoreService = OtpStoreService;
exports.OtpStoreService = OtpStoreService = __decorate([
    (0, common_1.Injectable)()
], OtpStoreService);
//# sourceMappingURL=otp.store.service.js.map