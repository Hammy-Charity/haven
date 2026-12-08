import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Two-ink "risograph" pictures (red halftone + highlighter yellow).
 * They stand in for real photos until member organizations upload their own,
 * and weigh a few hundred bytes instead of a photo's hundreds of kilobytes.
 */
export type Scene = "home" | "reading" | "school" | "community" | "portrait" | "portrait-alt";

function Person({ x, y, h, fill, child = false }: { x: number; y: number; h: number; fill: string; child?: boolean }) {
  const head = h * (child ? 0.2 : 0.16);
  const w = h * (child ? 0.38 : 0.34);
  const top = y - h + head * 2.1;
  return (
    <g fill={fill}>
      <circle cx={x} cy={y - h + head} r={head} />
      <path d={`M${x - w / 2} ${y}V${top + w * 0.35}Q${x - w / 2} ${top} ${x} ${top}Q${x + w / 2} ${top} ${x + w / 2} ${top + w * 0.35}V${y}Z`} />
    </g>
  );
}

export function PrintPicture({
  scene,
  className,
  label,
}: {
  scene: Scene;
  className?: string;
  label: string;
}) {
  const id = useId().replace(/:/g, "");
  const dense = `url(#d-${id})`;
  const light = `url(#l-${id})`;
  const red = "var(--primary)";
  const yellow = "var(--gold)";

  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className={cn("block h-full w-full bg-[#FBF7F2]", className)}>
      <defs>
        <pattern id={`d-${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="2.5" cy="2.5" r="1.9" fill={red} />
        </pattern>
        <pattern id={`l-${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="2.5" cy="2.5" r="0.95" fill={red} />
        </pattern>
      </defs>

      {scene === "home" && (
        <>
          <circle cx="290" cy="96" r="62" fill={yellow} />
          <path d="M0 214C80 178 170 182 240 200s120 6 160-14V300H0Z" fill={light} />
          <g transform="translate(118 112)">
            <rect x="10" y="52" width="128" height="92" fill={dense} />
            <path d="M-4 58 74 0l78 58Z" fill={red} />
            <rect x="28" y="72" width="34" height="30" fill={yellow} />
            <rect x="86" y="92" width="26" height="52" fill={red} />
          </g>
          <path d="M318 256V168" stroke={red} strokeWidth="6" />
          <circle cx="318" cy="150" r="40" fill={dense} />
          <circle cx="340" cy="176" r="26" fill={light} />
          <Person x={104} y={262} h={92} fill={red} />
          <Person x={76} y={262} h={58} fill={dense} child />
          <rect x="0" y="262" width="400" height="38" fill={red} />
        </>
      )}

      {scene === "reading" && (
        <>
          <rect x="40" y="40" width="160" height="170" fill={yellow} />
          {[60, 112, 164].map((y) => (
            <g key={y}>
              <rect x="210" y={y} width="160" height="6" fill={red} />
              {Array.from({ length: 11 }, (_, i) => (
                <rect key={i} x={216 + i * 14} y={y - 40 + (i % 3) * 6} width="9" height={40 - (i % 3) * 6} fill={i % 4 === 0 ? red : dense} />
              ))}
            </g>
          ))}
          <rect x="0" y="236" width="400" height="64" fill={light} />
          <Person x={110} y={246} h={84} fill={red} child />
          <Person x={168} y={246} h={92} fill={dense} child />
          <path d="M112 196l28-10 28 10v22l-28-8-28 8Z" fill="#fff" stroke={red} strokeWidth="3" />
        </>
      )}

      {scene === "school" && (
        <>
          <rect x="0" y="0" width="400" height="150" fill={yellow} />
          <g transform="translate(150 60)">
            <rect x="0" y="50" width="200" height="110" fill={light} />
            <path d="M-12 56 100 6l112 50Z" fill={red} />
            {[20, 70, 130].map((x) => <rect key={x} x={x} y="78" width="34" height="34" fill={dense} />)}
            <path d="M100 6V-40" stroke={red} strokeWidth="3" />
            <path d="M100 -40h34l-8 9 8 9h-34Z" fill={red} />
          </g>
          <rect x="0" y="220" width="400" height="80" fill={dense} />
          <Person x={70} y={262} h={104} fill={red} />
          <Person x={120} y={262} h={96} fill={red} />
          <Person x={166} y={262} h={100} fill={red} />
          {[70, 120, 166].map((x) => <rect key={x} x={x + 10} y="196" width="16" height="26" fill={yellow} />)}
        </>
      )}

      {(scene === "portrait" || scene === "portrait-alt") && (
        <>
          <rect width="400" height="300" fill={scene === "portrait" ? yellow : light} />
          <circle cx="200" cy="130" r="120" fill={scene === "portrait" ? light : yellow} />
          <circle cx="200" cy="118" r="52" fill={scene === "portrait" ? red : dense} />
          <path d="M96 300v-40c0-52 44-86 104-86s104 34 104 86v40Z" fill={scene === "portrait" ? dense : red} />
        </>
      )}

      {scene === "community" && (
        <>
          <circle cx="200" cy="110" r="110" fill={yellow} />
          <path d="M196 260V120" stroke={red} strokeWidth="12" />
          <ellipse cx="200" cy="92" rx="150" ry="56" fill={dense} />
          <ellipse cx="150" cy="70" rx="70" ry="32" fill={light} />
          <rect x="0" y="252" width="400" height="48" fill={light} />
          {[
            [70, 98, false], [118, 70, true], [262, 90, false], [306, 64, true], [340, 100, false],
          ].map(([x, h, c]) => (
            <Person key={x as number} x={x as number} y={262} h={h as number} fill={red} child={c as boolean} />
          ))}
        </>
      )}
    </svg>
  );
}

/** A picture with a short caption underneath. */
export function Figure({
  scene,
  label,
  caption,
  className,
  frameClassName,
}: {
  scene: Scene;
  label: string;
  caption: React.ReactNode;
  className?: string;
  frameClassName?: string;
}) {
  return (
    <figure className={className}>
      <div className={cn("overflow-hidden rounded-[var(--radius)] bg-secondary", frameClassName)}>
        <PrintPicture scene={scene} label={label} />
      </div>
      <figcaption className="mt-2 text-[13px] leading-snug text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}
