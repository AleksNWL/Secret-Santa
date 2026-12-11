import type { CSSProperties } from 'react';
import { useSnowPreference } from '@/shared/lib/snow';
import { usePrefersReducedMotion } from '@/shared/lib/motion';

export function Snowfall() {
  const reducedMotion = usePrefersReducedMotion();
  const [enabled] = useSnowPreference();

  return (
    <>
      {enabled && !reducedMotion ? (
        <div className="snowfall" aria-hidden="true">
          {Array.from({ length: 32 }, (_, index) => (
            <span
              className="snowflake"
              key={index}
              style={
                {
                  '--snow-x': `${(index * 37 + 7) % 100}%`,
                  '--snow-size': `${2 + (index % 4) * 1.5}px`,
                  '--snow-duration': `${14 + (index % 7) * 3}s`,
                  '--snow-delay': `${-index * 2.7}s`,
                  '--snow-drift': `${(index % 2 ? 1 : -1) * (18 + (index % 30))}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
