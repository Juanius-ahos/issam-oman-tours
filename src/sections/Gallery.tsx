/* "Moments from Issam's tours": his own photos from real tours, sent by him.
   No captions or places are claimed. Guests' children are shown only where
   approved (the boat and the drummers, approved by the AHOS owner 2026-12-01).

   Layout: justified rows. Every photo keeps its own shape (no cropping), and the
   rows are balanced so each one fills the full width exactly. The server render
   uses a CSS-only approximation; the client measures and sets exact rows.
   A tap opens the photo full screen: arrows, swipe, keyboard, Esc to close. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BASE } from '../routes';
import { useI18n } from '../i18n';
import { StarDivider } from '../oman/Ornament';
import { Icon } from '../components/Icon';
import { gsap, ScrollTrigger, Smooth } from '../motion/gsap';
import { prefersReducedMotion } from '../lib/viewport';

type Kind = 'guests' | 'issam' | 'place';
/** w / h of the 1280 file, so the layout is known before the image loads. */
const shots: { name: string; kind: Kind; w: number; h: number }[] = [
  { name: 'desert-camp', kind: 'place', w: 1280, h: 720 },
  { name: 'issam-night', kind: 'issam', w: 852, h: 1280 },
  { name: 'guests-dunes-view', kind: 'guests', w: 1280, h: 960 },
  { name: 'nizwa-al-aqr', kind: 'place', w: 854, h: 1280 },
  { name: 'guests-turban', kind: 'guests', w: 1280, h: 852 },
  { name: 'desert-kettle', kind: 'place', w: 960, h: 1280 },
  { name: 'guests-karak', kind: 'guests', w: 1000, h: 968 },
  { name: 'guests-fort-selfie', kind: 'place', w: 1000, h: 750 },
  { name: 'issam-fort', kind: 'issam', w: 773, h: 1280 },
  { name: 'fort-drummers', kind: 'guests', w: 960, h: 1280 },
  { name: 'desert-sunset', kind: 'guests', w: 960, h: 1280 },
  { name: 'guests-doorway', kind: 'place', w: 852, h: 1280 },
  { name: 'wadi-pool', kind: 'place', w: 960, h: 1280 },
  { name: 'guests-boat', kind: 'guests', w: 960, h: 1280 },
  { name: 'issam-jacket', kind: 'issam', w: 1280, h: 1299 },
  { name: 'guests-lunch', kind: 'guests', w: 960, h: 1280 },
  { name: 'guests-dunes', kind: 'guests', w: 960, h: 1280 },
  { name: 'desert-landcruiser', kind: 'guests', w: 960, h: 1280 },
];
/** Layout effect in the browser, plain effect on the server (no SSR warning). */
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const ratios = shots.map((s) => s.w / s.h);
const src = (name: string, w: 640 | 1280) => `${BASE}media/issam/${name}-${w}.webp`;
const srcSet = (name: string) => `${src(name, 640)} 640w, ${src(name, 1280)} 1280w`;

/** Ideal row height for a container width. */
const targetHeight = (width: number) => (width >= 1000 ? 300 : width >= 640 ? 230 : 150);

/** Split the photos, in order, into `k` rows whose ratio sums are as even as possible. */
function partition(k: number): number[][] {
  const n = ratios.length;
  const prefix = [0];
  ratios.forEach((r, i) => prefix.push(prefix[i] + r));
  const sum = (a: number, b: number) => prefix[b] - prefix[a];
  const avg = prefix[n] / k;
  // cost[j][i]: best cost of putting the first i photos into j rows.
  const cost = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(0));
  cost[0][0] = 0;
  for (let j = 1; j <= k; j++)
    for (let i = j; i <= n; i++)
      for (let p = j - 1; p < i; p++) {
        const c = cost[j - 1][p] + (sum(p, i) - avg) ** 2;
        if (c < cost[j][i]) {
          cost[j][i] = c;
          cut[j][i] = p;
        }
      }
  const rows: number[][] = [];
  for (let j = k, i = n; j > 0; j--) {
    const p = cut[j][i];
    rows.unshift(Array.from({ length: i - p }, (_, x) => p + x));
    i = p;
  }
  return rows;
}

function layout(width: number, gap: number) {
  const total = ratios.reduce((a, b) => a + b, 0);
  const k = Math.max(1, Math.min(ratios.length, Math.round((total * targetHeight(width)) / width)));
  return partition(k).map((row) => {
    const rowRatio = row.reduce((a, i) => a + ratios[i], 0);
    return { items: row, height: (width - gap * (row.length - 1)) / rowRatio };
  });
}

