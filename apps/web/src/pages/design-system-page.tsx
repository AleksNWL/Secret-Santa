import { BrandIcon, BRAND_ICON_NAMES } from '@/shared/ui/brand-icons';
import { GiftLoader } from '@/shared/ui/gift-loader';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { SnowSettings } from '@/shared/ui/snow-settings';

const ICON_DESCRIPTIONS = {
  envelope: ['Конверт', 'Письмо с закрытым клапаном'],
  tree: ['Ёлка', 'Звезда, хвоя и игрушки'],
  gift: ['Подарок', 'Коробка с лентой и бантом'],
  tag: ['Бирка', 'Ярлык с отверстием'],
  star: ['Звезда', 'Пять лучей'],
  flake: ['Снежинка', 'Шесть симметричных лучей'],
  mask: ['Маска', 'Маска с прорезями для глаз'],
  ribbon: ['Бант', 'Две петли, узел и концы ленты'],
} as const;

const COLOR_SWATCHES = [
  ['bg', 'var(--color-bg)'],
  ['surface', 'var(--color-surface)'],
  ['surface-elevated', 'var(--color-surface-elevated)'],
  ['primary', 'var(--color-primary)'],
  ['primary-pressed', 'var(--color-primary-pressed)'],
  ['secondary', 'var(--color-secondary)'],
  ['accent', 'var(--color-accent)'],
  ['accent-soft', 'var(--color-accent-soft)'],
  ['ink', 'var(--color-ink)'],
  ['ink-secondary', 'var(--color-ink-secondary)'],
  ['ink-muted', 'var(--color-ink-muted)'],
  ['border', 'var(--color-border)'],
  ['ok', 'var(--color-ok)'],
  ['warning', 'var(--color-warning)'],
  ['error', 'var(--color-error)'],
] as const;

export function DesignSystemPage() {
  return (
    <section className="ds-preview hero">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Dev only</p>
          <h1>Design system</h1>
          <p className="lede">
            Cheeky Editorial Ops — токены, тип, primitives, иконки.
          </p>
        </div>
        <ThemeToggle />
      </div>

      <section className="ds-section">
        <h2 className="type-section">Подарок в пути</h2>
        <GiftLoader label="Санта уже в пути…" />
      </section>

      <section className="ds-section">
        <h2 className="type-section">Colors</h2>
        <div className="ds-swatch-grid">
          {COLOR_SWATCHES.map(([name, value]) => (
            <div key={name} className="ds-swatch">
              <span className="ds-swatch-chip" style={{ background: value }} />
              <span className="type-caption">{name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Typography</h2>
        <div className="ds-stack">
          <p className="type-display">Display — интрига праздника</p>
          <p className="type-page">Page heading — Тайный Санта</p>
          <p className="type-section">Section — подготовка подарка</p>
          <p className="type-body">
            Body — основной текст интерфейса, кириллица Manrope.
          </p>
          <p className="type-body-sm">Body small — вторичные пояснения.</p>
          <p className="type-caption">Caption — мета и подписи</p>
          <p className="type-label">Label — поле формы</p>
          <p className="type-button">Button label</p>
          <p className="type-numeric">12:24</p>
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Buttons</h2>
        <div className="actions" style={{ marginTop: 0 }}>
          <button type="button" className="btn btn-primary">
            Primary
          </button>
          <button type="button" className="btn btn-secondary">
            Secondary
          </button>
          <button type="button" className="btn btn-tertiary">
            Tertiary
          </button>
          <button type="button" className="btn btn-danger">
            Destructive
          </button>
          <button type="button" className="btn btn-hero">
            Hero CTA
          </button>
          <button type="button" className="btn btn-icon" aria-label="Icon">
            <BrandIcon name="star" size={18} tone="ink" />
          </button>
          <button type="button" className="btn btn-primary" disabled>
            Disabled
          </button>
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Fields</h2>
        <form className="form" onSubmit={(event) => event.preventDefault()}>
          <label className="field">
            <span>Название игры</span>
            <input defaultValue="Офисный заговор" />
          </label>
          <label className="field">
            <span>Пожелания</span>
            <textarea defaultValue="Что-нибудь тёплое и с характером." />
          </label>
          <label className="field field-invalid">
            <span>Бюджет</span>
            <input defaultValue="-1" />
            <span className="field-error">Укажи нормальную сумму</span>
          </label>
        </form>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Surfaces & badges</h2>
        <div className="ds-stack">
          <div className="surface">
            <strong>Surface</strong>
            <p className="muted">Базовая бумага</p>
          </div>
          <div className="surface-elevated">
            <strong>Surface elevated</strong>
            <p className="muted">Модалки и карточки</p>
          </div>
          <div className="surface surface-accent">
            <strong>Surface accent</strong>
            <p className="muted">Акцентная кромка</p>
          </div>
          <div className="ds-inline">
            <span className="badge">Обычный</span>
            <span className="badge badge-attention">Важно</span>
            <span className="badge badge-success">Готово</span>
            <span className="badge badge-muted">Тихо</span>
          </div>
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Toast</h2>
        <div className="ds-stack">
          <div className="toast">
            <p className="toast-title">Письмо на месте</p>
            <p className="toast-description">Default / gold rail</p>
          </div>
          <div className="toast toast-success">
            <p className="toast-title">Миссия выполнена</p>
            <p className="toast-description">Success tone</p>
          </div>
          <div className="toast toast-error">
            <p className="toast-title">Не вышло открыть</p>
            <p className="toast-description">Error tone</p>
          </div>
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Avatar</h2>
        <div className="ds-inline">
          <span className="avatar avatar-sm">А</span>
          <span className="avatar avatar-md">Б</span>
          <span className="avatar avatar-lg avatar-ring">В</span>
          <img className="avatar avatar-md" src="/logo.png" alt="" />
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Brand icons</h2>
        <p className="muted">Цветная 40px · ink 24px · muted 16px</p>
        <div className="ds-icon-grid">
          {BRAND_ICON_NAMES.map((name) => (
            <div key={name} className="ds-icon-card">
              <div className="ds-inline">
                <BrandIcon
                  name={name}
                  size={40}
                  title={ICON_DESCRIPTIONS[name][0]}
                />
                <BrandIcon name={name} size={24} tone="ink" />
                <BrandIcon name={name} size={16} tone="muted" />
              </div>
              <strong>{ICON_DESCRIPTIONS[name][0]}</strong>
              <span className="type-caption">{name}</span>
              <span className="type-caption">{ICON_DESCRIPTIONS[name][1]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-section">
        <h2 className="type-section">Настройка снега — компонент профиля</h2>
        <SnowSettings />
      </section>

      <section className="ds-section">
        <h2 className="type-section">Empty state</h2>
        <div className="empty-state">
          <BrandIcon name="mask" size={48} title="Пусто" />
          <p className="empty-state-title">Операция ещё не началась</p>
          <p>Создай игру или вступи по коду.</p>
          <div className="actions" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-primary">
              Создать игру
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}
