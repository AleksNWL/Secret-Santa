import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/types';
import { useMe } from '@/features/auth/use-me';
import {
  joinByCode,
  joinByToken,
  previewInviteByCode,
  previewInviteByToken,
} from '@/features/games/api';
import { formatBudget, formatDateTime } from '@/shared/lib/dates';
import { saveReturnTo } from '@/shared/lib/return-to';
import { useToast } from '@/shared/ui/toast-context';

export function JoinByTokenPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const meQuery = useMe();
  const { pushToast } = useToast();
  const path = `/join/${token}`;

  useEffect(() => {
    saveReturnTo(path);
  }, [path]);

  const previewQuery = useQuery({
    queryKey: ['invitations', token],
    queryFn: () => previewInviteByToken(token),
    enabled: Boolean(token),
    retry: false,
  });

  const joinMutation = useMutation({
    mutationFn: () => joinByToken(token),
    onSuccess: (result) => {
      pushToast({
        title: result.alreadyMember ? 'Вы уже в игре' : 'Вы вступили в игру',
      });
      navigate(`/games/${result.gameId}`, { replace: true });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        navigate(`/auth?return_to=${encodeURIComponent(path)}`);
        return;
      }
      pushToast({
        tone: 'error',
        title: 'Не удалось вступить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (previewQuery.isLoading) {
    return <p className="lede">Загружаем приглашение…</p>;
  }

  if (previewQuery.isError || !previewQuery.data) {
    return (
      <section className="hero">
        <h1>Приглашение недоступно</h1>
        <p className="status-error">
          {previewQuery.error?.message ?? 'Ссылка недействительна'}
        </p>
        <Link className="btn btn-secondary" to="/join">
          Ввести код
        </Link>
      </section>
    );
  }

  const invite = previewQuery.data;
  const authed = meQuery.isSuccess && Boolean(meQuery.data);

  return (
    <section className="hero">
      <h1>{invite.title}</h1>
      <InviteDetails invite={invite} />
      <div className="actions">
        {authed ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!invite.canJoin || joinMutation.isPending}
            onClick={() => joinMutation.mutate()}
          >
            {invite.canJoin ? 'Вступить' : 'Вступление недоступно'}
          </button>
        ) : (
          <Link
            className="btn btn-primary"
            to={`/auth?return_to=${encodeURIComponent(path)}`}
          >
            Войти и вступить
          </Link>
        )}
        <Link className="btn btn-secondary" to="/join">
          Ввести код
        </Link>
      </div>
    </section>
  );
}

export function JoinByCodePage() {
  const navigate = useNavigate();
  const meQuery = useMe();
  const { pushToast } = useToast();
  const [code, setCode] = useState('');

  const previewMutation = useMutation({
    mutationFn: previewInviteByCode,
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Код не найден',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const joinMutation = useMutation({
    mutationFn: joinByCode,
    onSuccess: (result) => {
      pushToast({
        title: result.alreadyMember ? 'Вы уже в игре' : 'Вы вступили в игру',
      });
      navigate(`/games/${result.gameId}`, { replace: true });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        const path = `/join/${encodeURIComponent(code.trim().toUpperCase())}`;
        saveReturnTo(path);
        navigate(`/auth?return_to=${encodeURIComponent(path)}`);
        return;
      }
      pushToast({
        tone: 'error',
        title: 'Не удалось вступить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    previewMutation.mutate(normalized);
  };

  const invite = previewMutation.data;
  const authed = meQuery.isSuccess && Boolean(meQuery.data);

  return (
    <section className="hero">
      <h1>Присоединиться</h1>
      <p className="lede">Введите код приглашения от организатора.</p>

      <form className="form" onSubmit={onSubmit}>
        <label className="field">
          <span>Код</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            autoComplete="off"
            placeholder="AB12CD"
          />
        </label>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={previewMutation.isPending}
        >
          Найти игру
        </button>
      </form>

      {invite ? (
        <div className="stack-gap" style={{ marginTop: '1.5rem' }}>
          <h2>{invite.title}</h2>
          <InviteDetails invite={invite} />
          <div className="actions">
            {authed ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!invite.canJoin || joinMutation.isPending}
                onClick={() => joinMutation.mutate(invite.code)}
              >
                Вступить
              </button>
            ) : (
              <Link
                className="btn btn-primary"
                to={`/auth?return_to=${encodeURIComponent(`/join/${invite.token}`)}`}
                onClick={() => saveReturnTo(`/join/${invite.token}`)}
              >
                Войти и вступить
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function InviteDetails({
  invite,
}: {
  invite: {
    organizerName: string;
    description: string | null;
    memberCount: number;
    budget: { type: string; currency: string; min: number | null; max: number | null };
    drawAt: string;
    giftDeadlineAt: string;
    exchangeAt: string;
    timezone: string;
    rulesText: string | null;
    canJoin: boolean;
  };
}) {
  return (
    <div className="status-block stack-gap">
      <p>Организатор: {invite.organizerName}</p>
      {invite.description ? <p>{invite.description}</p> : null}
      <p>Участников: {invite.memberCount}</p>
      <p>Бюджет: {formatBudget(invite.budget)}</p>
      <p>Жеребьёвка: {formatDateTime(invite.drawAt, invite.timezone)}</p>
      <p>Подготовка до: {formatDateTime(invite.giftDeadlineAt, invite.timezone)}</p>
      <p>Вручение: {formatDateTime(invite.exchangeAt, invite.timezone)}</p>
      {invite.rulesText ? <p>Правила: {invite.rulesText}</p> : null}
      {!invite.canJoin ? (
        <p className="status-error">Сейчас вступить нельзя</p>
      ) : null}
    </div>
  );
}
