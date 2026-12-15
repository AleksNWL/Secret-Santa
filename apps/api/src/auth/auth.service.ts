import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import { AppConfigService } from '../config/app-config.service';
import { AppError } from '../common/errors/app-error';
import { UsersService } from '../users/users.service';
import { OAUTH_COOKIE, SESSION_COOKIE } from './auth.constants';
import { clearCookie, setCookie } from './cookie.util';
import { OAuthStateService } from './oauth-state.service';
import { SessionService } from './session.service';
import { YandexOAuthService } from './yandex-oauth.service';

type YandexCallback = {
  code?: string;
  state?: string;
  error?: string;
  oauthCookie?: string;
  userAgent?: string;
  ip?: string;
  res: Response;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly config: AppConfigService,
    private readonly oauthState: OAuthStateService,
    private readonly yandex: YandexOAuthService,
    private readonly users: UsersService,
    private readonly sessions: SessionService,
  ) {}

  startYandexOAuth(res: Response, returnToRaw?: string) {
    const { state, codeChallenge, codeVerifier } =
      this.oauthState.createPkcePair();
    const returnTo = this.oauthState.sanitizeReturnTo(returnToRaw);

    const sealed = this.oauthState.sealPending({
      state,
      codeVerifier,
      returnTo,
    });

    setCookie(res, this.config, OAUTH_COOKIE, sealed, 10 * 60 * 1000);

    return this.yandex.buildAuthorizeUrl({ state, codeChallenge });
  }

  async handleYandexCallback(input: YandexCallback): Promise<string> {
    try {
      return await this.finishYandex(input);
    } catch (error) {
      const url = new URL('/auth', this.config.webOrigin);
      url.searchParams.set(
        'error',
        error instanceof AppError && error.details === 'deleted'
          ? 'deleted'
          : 'oauth',
      );
      try {
        const pending = this.oauthState.openPending(input.oauthCookie);
        if (pending.state === input.state)
          url.searchParams.set('return_to', pending.returnTo);
      } catch {
        // A different browser may have received the callback without the PKCE cookie.
      }
      return url.href;
    }
  }

  private async finishYandex(input: YandexCallback): Promise<string> {
    if (input.error) {
      throw new AppError(
        'UNAUTHORIZED',
        `Yandex OAuth error: ${input.error}`,
        401,
      );
    }
    if (!input.code || !input.state) {
      throw new AppError('UNAUTHORIZED', 'Missing OAuth code or state', 401);
    }

    const pending = this.oauthState.openPending(input.oauthCookie);
    if (pending.state !== input.state) {
      throw new AppError('UNAUTHORIZED', 'OAuth state mismatch', 401);
    }

    const { accessToken } = await this.yandex.exchangeCode({
      code: input.code,
      codeVerifier: pending.codeVerifier,
    });

    // Access token stays on backend only for this request; not persisted/returned.
    const profile = await this.yandex.fetchProfile(accessToken);
    const user = await this.users.findOrCreateFromYandex(profile);

    await this.issueSessionCookie(input.res, {
      userId: user.id,
      userAgent: input.userAgent,
      ip: input.ip,
    });

    clearCookie(input.res, this.config, OAUTH_COOKIE);

    return this.postAuthRedirect(user.onboardingCompletedAt, pending.returnTo);
  }

  async loginDev(input: {
    displayName?: string;
    loginKey?: string;
    returnTo?: string;
    userAgent?: string;
    ip?: string;
    res: Response;
  }): Promise<{ redirectTo: string }> {
    if (!this.config.enableDevAuth) {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const user = await this.users.findOrCreateDevUser({
      displayName: input.displayName?.trim() || 'Dev User',
      loginKey: input.loginKey,
    });

    await this.issueSessionCookie(input.res, {
      userId: user.id,
      userAgent: input.userAgent,
      ip: input.ip,
    });

    const returnTo = this.oauthState.sanitizeReturnTo(input.returnTo);
    return {
      redirectTo: this.postAuthRedirect(user.onboardingCompletedAt, returnTo),
    };
  }

  async logout(res: Response, rawToken?: string) {
    await this.sessions.revokeByRawToken(rawToken);
    clearCookie(res, this.config, SESSION_COOKIE);
  }

  async logoutAll(res: Response, userId: string, rawToken?: string) {
    await this.sessions.revokeAllForUser(userId);
    // Also clear current cookie even if already revoked
    void rawToken;
    clearCookie(res, this.config, SESSION_COOKIE);
  }

  private async issueSessionCookie(
    res: Response,
    input: { userId: string; userAgent?: string; ip?: string },
  ) {
    const { rawToken, expiresAt } = await this.sessions.createSession(input);
    const maxAge = Math.max(expiresAt.getTime() - Date.now(), 0);
    setCookie(res, this.config, SESSION_COOKIE, rawToken, maxAge);
  }

  private postAuthRedirect(
    onboardingCompletedAt: Date | null,
    returnTo: string,
  ): string {
    if (!onboardingCompletedAt) {
      const params = new URLSearchParams();
      if (returnTo && returnTo !== '/games') {
        params.set('return_to', returnTo);
      }
      const qs = params.toString();
      return `${this.config.webOrigin}/onboarding${qs ? `?${qs}` : ''}`;
    }
    return `${this.config.webOrigin}${returnTo}`;
  }
}
