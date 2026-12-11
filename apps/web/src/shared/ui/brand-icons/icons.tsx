/** Flat geometric brand marks — palette via CSS currentColor / .brand-icon fills. */

type SvgProps = {
  className?: string;
};

export function IconEnvelope({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-fill"
        d="M4 15v22l14-11L4 15Zm40 0v22L30 26l14-11ZM7 40h34L27.5 28.5 24 31l-3.5-2.5L7 40Z"
      />
      <path className="bi-accent" d="M5 12h38L24 27 5 12Z" />
    </svg>
  );
}

export function IconTree({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect className="bi-accent" x="21" y="36" width="6" height="8" rx="1.5" />
      <path d="m24 9 10 13h-5l10 15H9l10-15h-5L24 9Z" className="bi-pine" />
      <path
        className="bi-accent"
        d="m24 2 2.1 4.3 4.8.7-3.5 3.4.8 4.8-4.2-2.3-4.2 2.3.8-4.8L17.1 7l4.8-.7L24 2Z"
      />
      <path
        className="bi-accent"
        d="M18 23c3 3 7 5 13 6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle className="bi-fill" cx="22" cy="19" r="2" />
      <circle className="bi-fill" cx="17" cy="31" r="2" />
      <circle className="bi-cream" cx="29" cy="33" r="2" />
    </svg>
  );
}

export function IconGift({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect className="bi-fill" x="8" y="18" width="32" height="24" rx="3" />
      <rect className="bi-accent" x="8" y="18" width="32" height="7" rx="2" />
      <rect className="bi-cream" x="21.5" y="18" width="5" height="24" />
      <path
        className="bi-accent"
        fillRule="evenodd"
        d="M24 18C10 20 6 9 13 7c6-2 10 5 11 11Zm-4-3c-6-8-11-3 0 0ZM24 18C38 20 42 9 35 7c-6-2-10 5-11 11Zm4-3c6-8 11-3 0 0Z"
      />
    </svg>
  );
}

export function IconTag({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-fill"
        fillRule="evenodd"
        d="M8 18.5V8h10.5L40 29.5 29.5 40 8 18.5ZM18.5 15.5a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z"
      />
      <path
        className="bi-accent"
        d="M22 20.5 34.5 33"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconStar({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-fill"
        d="M24 4.5 28.8 17.2 42 18.2 32.2 27.3 35.2 40.5 24 33.6 12.8 40.5 15.8 27.3 6 18.2 19.2 17.2 24 4.5Z"
      />
      <circle className="bi-cream" cx="24" cy="23" r="3" />
    </svg>
  );
}

export function IconFlake({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      {[0, 60, 120].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 24 24)`}>
          <path
            className="bi-ink"
            d="M24 5v38"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            className="bi-accent"
            d="m19 9 5 5 5-5M19 39l5-5 5 5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
      <circle className="bi-fill" cx="24" cy="24" r="3" />
    </svg>
  );
}

export function IconMask({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-ink"
        fillRule="evenodd"
        d="M6 22c0-2 1.5-5 5.5-7.5C15.5 12 19.5 11 24 11s8.5 1 12.5 3.5C40.5 17 42 20 42 22c0 3.5-2.2 6.2-5.5 7.2-2 .6-3.7.3-5.2-.8L28 31.5c-1.2 1.2-2.5 1.8-4 1.8s-2.8-.6-4-1.8L16.7 28.4c-1.5 1.1-3.2 1.4-5.2.8C8.2 28.2 6 25.5 6 22ZM12 21.5a4.5 3.5 0 1 0 9 0 4.5 3.5 0 1 0-9 0ZM27 21.5a4.5 3.5 0 1 0 9 0 4.5 3.5 0 1 0-9 0Z"
      />
    </svg>
  );
}

export function IconRibbon({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-fill"
        d="m21 23-9 18 8-2 4 5 3-19-6-2Zm6 0 9 18-8-2-4 5-3-19 6-2Z"
      />
      <path
        className="bi-fill"
        fillRule="evenodd"
        d="M22 20C10 6 4 8 4 19S16 31 24 25l2-5C34 6 44 8 44 19S32 31 24 25l-2-5Zm-4 0c-8-8-10-5-9 0 0 4 5 4 9 0Zm12 0c8-8 10-5 9 0 0 4-5 4-9 0Z"
      />
      <rect className="bi-accent" x="20" y="18" width="8" height="10" rx="3" />
    </svg>
  );
}
