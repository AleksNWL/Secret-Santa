import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AppError } from '../common/errors/app-error';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import {
  patchWishlistItemSchema,
  upsertWishesSchema,
  wishlistItemSchema,
} from './wishes.schemas';
import { WishesService } from './wishes.service';

@Controller('games/:id')
@UseGuards(SessionGuard, OnboardedGuard)
export class WishesController {
  constructor(private readonly wishes: WishesService) {}

  @Get('wishes/me')
  getMine(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.wishes.getMyWishes(gameId, user.id);
  }

  @Put('wishes/me')
  upsertMine(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Body() body: unknown,
  ) {
    const parsed = upsertWishesSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid wishes payload',
        400,
        parsed.error.flatten(),
      );
    }
    return this.wishes.upsertMyWishes(gameId, user.id, parsed.data);
  }

  @Post('wishlist/items')
  addItem(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Body() body: unknown,
  ) {
    const parsed = wishlistItemSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid wishlist item',
        400,
        parsed.error.flatten(),
      );
    }
    return this.wishes.addWishlistItem(gameId, user.id, parsed.data);
  }

  @Patch('wishlist/items/:itemId')
  updateItem(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() body: unknown,
  ) {
    const parsed = patchWishlistItemSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid wishlist item patch',
        400,
        parsed.error.flatten(),
      );
    }
    return this.wishes.updateWishlistItem(gameId, user.id, itemId, parsed.data);
  }

  @Delete('wishlist/items/:itemId')
  deleteItem(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.wishes.deleteWishlistItem(gameId, user.id, itemId);
  }

  @Get('recipient/wishes')
  recipientWishes(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.wishes.getRecipientWishes(gameId, user.id);
  }
}
