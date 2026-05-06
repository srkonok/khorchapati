import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { CurrentUserPayload } from '../decorators/current-user.decorator';

interface JwtPayload {
  sub: string;
  mobile: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'JWT_SECRET',
        'super_secret_jwt_key_for_khorchapati_mvp',
      ),
    });
  }

  /**
   * Called by Passport after signature verification.
   * The returned value becomes req.user in every guarded route.
   * We intentionally skip a DB lookup here to keep every request fast —
   * routes that need the full user record call usersService.findById() themselves.
   */
  async validate(payload: JwtPayload): Promise<CurrentUserPayload> {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    return {
      id: payload.sub,
      mobile: payload.mobile,
    };
  }
}
