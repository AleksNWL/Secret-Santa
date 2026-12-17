import type { GameHub } from './types';
import type { updateGift } from './api';

type Props = {
  me: NonNullable<GameHub['myMembership']>;
  pending: boolean;
  onGift: (payload: Parameters<typeof updateGift>[1]) => void;
};

export function GiftProgress({ me, pending, onGift }: Props) {
  function confirmGift(direction: 'giftGiven' | 'giftReceived') {
    const question =
      direction === 'giftGiven'
        ? 'Ты уже вручил подарок получателю?'
        : 'Ты уже получил свой подарок от Санты?';
    if (
      window.confirm(question + ' Самостоятельно снять отметку не получится.')
    ) {
      onGift({ [direction]: true });
    }
  }
  return (
    <div className="hub-gift">
      <strong>🎁 Я дарю</strong>
      {me.giftGivenAt ? (
        <p className="status-ok">✓ Подарок вручён</p>
      ) : (
        <>
          <p className="muted">
            {me.giftReadyAt
              ? 'Подарок готов'
              : me.giftSelectedAt
                ? 'Подарок выбран'
                : 'Пока без отметок'}
          </p>
          <div className="actions">
            {!me.giftSelectedAt && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={pending}
                onClick={() => onGift({ giftSelected: true })}
              >
                Выбрал подарок
              </button>
            )}
            {!me.giftReadyAt && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={pending}
                onClick={() => onGift({ giftReady: true })}
              >
                Подарок готов
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pending}
              onClick={() => confirmGift('giftGiven')}
            >
              Я вручил подарок
            </button>
          </div>
        </>
      )}
      <strong>🎄 Мне дарят</strong>
      {me.giftReceivedAt ? (
        <p className="status-ok">✓ Свой подарок получен</p>
      ) : (
        <button
          type="button"
          className="btn btn-secondary"
          disabled={pending}
          onClick={() => confirmGift('giftReceived')}
        >
          Я получил свой подарок
        </button>
      )}
    </div>
  );
}
