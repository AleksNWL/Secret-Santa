import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import { AppError } from '../common/errors/app-error';

export type YandexProfile = {
  id: string;
  login?: string;
  displayName?: string;
  realName?: string;
  firstName?: string;
  defaultAvatarId?: string;
  isAvatarEmpty?: boolean;
};

@Injectable()
export class YandexOAuthService {
  private readonly logger = new Logger(YandexOAuthService.name);

  constructor(private readonly config: AppConfigService) {}

  assertConfigured() {
    if (
      !this.config.yandexClientId ||
      !this.config.yandexClientSecret ||
      !this.config.yandexRedirectUri
    ) {
      throw new AppError(
        'INTERNAL_ERROR',
        'Yandex OAuth is not configured',
        500,
      );
    }
  }

  buildAuthorizeUrl(input: {
    state: string;
    codeChallenge: string;
    forceConfirm?: boolean;
  }): string {
    this.assertConfigured();
    const url = new URL('https://oauth.yandex.com/authorize');
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', this.config.yandexClientId);
    url.searchParams.set('redirect_uri', this.config.yandexRedirectUri);
    url.searchParams.set('state', input.state);
    url.searchParams.set('code_challenge', input.codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');
    // login + name + avatar — register these scopes in Yandex OAuth app
    url.searchParams.set(
      'scope',
      'login:info login:avatar login:email',
    );
    if (input.forceConfirm) {
      url.searchParams.set('force_confirm', 'yes');
    }
    return url.toString();
  }

  async exchangeCode(input: {
    code: string;
    codeVerifier: string;
  }): Promise<{ accessToken: string }> {
    this.assertConfigured();

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code: input.code,
      client_id: this.config.yandexClientId,
      client_secret: this.config.yandexClientSecret,
      redirect_uri: this.config.yandexRedirectUri,
      code_verifier: input.codeVerifier,
    });

    const response = await fetch('https://oauth.yandex.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      const text = await response.text();
      this.logger.warn(`Yandex token exchange failed: ${response.status}`);
      throw new AppError(
        'UNAUTHORIZED',
        'Failed to exchange Yandex authorization code',
        401,
        { status: response.status, body: text.slice(0, 200) },
      );
    }

    const data = (await response.json()) as {
      access_token?: string;
      error?: string;
    };

    if (!data.access_token) {
      throw new AppError('UNAUTHORIZED', 'Yandex token response is invalid', 401);
    }

    return { accessToken: data.access_token };
  }

  async fetchProfile(accessToken: string): Promise<YandexProfile> {
    const response = await fetch('https://login.yandex.ru/info?format=json', {
      headers: { Authorization: `OAuth ${accessToken}` },
    });

    if (!response.ok) {
      this.logger.warn(`Yandex profile fetch failed: ${response.status}`);
      throw new AppError(
        'UNAUTHORIZED',
        'Failed to load Yandex profile',
        401,
      );
    }

    const data = (await response.json()) as {
      id?: string | number;
      login?: string;
      display_name?: string;
      real_name?: string;
      first_name?: string;
      default_avatar_id?: string;
      is_avatar_empty?: boolean;
    };

    if (data.id === undefined || data.id === null) {
      throw new AppError('UNAUTHORIZED', 'Yandex profile has no id', 401);
    }

    return {
      id: String(data.id),
      login: data.login,
      displayName: data.display_name,
      realName: data.real_name,
      firstName: data.first_name,
      defaultAvatarId: data.default_avatar_id,
      isAvatarEmpty: data.is_avatar_empty,
    };
  }

  avatarUrlFromProfile(profile: YandexProfile): string | null {
    if (!profile.defaultAvatarId || profile.isAvatarEmpty) {
      return null;
    }
    return `https://avatars.yandex.net/get-yapic/${profile.defaultAvatarId}/islands-200`;
  }
}
