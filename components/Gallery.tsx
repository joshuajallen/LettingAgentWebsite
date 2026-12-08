"use client";
// Swipe strip on phones, a five-photo mosaic on wide screens (same markup, CSS decides),
// and a full-screen lightbox built on <dialog> with native scroll-snap for swiping.
import Image from "next/image";
import { useEffect, useRef, useState, ViewTransition } from "react";
import type { Photo } from "@/lib/types";
import { Icon } from "./Icon";

export function Gallery({ id, photos, title }: { id: string; photos: Photo[]; title: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [boxIndex, setBoxIndex] = useState(0);

  // Counter follows the swipe.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setIndex(Number((e.target as HTMLElement).dataset.i))),
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-i]").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  function open(i: number) {
    box.current?.showModal();
    setBoxIndex(i);
    requestAnimationFrame(() => track.current?.children[i]?.scrollIntoView({ behavior: "instant", inline: "start" }));
  }
  function go(step: number) {
    const i = Math.min(photos.length - 1, Math.max(0, boxIndex + step));
    setBoxIndex(i);
    track.current?.children[i]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }
  function onTrackScroll() {
    const t = track.current;
    if (t) setBoxIndex(Math.round(t.scrollLeft / t.clientWidth));
  }

  if (!photos.length) {
    return (
      <div className="gallery gallery--empty">
        <Icon name="photo" size={32} />
        <p>Photos for this home are on their way. Ask me on WhatsApp and I’ll send them over.</p>
      </div>
    );
  }

  return (
    <div className="gallery">
      <div className="gallery__strip" ref={strip} data-count={Math.min(photos.length, 5)}>
        {photos.map((p, i) => (
          <button key={p.src} type="button" className="gallery__item" data-i={i} onClick={() => open(i)} aria-label={`Open photo ${i + 1} of ${photos.length} full screen`}>
            {i === 0 ? (
              <ViewTransition name={`photo-${id}`} share="morph" default="none">
                <Image src={p.src} alt={p.alt} fill priority sizes="(max-width: 60rem) 100vw, 60vw" quality={70}
                  placeholder={p.blur ? "blur" : "empty"} blurDataURL={p.blur} />
              </ViewTransition>
            ) : (
              <Image src={p.src} alt={p.alt} fill sizes="(max-width: 60rem) 100vw, 25vw" quality={55} />
            )}
          </button>
        ))}
      </div>
      <p className="gallery__counter num" aria-hidden="true">
        {index + 1} / {photos.length}
      </p>
      {photos.length > 1 && (
        <button type="button" className="btn btn--ghost btn--sm gallery__all" onClick={() => open(0)}>
          <Icon name="photo" size={18} />
          All {photos.length} photos
        </button>
      )}

      <dialog
        ref={box}
        className="lightbox"
        aria-label={`Photos of ${title}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <div className="lightbox__track" ref={track} onScroll={onTrackScroll}>
          {photos.map((p) => (
            <figure key={p.src} className="lightbox__slide">
              <Image src={p.src} alt={p.alt} fill sizes="100vw" quality={70} loading="lazy" />
            </figure>
          ))}
        </div>
        <p className="lightbox__counter num" aria-live="polite">
          {boxIndex + 1} / {photos.length}
        </p>
        <button type="button" className="icon-button lightbox__close" onClick={() => box.current?.close()} aria-label="Close photos">
          <Icon name="close" />
        </button>
        <button type="button" className="icon-button lightbox__prev" onClick={() => go(-1)} disabled={boxIndex === 0} aria-label="Previous photo">
          <Icon name="prev" />
        </button>
        <button type="button" className="icon-button lightbox__next" onClick={() => go(1)} disabled={boxIndex === photos.length - 1} aria-label="Next photo">
          <Icon name="next" />
        </button>
      </dialog>
    </div>
  );
}
