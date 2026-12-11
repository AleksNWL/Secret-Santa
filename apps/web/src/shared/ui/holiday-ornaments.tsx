/** Static ornaments keep the festive frame calm around forms and chats. */
export function HolidayOrnaments() {
  return (
    <svg
      className="holiday-ornaments"
      viewBox="0 0 240 150"
      width="240"
      height="150"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 0v42m78-42v74m76-74v31"
        stroke="var(--color-accent)"
        strokeWidth="1.5"
      />
      <path
        d="m32 40 5 11 12 2-9 9 2 12-10-6-11 6 2-12-9-9 13-2Z"
        fill="var(--color-accent)"
      />
      <rect
        x="104"
        y="70"
        width="12"
        height="9"
        rx="2"
        fill="var(--color-accent)"
      />
      <circle cx="110" cy="101" r="25" fill="var(--brand-cherry)" />
      <path
        d="M88 91c12 10 32 10 44 0m-44 20c12-10 32-10 44 0"
        stroke="var(--brand-gold)"
        strokeWidth="2"
      />
      <path
        d="M102 82a20 20 0 0 0-10 10"
        stroke="var(--brand-cream)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".55"
      />
      <rect
        x="181"
        y="29"
        width="10"
        height="7"
        rx="2"
        fill="var(--color-accent)"
      />
      <path
        d="M186 35c-27 20-27 37 0 48 27-11 27-28 0-48Z"
        fill="var(--color-secondary)"
      />
      <path
        d="m174 53 12 8 12-8m-24 14 12 7 12-7"
        stroke="var(--color-accent)"
        strokeWidth="1.5"
      />
      <path
        d="M221 98v14m-7-7h14M53 107v10m-5-5h10"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
