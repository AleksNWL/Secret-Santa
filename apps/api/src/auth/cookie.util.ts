import { CookieOptions, Response } from 'express';
import { AppConfigService } from '../config/app-config.service';

export function baseCookieOptions(config: AppConfigService): CookieOptions {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax',
    path: '/',
  };
}

export function setCookie(
  res: Response,
  config: AppConfigService,
  name: string,
  value: string,
  maxAgeMs: number,
) {
  res.cookie(name, value, {
    ...baseCookieOptions(config),
    maxAge: maxAgeMs,
  });
}

export function clearCookie(
  res: Response,
  config: AppConfigService,
  name: string,
) {
  res.clearCookie(name, baseCookieOptions(config));
}
