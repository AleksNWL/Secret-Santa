import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { SessionUser } from '../session.service';

export type AuthedRequest = Request & {
  user?: SessionUser;
  sessionToken?: string;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SessionUser => {
    const request = ctx.switchToHttp().getRequest<AuthedRequest>();
    return request.user as SessionUser;
  },
);
