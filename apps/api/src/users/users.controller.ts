import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Response } from 'express';
import { z } from 'zod';
import { AppError } from '../common/errors/app-error';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { clearCookie } from '../auth/cookie.util';
import { SESSION_COOKIE } from '../auth/auth.constants';
import { AppConfigService } from '../config/app-config.service';
import { UsersService } from './users.service';

const optionalAvatarUrl = z
  .union([z.string().url(), z.literal(''), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === '' || value === null) return null;
    return value;
  });

const onboardingSchema = z.object({
  displayName: z.string().min(1).max(80),
  avatarUrl: optionalAvatarUrl,
});

const profileSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  avatarUrl: optionalAvatarUrl,
});

@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly config: AppConfigService,
  ) {}

  @Get('me')
  @UseGuards(SessionGuard)
  async me(@CurrentUser() user: SessionUser) {
    return this.users.toPublicUser(user);
  }

  @Patch('me/onboarding')
  @UseGuards(SessionGuard)
  async onboarding(
    @CurrentUser() user: SessionUser,
    @Body() body: unknown,
  ) {
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid onboarding payload',
        400,
        parsed.error.flatten(),
      );
    }

    const updated = await this.users.completeOnboarding(user.id, parsed.data);
    return this.users.toPublicUser(updated);
  }

  @Patch('me')
  @UseGuards(SessionGuard, OnboardedGuard)
  async updateProfile(
    @CurrentUser() user: SessionUser,
    @Body() body: unknown,
  ) {
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid profile payload',
        400,
        parsed.error.flatten(),
      );
    }

    const updated = await this.users.updateProfile(user.id, parsed.data);
    return this.users.toPublicUser(updated);
  }

  @Post('me/avatar')
  @UseGuards(SessionGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    }),
  )
  async uploadAvatar(
    @CurrentUser() user: SessionUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new AppError('VALIDATION_ERROR', 'Прикрепите файл изображения', 400);
    }
    const updated = await this.users.uploadAvatar(user.id, file);
    return this.users.toPublicUser(updated);
  }

  @Delete('me/avatar')
  @UseGuards(SessionGuard)
  async deleteAvatar(@CurrentUser() user: SessionUser) {
    const updated = await this.users.clearAvatar(user.id);
    return this.users.toPublicUser(updated);
  }

  @Delete('me')
  @UseGuards(SessionGuard)
  async deleteMe(
    @CurrentUser() user: SessionUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.users.deleteAccount(user.id);
    clearCookie(res, this.config, SESSION_COOKIE);
    return { ok: true };
  }
}
