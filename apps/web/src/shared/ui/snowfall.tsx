/** Decorative snowfall — pure CSS flakes, aria-hidden. */
const FLAKES = [
  { left: '4%', delay: '0s', duration: '11s', size: 3, drift: '-18px', opacity: 0.55 },
  { left: '12%', delay: '1.4s', duration: '13s', size: 5, drift: '22px', opacity: 0.4 },
  { left: '21%', delay: '3.1s', duration: '10s', size: 2, drift: '-12px', opacity: 0.7 },
  { left: '33%', delay: '0.6s', duration: '14s', size: 4, drift: '16px', opacity: 0.45 },
  { left: '41%', delay: '2.2s', duration: '12s', size: 3, drift: '-24px', opacity: 0.5 },
  { left: '52%', delay: '4s', duration: '15s', size: 6, drift: '10px', opacity: 0.35 },
  { left: '63%', delay: '1.1s', duration: '11s', size: 2, drift: '-8px', opacity: 0.65 },
  { left: '72%', delay: '2.8s', duration: '13s', size: 4, drift: '20px', opacity: 0.42 },
  { left: '81%', delay: '0.3s', duration: '9s', size: 3, drift: '-14px', opacity: 0.58 },
  { left: '88%', delay: '3.6s', duration: '16s', size: 5, drift: '12px', opacity: 0.38 },
  { left: '94%', delay: '1.9s', duration: '12s', size: 2, drift: '-20px', opacity: 0.6 },
  { left: '27%', delay: '5s', duration: '14s', size: 3, drift: '8px', opacity: 0.48 },
  { left: '58%', delay: '4.5s', duration: '10s', size: 4, drift: '-16px', opacity: 0.44 },
  { left: '76%', delay: '2.4s', duration: '15s', size: 2, drift: '14px', opacity: 0.52 },
] as const;

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden>
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            ['--flake-drift' as string]: flake.drift,
          }}
        />
      ))}
    </div>
  );
}
