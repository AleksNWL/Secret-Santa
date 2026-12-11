import { Injectable } from '@nestjs/common';
import { Env, parseEnv } from './env.schema';

@Injectable()
export class AppConfigService {
  private readonly env: Env;

  constructor() {
    this.env = parseEnv(process.env);
  }

  get nodeEnv() {
    return this.env.NODE_ENV;
  }

  get isProduction() {
    return this.env.NODE_ENV === 'production';
  }

  get port() {
    return this.env.API_PORT;
  }

  get host() {
    return this.env.API_HOST;
  }

  get webOrigin() {
    return this.env.WEB_ORIGIN;
  }

  get databaseUrl() {
    return this.env.DATABASE_URL;
  }

  get sessionSecret() {
    return this.env.SESSION_SECRET;
  }

  get sessionTtlDays() {
    return this.env.SESSION_TTL_DAYS;
  }

  get cookieSecure() {
    if (this.env.COOKIE_SECURE !== undefined) {
      return this.env.COOKIE_SECURE;
    }
    return this.isProduction;
  }

  get yandexClientId() {
    return this.env.YANDEX_CLIENT_ID;
  }

  get yandexClientSecret() {
    return this.env.YANDEX_CLIENT_SECRET;
  }

  get yandexRedirectUri() {
    return this.env.YANDEX_REDIRECT_URI;
  }

  get publicApiOrigin() {
    if (this.env.PUBLIC_API_ORIGIN) {
      return this.env.PUBLIC_API_ORIGIN.replace(/\/$/, '');
    }
    try {
      if (this.env.YANDEX_REDIRECT_URI) {
        return new URL(this.env.YANDEX_REDIRECT_URI).origin;
      }
    } catch {
      /* ignore */
    }
    return `http://${this.host === '0.0.0.0' ? 'localhost' : this.host}:${this.port}`;
  }

  get uploadsDir() {
    return this.env.UPLOADS_DIR || 'uploads';
  }

  get enableDevAuth() {
    return !this.isProduction && this.env.ENABLE_DEV_AUTH;
  }
}
