import { Injectable, Logger } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { promises as fs } from 'node:fs';
import { join, resolve } from 'node:path';
import { AppConfigService } from '../config/app-config.service';
import { AppError } from '../common/errors/app-error';

const MAX_BYTES = 2 * 1024 * 1024;

type ImageKind = 'jpg' | 'png' | 'webp';

@Injectable()
export class AvatarStorageService {
  private readonly logger = new Logger(AvatarStorageService.name);
  private readonly root: string;

  constructor(private readonly config: AppConfigService) {
    this.root = resolve(process.cwd(), this.config.uploadsDir, 'avatars');
  }

  async saveUserAvatar(userId: string, file: Express.Multer.File) {
    if (!file?.buffer?.length) {
      throw new AppError('VALIDATION_ERROR', 'Файл не получен', 400);
    }
    if (file.size > MAX_BYTES || file.buffer.length > MAX_BYTES) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Файл слишком большой (макс. 2 МБ)',
        400,
      );
    }

    const kind = sniffImage(file.buffer);
    if (!kind) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Нужен JPEG, PNG или WebP',
        400,
      );
    }

    await fs.mkdir(this.root, { recursive: true });

    const digest = createHash('sha256')
      .update(file.buffer)
      .update(userId)
      .digest('hex')
      .slice(0, 12);
    const name = `${userId}-${digest}-${randomBytes(3).toString('hex')}.${kind}`;
    const absolute = join(this.root, name);
    await fs.writeFile(absolute, file.buffer, { mode: 0o644 });

    const publicPath = `/uploads/avatars/${name}`;
    return {
      publicPath,
      publicUrl: `${this.config.publicApiOrigin}${publicPath}`,
    };
  }

  async deleteManagedAvatar(avatarUrl: string | null | undefined) {
    if (!avatarUrl) return;
    const filename = managedFilename(avatarUrl, this.config.publicApiOrigin);
    if (!filename) return;

    const absolute = join(this.root, filename);
    try {
      await fs.unlink(absolute);
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code !== 'ENOENT') {
        this.logger.warn(`Failed to delete avatar ${filename}: ${String(error)}`);
      }
    }
  }
}

function sniffImage(buffer: Buffer): ImageKind | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'webp';
  }
  return null;
}

function managedFilename(avatarUrl: string, publicOrigin: string): string | null {
  try {
    if (avatarUrl.startsWith('/uploads/avatars/')) {
      return safeName(avatarUrl.slice('/uploads/avatars/'.length));
    }
    const url = new URL(avatarUrl);
    if (publicOrigin) {
      const origin = new URL(publicOrigin).origin;
      if (url.origin !== origin) return null;
    }
    const prefix = '/uploads/avatars/';
    if (!url.pathname.startsWith(prefix)) return null;
    return safeName(url.pathname.slice(prefix.length));
  } catch {
    return null;
  }
}

function safeName(name: string): string | null {
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return null;
  if (name.includes('..')) return null;
  return name;
}
