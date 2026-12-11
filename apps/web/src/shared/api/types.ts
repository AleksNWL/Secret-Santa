export type ApiErrorCode =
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
  | 'RECIPIENT_NOT_REVEALED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export type ApiErrorBody = {
  code?: ApiErrorCode | string;
  message?: string;
  details?: unknown;
};

export class ApiError extends Error {
  readonly code: ApiErrorCode | string;
  readonly status: number;
  readonly details?: unknown;

  constructor(options: {
    code: ApiErrorCode | string;
    message: string;
    status: number;
    details?: unknown;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.code = options.code;
    this.status = options.status;
    this.details = options.details;
  }
}
