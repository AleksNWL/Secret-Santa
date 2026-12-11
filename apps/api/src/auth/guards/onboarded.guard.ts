import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from '../../common/errors/app-error';
import { AuthedRequest } from '../decorators/current-user.decorator';

@Injectable()
export class OnboardedGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    if (!request.user?.onboardingCompletedAt) {
      throw new AppError(
        'FORBIDDEN',
        'Onboarding must be completed',
        403,
      );
    }
    return true;
  }
}
