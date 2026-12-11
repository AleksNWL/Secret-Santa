export type AppErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'INVITE_INACTIVE'
  | 'DRAW_NOT_ENOUGH_MEMBERS'
  | 'DRAW_ALREADY_DONE'
  | 'GAME_STATE_INVALID'
  | 'RECIPIENT_NOT_REVEALED';

export class AppError extends Error {
  constructor(
    public readonly code: AppErrorCode,
    message: string,
    public readonly statusCode: number = 400,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
