import { useId } from 'react';
import { usePrefersReducedMotion } from '@/shared/lib/motion';
import { useSnowPreference } from '@/shared/lib/snow';
import { BrandIcon } from '@/shared/ui/brand-icons';

export function SnowSettings() {
  const [enabled, setEnabled] = useSnowPreference();
  const reducedMotion = usePrefersReducedMotion();
  const descriptionId = useId();

  return (
    <section className="flow-panel snow-settings" aria-label="Оформление">
      <h2 className="type-section">Оформление</h2>
      <div className="snow-settings-row">
        <BrandIcon name="flake" size={32} />
        <div className="snow-settings-copy">
          <p className="snow-settings-title">Снег</p>
          <p id={descriptionId} className="snow-settings-description">
            {reducedMotion
              ? 'Снег приостановлен: в системе включено уменьшение движения.'
              : 'Немного зимы на фоне. Выбор сохранится на этом устройстве.'}
          </p>
        </div>
        <button
          type="button"
          className="settings-switch"
          role="switch"
          aria-label="Снег"
          aria-checked={enabled}
          aria-describedby={descriptionId}
          onClick={() => setEnabled(!enabled)}
        >
          <span className="settings-switch-track" aria-hidden="true">
            <span />
          </span>
          <span className="settings-switch-state" aria-hidden="true">
            {enabled ? 'Вкл' : 'Выкл'}
          </span>
        </button>
      </div>
    </section>
  );
}
