import type { ReactNode } from 'react';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { formatBudget, formatDateTime } from '@/shared/lib/dates';

export type InviteTicketData = {
  title: string;
  organizerName?: string;
  description?: string | null;
  memberCount?: number;
  budget: {
    type: string;
    currency: string;
    min: number | null;
    max: number | null;
  };
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  timezone: string;
  rulesText?: string | null;
  code?: string;
  url?: string;
  canJoin?: boolean;
};

type InviteTicketProps = {
  invite: InviteTicketData;
  actions?: ReactNode;
  compact?: boolean;
};

export function InviteTicket({ invite, actions, compact = false }: InviteTicketProps) {
  return (
    <article className={`invite-ticket${compact ? ' is-compact' : ''}`}>
      <div className="invite-ticket-perforation" aria-hidden />
      <div className="invite-ticket-stamp" aria-hidden>
        <BrandIcon name="tree" size={compact ? 36 : 44} />
      </div>

      <p className="invite-card-kicker">Секретное приглашение</p>
      <h2 className="invite-ticket-title">{invite.title}</h2>

      {invite.code ? <p className="hub-ticket-code">{invite.code}</p> : null}
      {invite.organizerName ? (
        <p className="muted">От {invite.organizerName}</p>
      ) : null}
      {invite.description && !compact ? (
        <p className="invite-ticket-desc">{invite.description}</p>
      ) : null}

      {!compact ? (
        <dl className="invite-ticket-meta">
          {invite.memberCount != null ? (
            <>
              <dt>Участников</dt>
              <dd>{invite.memberCount}</dd>
            </>
          ) : null}
          <dt>Бюджет</dt>
          <dd>{formatBudget(invite.budget)}</dd>
          <dt>Жеребьёвка</dt>
          <dd>{formatDateTime(invite.drawAt, invite.timezone)}</dd>
          <dt>Подготовка до</dt>
          <dd>{formatDateTime(invite.giftDeadlineAt, invite.timezone)}</dd>
          <dt>Вручение</dt>
          <dd>{formatDateTime(invite.exchangeAt, invite.timezone)}</dd>
        </dl>
      ) : (
        <p className="muted">
          {formatBudget(invite.budget)} · жеребьёвка{' '}
          {formatDateTime(invite.drawAt, invite.timezone)}
        </p>
      )}

      {invite.rulesText && !compact ? (
        <p className="muted">Правила: {invite.rulesText}</p>
      ) : null}
      {invite.url ? <p className="mono invite-ticket-url">{invite.url}</p> : null}
      {invite.canJoin === false ? (
        <p className="status-error">Сейчас вступить нельзя</p>
      ) : null}

      {actions ? <div className="invite-ticket-actions">{actions}</div> : null}
    </article>
  );
}
