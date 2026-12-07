"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatters, type Unit } from "@/lib/format";

// Small, dependency-free charts in the house style: one ink (cardinal red) for a
// single series, hairline grid, 24px max bars with 4px rounded tops, hover/focus
// tooltips, and a table view for every chart.

type Point = { label: string; value: number; detail?: string };

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function TableView({ rows, valueLabel, format }: { rows: Point[]; valueLabel: string; format: (n: number) => string }) {
  return (
    <details className="mt-3 text-[14px]">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as a table</summary>
      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr className="border-b border-ink text-left">
            <th className="py-1.5 font-semibold">Period</th>
            <th className="py-1.5 text-right font-semibold">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-border">
              <td className="py-1.5">{r.detail ?? r.label}</td>
              <td className="py-1.5 text-right tabular-nums">{format(r.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Vertical columns, e.g. money raised per month. */
export function ColumnChart({ data, unit, valueLabel, height = 220 }: { data: Point[]; unit: Unit; valueLabel: string; height?: number }) {
  const { full: format, compact: formatAxis } = formatters(unit);
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value)));
  const ticks = [0, 0.5, 1].map((t) => t * max);
  const peak = data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0);

  return (
    <figure>
      <div className="flex gap-3">
        <div className="relative w-12 shrink-0 text-right text-[12px] text-muted-foreground tabular-nums" style={{ height }}>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (t / max) * 100}%` }}>
              {formatAxis(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="relative" style={{ height }}>
            {ticks.map((t) => (
              <div key={t} className="absolute inset-x-0 h-px bg-border" style={{ top: `${100 - (t / max) * 100}%` }} />
            ))}
            <div className="absolute inset-0 flex items-end">
              {data.map((d, i) => {
                const h = (d.value / max) * 100;
                const label = i === peak || i === data.length - 1;
                return (
                  <button
                    key={d.label}
                    type="button"
                    className="group relative flex h-full flex-1 items-end justify-center outline-none"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    aria-label={`${d.detail ?? d.label}: ${format(d.value)}`}
                  >
                    <span
                      className={cn("relative w-full max-w-6 rounded-t-[4px] bg-primary transition-opacity", hover !== null && hover !== i && "opacity-45")}
                      style={{ height: `${h}%` }}
                    >
                      {label && hover === null && (
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[12px] font-semibold whitespace-nowrap text-foreground tabular-nums">
                          {formatAxis(d.value)}
                        </span>
                      )}
                    </span>
                    {hover === i && (
                      <span className="pointer-events-none absolute bottom-[calc(100%+4px)] left-1/2 z-10 -translate-x-1/2 bg-ink px-2.5 py-1.5 text-left text-[12px] whitespace-nowrap text-background">
                        <span className="block opacity-75">{d.detail ?? d.label}</span>
                        <span className="block font-semibold tabular-nums">{format(d.value)}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex border-t border-ink pt-1.5 text-[12px] text-muted-foreground">
            {data.map((d) => (
              <span key={d.label} className="flex-1 text-center">{d.label}</span>
            ))}
          </div>
        </div>
      </div>
      <TableView rows={data} valueLabel={valueLabel} format={format} />
    </figure>
  );
}

/** A single line over time with a soft wash, crosshair and tooltip, e.g. visitors per day. */
export function LineChart({ data, unit = { kind: "count" }, valueLabel, height = 220 }: { data: Point[]; unit?: Unit; valueLabel: string; height?: number }) {
  const { full: format } = formatters(unit);
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value)));
  const ticks = [0, 0.5, 1].map((t) => t * max);
  const x = (i: number) => (data.length === 1 ? 50 : (i / (data.length - 1)) * 100);
  const y = (v: number) => 100 - (v / max) * 100;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)} ${y(d.value)}`).join(" ");
  const last = data.length - 1;
  const active = hover ?? last;

  return (
    <figure>
      <div className="flex gap-3">
        <div className="relative w-12 shrink-0 text-right text-[12px] text-muted-foreground tabular-nums" style={{ height }}>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(t)}%` }}>{format(t)}</span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="relative" style={{ height }}>
            {ticks.map((t) => (
              <div key={t} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(t)}%` }} />
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              <path d={`${line} L100 100 L0 100 Z`} fill="var(--primary)" opacity="0.1" />
              <path d={line} fill="none" stroke="var(--primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            {hover !== null && <div className="absolute inset-y-0 w-px bg-ink/40" style={{ left: `${x(hover)}%` }} />}
            <span
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary"
              style={{ left: `${x(active)}%`, top: `${y(data[active].value)}%` }}
            />
            <span
              className={cn(
                "pointer-events-none absolute z-10 -translate-y-[calc(100%+10px)] bg-ink px-2.5 py-1.5 text-[12px] whitespace-nowrap text-background",
                x(active) > 70 ? "-translate-x-full" : x(active) > 30 ? "-translate-x-1/2" : "",
              )}
              style={{ left: `${x(active)}%`, top: `${y(data[active].value)}%` }}
            >
              <span className="block opacity-75">{data[active].detail ?? data[active].label}</span>
              <span className="block font-semibold tabular-nums">{format(data[active].value)} {valueLabel.toLowerCase()}</span>
            </span>
            <div className="absolute inset-0 flex" onMouseLeave={() => setHover(null)}>
              {data.map((d, i) => (
                <button
                  key={d.label + i}
                  type="button"
                  className="h-full flex-1 outline-none"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  aria-label={`${d.detail ?? d.label}: ${format(d.value)}`}
                />
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-between border-t border-ink pt-1.5 text-[12px] text-muted-foreground">
            <span>{data[0].label}</span>
            <span>{data[Math.floor(last / 2)].label}</span>
            <span>{data[last].label}</span>
          </div>
        </div>
      </div>
      <TableView rows={data} valueLabel={valueLabel} format={format} />
    </figure>
  );
}

/** Ranked horizontal bars with the value at the tip, e.g. where visitors came from. */
export function RankBars({ data, unit = { kind: "count" } }: { data: Point[]; unit?: Unit }) {
  const { full: format } = formatters(unit);
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} title={`${d.label}: ${format(d.value)} (${Math.round((d.value / total) * 100)}%)`}>
          <div className="flex justify-between gap-3 text-[14px]">
            <span>{d.label}</span>
            <span className="font-semibold tabular-nums">{format(d.value)}</span>
          </div>
          <div className="mt-1 h-2.5 bg-secondary">
            <div className="h-full rounded-r-[4px] bg-primary" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
