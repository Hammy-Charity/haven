"use client";

import { useState } from "react";

/** Turns a YouTube, Vimeo or .mp4 link into something the page can play. */
function source(url: string): { kind: "iframe"; src: string } | { kind: "video"; src: string } | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  if (/^https?:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(url)) return { kind: "video", src: url };
  return null;
}

/**
 * The homepage video. Nothing loads until the visitor presses play, so the page
 * stays light. Without a video yet, the same poster says it is coming soon.
 */
export function VideoPlayer({ url, title }: { url: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const src = source(url);

  if (playing && src) {
    return (
      <div className="aspect-video overflow-hidden rounded-[var(--radius)] bg-black">
        {src.kind === "iframe" ? (
          <iframe src={src.src} title={title} className="size-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        ) : (
          <video src={src.src} controls autoPlay className="size-full" />
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => src && setPlaying(true)}
      disabled={!src}
      aria-label={src ? `Play: ${title}` : `${title} (video coming soon)`}
      className="group relative block aspect-video w-full overflow-hidden rounded-[var(--radius)] bg-cardinal-deep text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-default"
    >
      {/* Poster: the doorway of the hall, lit from inside */}
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id="vp-glow" cx="50%" cy="62%" r="55%">
            <stop offset="0" stopColor="#F4C762" stopOpacity="0.5" />
            <stop offset="1" stopColor="#F4C762" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="vp-door" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE9B0" />
            <stop offset="1" stopColor="#F4C762" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#vp-glow)" />
        <path d="M560 900V430a240 240 0 0 1 480 0V900Z" fill="#6E0820" />
        <path d="M640 900V450a160 160 0 0 1 320 0V900Z" fill="url(#vp-door)" opacity="0.9" />
        <rect y="820" width="1600" height="80" fill="#5A0619" />
      </svg>
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-20 place-items-center rounded-full bg-white text-primary shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] transition-transform group-enabled:group-hover:scale-105 sm:size-24">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 size-8 sm:size-9"><path d="M7 4.5v15l12.5-7.5Z" fill="currentColor" /></svg>
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/45 to-transparent p-5 text-white sm:p-7">
        <span className="text-[16px] font-semibold sm:text-[18px]">{title}</span>
        <span className="rounded-full bg-white/15 px-3 py-1 text-[13px] whitespace-nowrap backdrop-blur">{src ? "2 min" : "Video coming soon"}</span>
      </span>
    </button>
  );
}
