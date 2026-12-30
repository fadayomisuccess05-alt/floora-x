"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Media = {
  id: string;
  url: string;
  kind: "IMAGE" | "VIDEO";
  aspectRatio?: number; // width / height for responsive display
};

export function Gallery({ media, title }: { media: Media[]; title: string }) {
  const count = media.length;
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const touchX = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenVideoRef = useRef<HTMLVideoElement>(null);

  const go = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  // Load the neighbouring media ahead of time so switching feels instant
  useEffect(() => {
    if (count < 2) return;
    [index + 1, index - 1].forEach((j) => {
      const item = media[(j + count) % count];
      if (item.kind === "IMAGE") {
        const img = new window.Image();
        img.src = item.url;
      } else if (item.kind === "VIDEO") {
        const video = document.createElement("video");
        video.src = item.url;
        video.muted = true;
        video.preload = "metadata";
      }
    });
  }, [index, count, media]);

  // Keyboard controls and page-scroll lock while the full-screen view is open
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = before;
    };
  }, [open, go]);

  // Auto-pause video when leaving fullscreen or switching items
  useEffect(() => {
    if (fullscreenVideoRef.current) {
      fullscreenVideoRef.current.pause();
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, [index, open]);

  if (count === 0) {
    return <div className="aspect-[16/10] w-full rounded-2xl bg-mist" />;
  }

  function onTouchStart(e: React.TouchEvent) {
    touchX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  }

  const arrow =
    "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow transition hover:bg-white";

  const currentMedia = media[index];
  const isVideo = currentMedia.kind === "VIDEO";
  // Calculate aspect ratio for responsive display - use object-contain for videos to preserve aspect ratio
  const videoAspectRatio = currentMedia.aspectRatio ? `aspect-[${currentMedia.aspectRatio}]` : "aspect-auto";

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-black" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button type="button" onClick={() => setOpen(true)} aria-label="View media full screen" className="block w-full cursor-zoom-in">
          {isVideo ? (
            <video
              ref={videoRef}
              src={currentMedia.url}
              className={`w-full object-contain bg-black ${videoAspectRatio}`}
              muted={isMuted}
              autoPlay
              playsInline
              loop
              controls={false}
            />
          ) : (
            <img
              src={currentMedia.url}
              alt={title + ", photo " + (index + 1) + " of " + count}
              className="aspect-[16/10] w-full object-cover"
            />
          )}
        </button>
        {isVideo && (
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            aria-label={isMuted ? "Unmute" : "Mute"}
            className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-navy shadow transition hover:bg-white z-10"
          >
            {isMuted ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>
        )}
        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className={arrow + " left-3"}>
              &#8249;
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className={arrow + " right-3"}>
              &#8250;
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-navy/80 px-3 py-1 text-xs font-semibold text-white">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {media.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={"Show " + m.kind.toLowerCase() + " " + (i + 1)}
              aria-current={i === index}
              className={"h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 " + (i === index ? "border-teal" : "border-transparent opacity-70 hover:opacity-100")}
            >
              {m.kind === "VIDEO" ? (
                <video
                  src={m.url}
                  className="h-full w-full object-cover"
                  muted
                  autoPlay
                  playsInline
                  loop
                />
              ) : (
                <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Media viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={() => setOpen(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl text-navy"
          >
            &times;
          </button>
          {media[index].kind === "VIDEO" ? (
            <video
              ref={fullscreenVideoRef}
              src={media[index].url}
              className="max-h-[88vh] max-w-[96vw] object-contain"
              muted={isMuted}
              autoPlay
              playsInline
              loop
              controls
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <img
              src={media[index].url}
              alt={title + ", photo " + (index + 1) + " of " + count}
              className="max-h-[88vh] max-w-[96vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          )}
          {isVideo && (
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-navy shadow transition hover:bg-white"
            >
              {isMuted ? (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>
          )}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(-1); }}
                aria-label="Previous"
                className={arrow + " left-3"}
              >
                &#8249;
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(1); }}
                aria-label="Next"
                className={arrow + " right-3"}
              >
                &#8250;
              </button>
              <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold text-white">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}