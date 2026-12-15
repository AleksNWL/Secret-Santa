import { GiftLoader } from '@/shared/ui/gift-loader';
import { FormEvent, useState } from 'react';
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

import { BrandIcon } from '@/shared/ui/brand-icons';
import { InviteTicket } from '@/shared/ui/invite-ticket';
import { useToast } from '@/shared/ui/toast-context';

export function JoinByTokenPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const meQuery = useMe();
  const { pushToast } = useToast();
  const path = `/join/${encodeURIComponent(token)}`;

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
        window.location.replace(`/auth?return_to=${encodeURIComponent(path)}`);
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
    return <GiftLoader label="Загружаем приглашение…" />;
  }

  if (previewQuery.isError || !previewQuery.data) {
    return (
      <section className="flow-page page-enter">
        <div className="empty-state">
          <BrandIcon name="envelope" size={48} />
          <h1 className="hub-title">Приглашение недоступно</h1>
          <p className="status-error">
            {previewQuery.error?.message ??
              'Ссылка недействительна или устарела'}
          </p>
          <Link className="btn btn-secondary" to="/join">
            Ввести код
          </Link>
        </div>
      </section>
    );
  }

  const invite = previewQuery.data;
  const authed = meQuery.isSuccess && Boolean(meQuery.data);

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="envelope" size={40} />
        <p className="eyebrow">Тебя зовут в игру</p>
        <h1 className="hub-title">Секретное приглашение</h1>
      </div>

      <InviteTicket
        invite={invite}
        actions={
          <>
            {authed && !meQuery.data?.onboardingCompleted ? (
              <Link
                className="btn btn-hero"
                to={`/onboarding?return_to=${encodeURIComponent(path)}`}
              >
                Заполнить профиль
              </Link>
            ) : authed ? (
              <button
                type="button"
                className="btn btn-hero"
                disabled={!invite.canJoin || joinMutation.isPending}
                onClick={() => joinMutation.mutate()}
              >
                {invite.canJoin
                  ? joinMutation.isPending
                    ? 'Вступаем…'
                    : 'Вступить'
                  : 'Вступление недоступно'}
              </button>
            ) : (
              <Link
                className="btn btn-hero"
                to={`/auth?return_to=${encodeURIComponent(path)}`}
              >
                Войти и вступить
              </Link>
            )}
            <Link className="btn btn-tertiary" to="/join">
              Ввести код
            </Link>
          </>
        }
      />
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
        const token = previewMutation.data?.token;
        const path = token ? `/join/${encodeURIComponent(token)}` : '/join';
        window.location.replace(`/auth?return_to=${encodeURIComponent(path)}`);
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
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="tree" size={40} />
        <p className="eyebrow">Есть код от друга?</p>
        <h1 className="hub-title">Присоединиться</h1>
        <p className="hub-desc">
          Введи код приглашения — покажем билет до входа.
        </p>
      </div>

      <form className="form flow-panel" onSubmit={onSubmit}>
        <label className="field">
          <span>Код</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            autoComplete="off"
            placeholder="AB12CD"
            className="code-input"
          />
        </label>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={previewMutation.isPending}
        >
          {previewMutation.isPending ? 'Ищем…' : 'Найти игру'}
        </button>
      </form>

      {invite ? (
        <InviteTicket
          invite={invite}
          actions={
            authed && !meQuery.data?.onboardingCompleted ? (
              <Link
                className="btn btn-hero"
                to={`/onboarding?return_to=${encodeURIComponent(`/join/${invite.token}`)}`}
              >
                Заполнить профиль
              </Link>
            ) : authed ? (
              <button
                type="button"
                className="btn btn-hero"
                disabled={!invite.canJoin || joinMutation.isPending}
                onClick={() => joinMutation.mutate(invite.code)}
              >
                {joinMutation.isPending ? 'Вступаем…' : 'Вступить'}
              </button>
            ) : (
              <Link
                className="btn btn-hero"
                to={`/auth?return_to=${encodeURIComponent(`/join/${invite.token}`)}`}
              >
                Войти и вступить
              </Link>
            )
          }
        />
      ) : null}
    </section>
  );
}
