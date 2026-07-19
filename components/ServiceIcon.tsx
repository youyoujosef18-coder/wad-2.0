const paths: Record<string, React.ReactNode> = {
  membrane: (
    <>
      <rect x="3" y="8" width="18" height="8" rx="4" />
      <path d="M7 8v8M11 8v8M15 8v8" strokeLinecap="round" />
    </>
  ),
  filter: (
    <>
      <path d="M5 4h14l-5 7v7l-4 2v-9L5 4Z" strokeLinejoin="round" />
    </>
  ),
  exchange: (
    <>
      <path d="M7 10 3 14l4 4M17 14l4-4-4-4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 14h13M21 10H8" strokeLinecap="round" />
    </>
  ),
  flask: (
    <>
      <path d="M10 3v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3" strokeLinecap="round" />
      <path d="M8 3h8M7.5 15h9" strokeLinecap="round" />
    </>
  ),
  zap: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" strokeLinejoin="round" />,
  recycle: (
    <>
      <path d="M12 4 8.5 9.5M12 4l3.5 5.5M12 4v3" strokeLinecap="round" />
      <path d="m4 15 3-5 3.5 5.5M20 15l-3-5-3.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 19h12" strokeLinecap="round" />
    </>
  ),
  bubbles: (
    <>
      <circle cx="8" cy="14" r="4.5" />
      <circle cx="16.5" cy="8" r="3" />
      <circle cx="17" cy="16.5" r="2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" strokeLinecap="round" />
    </>
  ),
  wind: (
    <>
      <path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5" strokeLinecap="round" />
    </>
  ),
  pipes: (
    <>
      <path d="M3 7h8a4 4 0 0 1 4 4v10" strokeLinecap="round" />
      <path d="M3 12h6a2 2 0 0 1 2 2v7" strokeLinecap="round" />
      <path d="M18 3v4M12 21h6" strokeLinecap="round" />
    </>
  ),
  fan: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10c0-4 -1.5-6 3-6 3 0 2 5-3 6ZM14 12c4 0 6-1.5 6 3 0 3-5 2-6-3ZM12 14c0 4 1.5 6-3 6-3 0-2-5 3-6ZM10 12c-4 0-6 1.5-6-3 0-3 5-2 6 3Z" />
    </>
  ),
  flame: (
    <path d="M12 3c1 4-4 5.5-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-4.5 0 1.5-.5 2.5-1.5 3C14 9 15 6 12 3Z" strokeLinejoin="round" />
  ),
  wrench: (
    <path d="M14.5 6.5a4 4 0 0 0-5.6 4.7L4 16.1a2 2 0 1 0 2.8 2.9l4.9-4.9a4 4 0 0 0 4.7-5.6L13.5 11l-2-2 3-2.5Z" strokeLinejoin="round" />
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" strokeLinecap="round" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4M7 12l2.5-3 2 2L15 7l2 3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" strokeLinejoin="round" />
    </>
  ),
  shield: (
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3ZM9.5 12l2 2 3.5-4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  layers: (
    <path d="m12 3 9 5-9 5-9-5 9-5ZM5 13.5 3 15l9 5 9-5-2-1.5" strokeLinecap="round" strokeLinejoin="round" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 4 5.7 4 9s-1.5 6.3-4 9c-2.5-2.7-4-5.7-4-9s1.5-6.3 4-9Z" />
    </>
  ),
  droplet: <path d="M12 2.5c3.5 4.5 6.5 8 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.5 8.5 7 12 2.5Z" />,
};

export default function ServiceIcon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      {paths[name] ?? paths.droplet}
    </svg>
  );
}
