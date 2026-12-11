import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from '../../common/errors/app-error';
import { SESSION_COOKIE } from '../auth.constants';
import { AuthedRequest } from '../decorators/current-user.decorator';
import { SessionService } from '../session.service';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const rawToken = request.cookies?.[SESSION_COOKIE] as string | undefined;
    const user = await this.sessions.resolveUser(rawToken);

    if (!user) {
      throw new AppError('UNAUTHORIZED', 'Authentication required', 401);
    }

    request.user = user;
    request.sessionToken = rawToken;
    return true;
  }
}
