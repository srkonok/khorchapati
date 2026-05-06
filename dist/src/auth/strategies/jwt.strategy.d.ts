import { ConfigService } from '@nestjs/config';
import { CurrentUserPayload } from '../decorators/current-user.decorator';
interface JwtPayload {
    sub: string;
    mobile: string;
    iat: number;
    exp: number;
}
declare const JwtStrategy_base: new (...args: any) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly configService;
    constructor(configService: ConfigService);
    validate(payload: JwtPayload): Promise<CurrentUserPayload>;
}
export {};
