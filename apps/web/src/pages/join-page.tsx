import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { saveReturnTo } from '@/shared/lib/return-to';
import { useMe } from '@/features/auth/use-me';
import { ApiError } from '@/shared/api/types';

export function JoinByTokenPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const meQuery = useMe();

  const path = `/join/${token ?? ''}`;

  const continueJoin = () => {
    saveReturnTo(path);
    if (meQuery.isSuccess && meQuery.data) {
      // Phase 3 will show invite preview; for now keep context and guide user.
      navigate('/games');
      return;
    }
    navigate(`/auth?return_to=${encodeURIComponent(path)}`);
  };

  return (
    <section className="hero">
      <h1>Приглашение</h1>
      <p className="lede">
        Ссылка сохранена. После входа вы вернётесь сюда — без повторного ввода
        кода. Превью игры появится в Phase 3.
      </p>
      <p className="mono">Токен: {token}</p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={continueJoin}>
          {meQuery.isSuccess ? 'Продолжить' : 'Войти и продолжить'}
        </button>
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
  const [code, setCode] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const normalized = code.trim();
    if (!normalized) return;
    // Until invite API exists, treat code as opaque token path for return_to continuity.
    const path = `/join/${encodeURIComponent(normalized)}`;
    saveReturnTo(path);

    const unauthorized =
      meQuery.isError &&
      meQuery.error instanceof ApiError &&
      meQuery.error.status === 401;

    if (meQuery.isSuccess && meQuery.data) {
      navigate(path);
      return;
    }
    if (unauthorized || meQuery.isError || !meQuery.data) {
      navigate(`/auth?return_to=${encodeURIComponent(path)}`);
    }
  };

  return (
    <section className="hero">
      <h1>Присоединиться</h1>
      <p className="lede">Введите код приглашения. Сами игры подключим в Phase 3.</p>
      <form className="form" onSubmit={onSubmit}>
        <label className="field">
          <span>Код</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            placeholder="Например, AB12CD"
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Продолжить
        </button>
      </form>
    </section>
  );
}