export function Gallery() {
  const { m, dir } = useI18n();
  const alt: Record<Kind, string> = { guests: m.gallery.altGuests, issam: m.gallery.altIssam, place: m.gallery.altPlace };
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, gap: 10 });
  const width = size.width;
  const [open, setOpen] = useState<number | null>(null);

  useIsoLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, gap: parseFloat(getComputedStyle(el).rowGap) || 0 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fade the photos in once, after the rows are measured. clearProps leaves no
  // inline styles behind, so a tile can never stay hidden.
  const revealed = useRef(false);
  useEffect(() => {
    const el = box.current;
    if (!width || !el || revealed.current) return;
    revealed.current = true;
    if (prefersReducedMotion() || el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    const ctx = gsap.context(() => {
      gsap.from('.g-item', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.045,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [width]);

  useEffect(() => {
    if (width) ScrollTrigger.refresh();
  }, [width]);

  const tile = (i: number, style?: React.CSSProperties) => {
    const s = shots[i];
    return (
      <button
        key={s.name}
        type="button"
        className="g-item"
        style={style}
        onClick={() => setOpen(i)}
        aria-label={`${m.gallery.open}: ${alt[s.kind]} (${i + 1} / ${shots.length})`}
      >
        <img
          src={src(s.name, 640)}
          srcSet={srcSet(s.name)}
          sizes={style?.width ? `${Math.ceil(Number(style.width))}px` : '(max-width: 640px) 50vw, 33vw'}
          width={s.w}
          height={s.h}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <span className="g-zoom" aria-hidden="true">
          <Icon name="expand" size={16} />
        </span>
      </button>
    );
  };

  return (
    <section id="moments" className="section gallery isolate overflow-clip">
      <header className="section-head">
        <p className="eyebrow">{m.gallery.eyebrow}</p>
        <StarDivider />
        <h2 className="section-title">{m.gallery.title}</h2>
        <p className="section-lead">{m.gallery.lead}</p>
      </header>

      <div ref={box} className="g-grid" dir="ltr">
        {width
          ? layout(width, size.gap).map((row, r) => (
              <div key={r} className="g-row" style={{ height: row.height }}>
                {row.items.map((i) => tile(i, { width: ratios[i] * row.height }))}
              </div>
            ))
          : <div className="g-row g-row-css">{shots.map((_, i) => tile(i, { flexGrow: ratios[i], flexBasis: `${ratios[i] * 200}px` }))}</div>}
      </div>

      <Lightbox index={open} onIndex={setOpen} alt={(i) => alt[shots[i].kind]} dir={dir} labels={{ close: m.nav.close, prev: m.gallery.prev, next: m.gallery.next }} />
    </section>
  );
}

function Lightbox({
  index,
  onIndex,
  alt,
  dir,
  labels,
}: {
  index: number | null;
  onIndex: (i: number | null) => void;
  alt: (i: number) => string;
  dir: 'ltr' | 'rtl';
  labels: { close: string; prev: string; next: string };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = shots.length;
  const go = useCallback((step: number) => index !== null && onIndex((index + step + n) % n), [index, n, onIndex]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (index !== null && !d.open) {
      d.showModal();
      Smooth.stop();
      document.documentElement.classList.add('lb-open');
    }
    if (index === null && d.open) d.close();
  }, [index]);

  // Warm the neighbours so next and previous open instantly.
  useEffect(() => {
    if (index === null) return;
    [index + 1, index - 1].forEach((i) => {
      const img = new Image();
      img.src = src(shots[(i + n) % n].name, 1280);
    });
  }, [index, n]);

  const onClose = () => {
    Smooth.start();
    document.documentElement.classList.remove('lb-open');
    onIndex(null);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const forward = e.key === 'ArrowRight' ? 1 : -1;
    go(dir === 'rtl' ? -forward : forward);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
    const forward = dx < 0 ? 1 : -1;
    go(dir === 'rtl' ? -forward : forward);
  };

  const s = index !== null ? shots[index] : null;
  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={s ? alt(index!) : undefined}
      onClose={onClose}
      onKeyDown={onKey}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      {s && (
        <>
          <div
            className="lb-stage"
            onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
            onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
            onPointerUp={onPointerUp}
          >
            <img key={s.name} className="lb-img" src={src(s.name, 1280)} width={s.w} height={s.h} alt={alt(index!)} draggable={false} />
          </div>
          <p className="lb-count" dir="ltr" aria-live="polite">
            {index! + 1} / {n}
          </p>
          <button type="button" className="lb-btn lb-close" onClick={() => dialog.current?.close()} aria-label={labels.close}>
            <Icon name="close" size={20} />
          </button>
          <button type="button" className="lb-btn lb-prev" onClick={() => go(-1)} aria-label={labels.prev}>
            <Icon name="chevron" size={22} />
          </button>
          <button type="button" className="lb-btn lb-next" onClick={() => go(1)} aria-label={labels.next}>
            <Icon name="chevron" size={22} />
          </button>
        </>
      )}
    </dialog>
  );
}
