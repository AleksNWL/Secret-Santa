import { Module, forwardRef } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { OAuthStateService } from './oauth-state.service';
import { SessionService } from './session.service';
import { YandexOAuthService } from './yandex-oauth.service';
import { SessionGuard } from './guards/session.guard';
import { OnboardedGuard } from './guards/onboarded.guard';

@Module({
  imports: [forwardRef(() => UsersModule)],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionService,
    OAuthStateService,
    YandexOAuthService,
    SessionGuard,
    OnboardedGuard,
  ],
  exports: [
    SessionService,
    SessionGuard,
    OnboardedGuard,
    YandexOAuthService,
  ],
})
export class AuthModule {}
