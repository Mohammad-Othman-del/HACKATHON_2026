// Small line-icon set drawn for this app. Usage: <Icon name="compass" />
const ICONS = {
  home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h13V10" /><path d="M10 19.5v-5a2 2 0 0 1 4 0v5" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  passport: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 16.5h6" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>,
  qr: <><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1" /><rect x="3.5" y="14" width="6.5" height="6.5" rx="1" /><path d="M14 14h3v3h-3zM20.5 14v.01M20.5 20.5h-3M20.5 17.5v3" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  calendar: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8.5 3v4M15.5 3v4" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  sparkle: <path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4-5.7-1.8L10.2 9zM19 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" />,
  download: <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14" />,
  cloudOff: <><path d="M3.5 3.5 20.5 20.5" /><path d="M8 7.2A6 6 0 0 1 17.8 10a4 4 0 0 1 2.3 6.8M17 18H7a4 4 0 0 1-1.6-7.7" /></>,
  print: <><path d="M7 8V4h10v4" /><rect x="4" y="8" width="16" height="8" rx="2" /><path d="M7 14h10v6H7z" /></>,
  lock: <><rect x="5.5" y="11" width="13" height="9" rx="2" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2" />,
  kids: <><circle cx="12" cy="7" r="3" /><path d="M6 20c0-4 2.5-6.5 6-6.5s6 2.5 6 6.5" /></>,
  map: <><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z" /><path d="M9 4v14M15 6v14" /></>,
  scan: <><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" /><path d="M4 12h16" /></>,
  chat: <path d="M4.5 5.5h15v10h-8l-4.5 4v-4h-2.5z" />,
  send: <path d="M4 12 20 4.5 15 20l-3-6.5z" />,
  image: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m4 17 5-4.5 3.5 3L15.5 13 20 17.5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  headphones: <><path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3" /><rect x="3.5" y="14" width="4" height="6" rx="1.5" /><rect x="16.5" y="14" width="4" height="6" rx="1.5" /></>,
  filter: <path d="M4 5.5h16l-6.2 7.2V19l-3.6 1.5v-7.8z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  // categories
  gates: <><path d="M5 21V10a7 7 0 0 1 14 0v11" /><path d="M9.5 21v-9a2.5 2.5 0 0 1 5 0v9M3 21h18" /></>,
  landmarks: <><path d="M4 21V8l2-1V5h2v2h3V5h2v2h3V5h2v2l2 1v13" transform="scale(.92) translate(1 1)" /><path d="M10 21v-4a2 2 0 0 1 4 0v4M3 21h18" /></>,
  religious: <><path d="M5 21v-7a7 7 0 0 1 14 0v7" /><path d="M12 7V3M3 21h18M10 21v-3a2 2 0 0 1 4 0v3" /></>,
  markets: <><path d="M4 9h16l-1 11H5z" /><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2" /></>,
  food: <><path d="M5 9h11v5a5.5 5.5 0 0 1-11 0z" /><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M12 3.5v2.5M4 20.5h13" /></>,
  crafts: <><path d="M9 3.5h6M10 3.5v3c-3 1.5-4.5 4-4.5 7 0 3.5 2 6.5 6.5 6.5s6.5-3 6.5-6.5c0-3-1.5-5.5-4.5-7v-3" /><path d="M6.5 12h11" /></>,
  shops: <><path d="M4 10 5.5 4h13L20 10" /><path d="M4 10a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 10M5.5 12.5V20h13v-7.5" /></>,
};

export default function Icon({ name, size = 22, className = "" }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || ICONS.shops}
    </svg>
  );
}
