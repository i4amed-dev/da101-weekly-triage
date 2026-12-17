const paths = {
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h1m3 0h1m3 0h.1M8 17.5h1m3 0h1"/></>,
  users: <><circle cx="9" cy="8" r="3.4"/><path d="M2.5 20v-1.6c0-3 2.9-4.9 6.5-4.9s6.5 1.9 6.5 4.9V20m0-15.3a3.5 3.5 0 0 1 0 6.6m2 2.9c2.6.5 4 2 4 4.4V20"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 16v-4.8h-1M12 7.6h.01" strokeWidth="2.2"/></>,
  down: <path d="m6 9 6 6 6-6"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  high: <path d="m5 12 7-7 7 7M5 19l7-7 7 7" strokeWidth="2.4"/>,
  review: <path d="M5 9h14M5 15h14" strokeWidth="2.4"/>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 5.5A2.5 2.5 0 0 0 13 3H5.5A2.5 2.5 0 0 0 3 5.5V13a2.5 2.5 0 0 0 2.5 2.5"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
  draft: <><path d="M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6"/><path d="m16 5 3 3M9 15l.8-3.8 8.1-8.1a2.1 2.1 0 0 1 3 3l-8.1 8.1z"/></>,
  quiz: <><circle cx="12" cy="12" r="8.75"/><path d="M9.2 9.4c.4-3.6 6.1-3.3 5.7.3-.25 1.9-2.9 2-2.9 4m0 3.1h.01"/></>,
  assignment: <path d="M5 5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2ZM14 3v5h5M9 12h6m-6 4h4"/>,
  exam: <><rect x="4.5" y="5" width="15" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1" fill="white"/><path d="m9 14 2 2 4-5"/></>,
}

export function Icon({ name, size = 18 }: { name: keyof typeof paths, size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export function Kestrel() {
  return <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <path fill="#5142d4" d="M2 3.5h8L18 14 10.3 23 2 3.5Z"/>
    <path fill="#8275f7" d="M11.8 23 26.1 3.5H35l-18.5 22L7 33l4.8-10Z"/>
    <path fill="#362998" d="m21 18 12 14h-9L16.5 25.5 21 18Z"/>
  </svg>
}
