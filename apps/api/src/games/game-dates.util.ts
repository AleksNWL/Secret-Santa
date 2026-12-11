import { AppError } from '../common/errors/app-error';

/** OQ-18 recommendation: drawAt < giftDeadlineAt ≤ exchangeAt */
export function assertGameDateOrder(input: {
  drawAt: Date;
  giftDeadlineAt: Date;
  exchangeAt: Date;
}) {
  if (!(input.drawAt < input.giftDeadlineAt)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'drawAt must be earlier than giftDeadlineAt',
      400,
    );
  }
  if (!(input.giftDeadlineAt <= input.exchangeAt)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'giftDeadlineAt must be earlier than or equal to exchangeAt',
      400,
    );
  }
}
