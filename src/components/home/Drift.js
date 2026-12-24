'use client';

import { Children, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useT } from '@/components/LangProvider';

const SPEED = 26; // pixels per second
const COPIES = 4; // enough to fill the screen on both sides wherever the row starts over
const REST_MS = 5000; // stays still this long after the visitor moved it

/**
 * A row of cards that slowly drifts to the left when there are more than fit, and starts over seamlessly.
 * It can also be swiped, moved with the arrows or paused; it rests under the pointer and while something in it
 * has the focus, and never moves by itself for people who asked for reduced motion.
 */
export default function Drift({ label, itemClassName, children }) {
  const t = useT();
  const items = Children.toArray(children);
  const track = useRef(null);
  const firstSet = useRef(null);
  const restUntil = useRef(0);
  const [overflows, setOverflows] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const measure = () => {
      if (!track.current || !firstSet.current) return; // the page is being left
      const { paddingLeft, paddingRight } = getComputedStyle(track.current);
      setOverflows(firstSet.current.offsetWidth > track.current.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) + 21);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track.current);
    observer.observe(firstSet.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!overflows) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let position = el.scrollLeft;
    let last = performance.now();
    let frame;
    const step = (now) => {
      const passed = Math.min(now - last, 100);
      last = now;
      const loop = firstSet.current?.offsetWidth;
      if (!loop) {
        frame = requestAnimationFrame(step); // the page is being left or hidden
        return;
      }
      const resting = paused || still.matches || now < restUntil.current || el.matches(':hover') || el.contains(document.activeElement);
      if (resting) {
        position = el.scrollLeft;
      } else {
        position += (SPEED * passed) / 1000;
        while (position >= 2 * loop) position -= loop; // the same picture, one copy earlier
        el.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [overflows, paused]);

  const rest = () => {
    restUntil.current = performance.now() + REST_MS;
  };
  const move = (direction) => {
    rest();
    const el = track.current;
    const loop = firstSet.current.offsetWidth;
    const card = firstSet.current.firstElementChild.offsetWidth;
    // Jump to the same spot in the other copy when the row would run out
    if (direction < 0 && el.scrollLeft < card) el.scrollLeft += loop;
    if (direction > 0 && el.scrollLeft >= 2 * loop) el.scrollLeft -= loop;
    el.scrollBy({ left: direction * card, behavior: 'smooth' });
  };

  const set = (copy) => (
    <ul key={copy} ref={copy ? undefined : firstSet} aria-hidden={copy > 0 || undefined} inert={copy > 0} className="flex shrink-0">
      {items.map((child, i) => (
        <li key={i} className={`shrink-0 pr-4 sm:pr-5 ${itemClassName}`}>{child}</li>
      ))}
    </ul>
  );
  const control = 'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground hover:border-primary hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary';

  return (
    <section aria-label={label}>
      <div
        ref={track}
        onWheel={rest}
        onTouchStart={rest}
        onTouchMove={rest}
        onPointerDown={rest}
        className="mx-auto flex max-w-7xl overflow-x-auto px-4 pb-2 [scrollbar-width:none] [--edge:1rem] [mask-image:linear-gradient(to_right,transparent,black_var(--edge),black_calc(100%-var(--edge)),transparent)] sm:px-8 sm:[--edge:2rem] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: overflows ? COPIES : 1 }, (_, copy) => set(copy))}
      </div>
      {overflows && (
        <div className="mx-auto mt-4 flex max-w-7xl justify-end gap-2 px-4 sm:px-8">
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? t('Хөдөлгөөнийг үргэлжлүүлэх') : t('Хөдөлгөөнийг зогсоох')} className={control}>
            {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
          <button type="button" onClick={() => move(-1)} aria-label={t('Өмнөх')} className={control}><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => move(1)} aria-label={t('Дараах')} className={control}><ChevronRight className="h-5 w-5" /></button>
        </div>
      )}
    </section>
  );
}
