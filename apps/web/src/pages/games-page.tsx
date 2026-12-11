import { Link } from 'react-router-dom';
import { useMe } from '@/features/auth/use-me';

export function GamesPage() {
  const meQuery = useMe();
  const name = meQuery.data?.displayName ?? 'друг';

  return (
    <section className="hero">
      <h1>Привет, {name}</h1>
      <p className="lede">
        Пока у вас нет игр. Создание и приглашения появятся в следующей фазе.
      </p>

      <div className="status-block">
        <p className="status-ok">Вы вошли в аккаунт. Можно перейти в профиль.</p>
      </div>

      <div className="actions">
        <Link className="btn btn-secondary" to="/profile">
          Профиль
        </Link>
      </div>
    </section>
  );
}
