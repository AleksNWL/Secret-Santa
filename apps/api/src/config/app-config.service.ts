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
}
