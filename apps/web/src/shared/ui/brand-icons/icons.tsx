/** Flat geometric brand marks — palette via CSS currentColor / .brand-icon fills. */

type SvgProps = {
  className?: string;
};

export function IconEnvelope({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect className="bi-fill" x="4" y="12" width="40" height="28" rx="3" />
      <path className="bi-accent" d="M4 14.5 24 28 44 14.5V12H4v2.5Z" />
      <path className="bi-ink" d="M4 40 18.5 26.5M44 40 29.5 26.5" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconSeal({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle className="bi-fill" cx="24" cy="22" r="14" />
      <circle className="bi-accent" cx="24" cy="22" r="8" />
      <path
        className="bi-ink"
        d="M16 34.5c2.2 4 5.2 7.5 8 9.5 2.8-2 5.8-5.5 8-9.5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle className="bi-cream" cx="24" cy="22" r="3.2" />
    </svg>
  );
}

export function IconGift({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect className="bi-fill" x="8" y="18" width="32" height="24" rx="3" />
      <rect className="bi-accent" x="8" y="18" width="32" height="7" rx="2" />
      <rect className="bi-cream" x="21.5" y="18" width="5" height="24" />
      <path className="bi-ink" d="M24 18c-3.5-6-9-7-11-4.5C10.5 16.5 14 20 24 18Z" />
      <path className="bi-ink" d="M24 18c3.5-6 9-7 11-4.5C37.5 16.5 34 20 24 18Z" />
    </svg>
  );
}

export function IconTag({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-fill"
        d="M8 18.5V8h10.5L40 29.5 29.5 40 8 18.5Z"
      />
      <circle className="bi-cream" cx="15.5" cy="15.5" r="3" />
      <path className="bi-accent" d="M22 20.5 34.5 33" strokeWidth="2.5" strokeLinecap="round" />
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
      <path
        className="bi-ink"
        d="M24 6v36M10.5 14.5 37.5 33.5M37.5 14.5 10.5 33.5"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
      <path
        className="bi-accent"
        d="M24 12.5 20 9.5M24 12.5 28 9.5M24 35.5 20 38.5M24 35.5 28 38.5M14.5 17 11 18.5M14.5 17 15.5 13M33.5 31 37 29.5M33.5 31 32.5 35M33.5 17 37 18.5M33.5 17 32.5 13M14.5 31 11 29.5M14.5 31 15.5 35"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle className="bi-fill" cx="24" cy="24" r="3.25" />
    </svg>
  );
}

export function IconMask({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        className="bi-ink"
        d="M6 22c0-2 1.5-5 5.5-7.5C15.5 12 19.5 11 24 11s8.5 1 12.5 3.5C40.5 17 42 20 42 22c0 3.5-2.2 6.2-5.5 7.2-2 .6-3.7.3-5.2-.8L28 31.5c-1.2 1.2-2.5 1.8-4 1.8s-2.8-.6-4-1.8L16.7 28.4c-1.5 1.1-3.2 1.4-5.2.8C8.2 28.2 6 25.5 6 22Z"
      />
      <ellipse className="bi-cream" cx="16.5" cy="21.5" rx="4.2" ry="3.2" />
      <ellipse className="bi-cream" cx="31.5" cy="21.5" rx="4.2" ry="3.2" />
    </svg>
  );
}

export function IconRibbon({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path className="bi-fill" d="M18 8h12v32H18z" />
      <path className="bi-accent" d="M10 10c6 4 8 10 8 14H10c0-5 2-10 0-14Z" />
      <path className="bi-accent" d="M38 10c-6 4-8 10-8 14h8c0-5-2-10 0-14Z" />
      <circle className="bi-cream" cx="24" cy="24" r="4" />
    </svg>
  );
}
