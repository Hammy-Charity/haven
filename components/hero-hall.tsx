/**
 * The homepage picture: a hall at dusk with its door open and warm light
 * spilling out, and people arriving from both sides. "A home for every good mission."
 * Pure SVG, a few kilobytes, so it opens fast on any phone.
 */
export function HeroHall({ className }: { className?: string }) {
  const people: [number, number, string][] = [
    [140, 74, "#5C0518"], [214, 58, "#5C0518"], [300, 80, "#FFF1E6"], [372, 52, "#6B0820"],
    [470, 70, "#5C0518"], [960, 66, "#5C0518"], [1040, 82, "#6B0820"], [1118, 54, "#FFF1E6"],
    [1210, 76, "#5C0518"], [1300, 60, "#6B0820"],
  ];
  return (
    <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration: a hall at dusk with its door open and warm light spilling out, as people arrive from both sides" className={className}>
      <defs>
        <radialGradient id="hh-glow" cx="50%" cy="78%" r="45%">
          <stop offset="0" stopColor="#F2C14E" stopOpacity="0.45" />
          <stop offset="1" stopColor="#F2C14E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hh-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE7A8" />
          <stop offset="1" stopColor="#F2C14E" />
        </linearGradient>
        <linearGradient id="hh-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2C14E" stopOpacity="0.45" />
          <stop offset="1" stopColor="#F2C14E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1440" height="420" fill="url(#hh-glow)" />
      {/* hills */}
      <path d="M0 330C220 290 400 300 560 320S900 296 1080 310s260 14 360 4V420H0Z" fill="#7A0A22" />
      {/* the hall */}
      <path d="M500 352V214L720 120l220 94v138Z" fill="#5E0619" />
      <path d="M482 222 720 112l238 110" fill="none" stroke="#FFF1E6" strokeWidth="6" strokeLinejoin="round" />
      {[560, 625, 815, 880].map((x) => (
        <path key={x} d={`M${x} 300v-38a17 17 0 0 1 34 0v38Z`} fill="#F2C14E" opacity="0.85" />
      ))}
      <path d="M672 352V250a48 48 0 0 1 96 0v102Z" fill="url(#hh-door)" />
      {/* ground and the light on it */}
      <rect y="352" width="1440" height="68" fill="#4E0515" />
      <path d="M672 352h96l150 68H522Z" fill="url(#hh-beam)" />
      {/* people arriving */}
      {people.map(([x, h, fill]) => {
        const head = h * 0.16, w = h * 0.34, top = 352 - h + head * 2.1;
        return (
          <g key={x} fill={fill}>
            <circle cx={x} cy={352 - h + head} r={head} />
            <path d={`M${x - w / 2} 352V${top + w * 0.35}Q${x - w / 2} ${top} ${x} ${top}Q${x + w / 2} ${top} ${x + w / 2} ${top + w * 0.35}V352Z`} />
          </g>
        );
      })}
    </svg>
  );
}
