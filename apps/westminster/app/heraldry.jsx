const symbols = {
  chamber: (
    <>
      <path d="m3 10 9-6 9 6M4 19h16M6 11v5m4-5v5m4-5v5m4-5v5M3 21h18" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14m6-12v14" />
    </>
  ),
  council: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20v-2a6 6 0 0 1 12 0v2m1-14a3 3 0 0 1 0 6m1 2c3 0 4 2 4 5" />
    </>
  ),
  book: (
    <>
      <path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14" />
    </>
  ),
  crown: (
    <>
      <path d="m3 6 4 4 5-6 5 6 4-4-3 11H6zM6 20h12" />
    </>
  ),
  purse: (
    <>
      <path d="m8 4 2 5h4l2-5-4 1zM9 9c-3 3-5 6-5 8 0 3 4 4 8 4s8-1 8-4c0-2-2-5-5-8z" />
    </>
  ),
  stability: (
    <>
      <path d="m12 3 8 3v6c0 5-5 8-8 10-3-2-8-5-8-10V6z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  diplomacy: (
    <>
      <path d="M4 21V4m0 1c5-4 9 4 15 0v10c-5 5-9-4-15 0" />
    </>
  ),
  seal: (
    <>
      <path d="M5 5h14v10M5 5v13h8M8 8h8m-8 3h5" />
      <circle cx="16.5" cy="16" r="3.5" />
      <path d="m14 19-1 3 3.5-1 3 1-1-3" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
    </>
  ),
  feather: (
    <>
      <path d="M4 21 16 8m-8 8c-2-5 4-14 12-13 1 8-5 15-12 13Z" />
    </>
  ),
  scales: (
    <>
      <path d="M12 3v16M4 7l8-2 8 2M7 20h10M5 8l-3 7h6zM19 8l-3 7h6z" />
    </>
  ),
  archive: (
    <>
      <path d="M4 5h16v4H4zM6 9v11h12V9m-8 4h4" />
    </>
  ),
  candle: (
    <>
      <path d="M9 12h6v8H9zM7 21h10m-5-11c-3-2-2-5 1-8 2 4 2 6-1 8Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 10h18m-12 4h3" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m16 8-2 6-6 2 2-6z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  down: <path d="m5 9 7 7 7-7" />,
  guide: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9c1-4 7-3 6 1 0 2-3 2-3 5m0 2v.1" />
    </>
  ),
  moon: (
    <>
      <path d="M19 15a8 8 0 0 1-9-11A9 9 0 1 0 20 15z" />
      <path d="M17 3v4m-2-2h4" />
    </>
  ),
  pin: (
    <>
      <path d="M18 10c0 5-6 11-6 11S6 15 6 10a6 6 0 1 1 12 0Z" />
      <circle cx="12" cy="10" r="2" />
    </>
  ),
  expand: (
    <>
      <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
    </>
  ),
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
};
export function Icon({ name, size = 20, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {symbols[name]}
    </svg>
  );
}
export function Rose({ size = 40, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden="true"
      {...props}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 72} 40 40)`}>
          <path
            d="M37 29C25 24 22 15 27 10c3-3 8-3 11 0 2-8 12-7 15-1 4 8-5 17-10 22"
            fill="currentColor"
          />
          <path
            d="m36 16 4 10 5-10"
            fill="none"
            stroke="var(--rose-line,#20362d)"
            strokeWidth="1.6"
          />
          <path d="m18 15 1 12 11 2Z" fill="currentColor" />
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 72 + 33} 40 40)`}
          d="M40 40c-12-5-13-14-7-16 4-2 7 2 7 4 2-5 7-6 9-3 3 5-2 12-9 15Z"
          fill="var(--rose-line,#20362d)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}
      <circle cx="40" cy="40" r="6" fill="currentColor" />
      <circle cx="40" cy="40" r="3" fill="var(--rose-line,#20362d)" />
    </svg>
  );
}
