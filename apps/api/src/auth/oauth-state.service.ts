import { Injectable } from '@nestjs/common';
import {
  createHmac,
  randomBytes,
  createHash,
  timingSafeEqual,
} from 'node:crypto';
import { AppConfigService } from '../config/app-config.service';
import { AppError } from '../common/errors/app-error';

type OAuthPendingPayload = {
  state: string;
  codeVerifier: string;
  returnTo: string;
  exp: number;
};

@Injectable()
export class OAuthStateService {
  constructor(private readonly config: AppConfigService) {}

  createPkcePair() {
    const codeVerifier = randomBytes(32).toString('base64url');
    const codeChallenge = createHash('sha256')
      .update(codeVerifier)
      .digest('base64url');
    const state = randomBytes(24).toString('base64url');
    return { codeVerifier, codeChallenge, state };
  }

  sanitizeReturnTo(raw: string | undefined): string {
    if (!raw) {
      return '/games';
    }
    if (
      !raw.startsWith('/') ||
      raw.startsWith('//') ||
      raw.includes('://') ||
      /[\\\s]/.test(raw)
    ) {
      return '/games';
    }
    // Only allow relative app paths
    if (raw.length > 512) {
      return '/games';
    }
    return raw;
  }

  sealPending(payload: Omit<OAuthPendingPayload, 'exp'>): string {
    const body: OAuthPendingPayload = {
      ...payload,
      exp: Date.now() + 10 * 60 * 1000,
    };
    const json = Buffer.from(JSON.stringify(body)).toString('base64url');
    const sig = this.sign(json);
    return `${json}.${sig}`;
  }

  openPending(token: string | undefined): OAuthPendingPayload {
    if (!token || !token.includes('.')) {
      throw new AppError('UNAUTHORIZED', 'OAuth state is missing', 401);
    }
    const [json, sig] = token.split('.');
    const expected = this.sign(json);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new AppError('UNAUTHORIZED', 'OAuth state is invalid', 401);
    }

    const payload = JSON.parse(
      Buffer.from(json, 'base64url').toString('utf8'),
    ) as OAuthPendingPayload;

    if (!payload.exp || payload.exp < Date.now()) {
      throw new AppError('UNAUTHORIZED', 'OAuth state expired', 401);
    }

    return payload;
  }

  private sign(value: string): string {
    return createHmac('sha256', this.config.sessionSecret)
      .update(value)
      .digest('base64url');
  }
}
