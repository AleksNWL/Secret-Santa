type GiftLoaderProps = {
  label?: string;
};

/** A sealed gift: decorative motion never implies a successful API response. */
export function GiftLoader({ label = 'Санта уже в пути…' }: GiftLoaderProps) {
  return (
    <div className="gift-loader" role="status" aria-live="polite">
      <svg
        className="gift-loader-art"
        viewBox="0 0 160 140"
        width="160"
        height="140"
        fill="none"
        aria-hidden="true"
      >
        <ellipse
          className="gift-loader-shadow"
          cx="80"
          cy="125"
          rx="36"
          ry="5"
          fill="currentColor"
        />
        <g
          className="gift-loader-sparkles"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M29 46v12m-6-6h12M132 68v10m-5-5h10M114 23v10m-5-5h10" />
          <circle
            cx="38"
            cy="91"
            r="2"
            fill="var(--color-accent)"
            stroke="none"
          />
        </g>
        <g className="gift-loader-box">
          <rect
            x="46"
            y="73"
            width="68"
            height="45"
            rx="5"
            fill="var(--brand-cherry)"
          />
          <path d="M46 78h68v8H46z" fill="var(--brand-ink)" opacity=".12" />
          <path d="M74 73h12v45H74z" fill="var(--brand-gold)" />
          <g className="gift-loader-lid">
            <path
              d="M80 65C52 65 52 42 65 46c9 3 15 19 15 19Zm0 0c28 0 28-23 15-19-9 3-15 19-15 19Z"
              stroke="var(--brand-gold)"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <rect
              x="41"
              y="63"
              width="78"
              height="17"
              rx="4"
              fill="var(--brand-red)"
            />
            <path d="M74 63h12v17H74z" fill="var(--brand-gold)" />
          </g>
        </g>
      </svg>
      <span className="gift-loader-label">{label}</span>
      <span className="gift-loader-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
