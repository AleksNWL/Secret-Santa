import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { OAUTH_COOKIE, SESSION_COOKIE } from './auth.constants';
import { SessionGuard } from './guards/session.guard';
import {
  AuthedRequest,
  CurrentUser,
} from './decorators/current-user.decorator';
import { SessionUser } from './session.service';
import { z } from 'zod';
import { AppError } from '../common/errors/app-error';

const devLoginSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  loginKey: z.string().min(1).max(64).optional(),
  returnTo: z.string().max(512).optional(),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('yandex')
  startYandex(
    @Query('return_to') returnTo: string | undefined,
    @Res() res: Response,
  ) {
    const url = this.auth.startYandexOAuth(res, returnTo);
    return res.redirect(url);
  }

  @Get('yandex/callback')
  async yandexCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') error: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const redirectTo = await this.auth.handleYandexCallback({
      code,
      state,
      error,
      oauthCookie: req.cookies?.[OAUTH_COOKIE] as string | undefined,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      res,
    });
    return res.redirect(redirectTo);
  }

  @Post('dev/login')
  async devLogin(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const parsed = devLoginSchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'Invalid body', 400, parsed.error.flatten());
    }

    const result = await this.auth.loginDev({
      displayName: parsed.data.displayName,
      loginKey: parsed.data.loginKey,
      returnTo: parsed.data.returnTo,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      res,
    });

    return result;
  }

  @Post('logout')
  @UseGuards(SessionGuard)
  async logout(
    @Req() req: AuthedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(res, req.cookies?.[SESSION_COOKIE] as string | undefined);
    return { ok: true };
  }

  @Post('logout-all')
  @UseGuards(SessionGuard)
  async logoutAll(
    @CurrentUser() user: SessionUser,
    @Req() req: AuthedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logoutAll(
      res,
      user.id,
      req.cookies?.[SESSION_COOKIE] as string | undefined,
    );
    return { ok: true };
  }
}
