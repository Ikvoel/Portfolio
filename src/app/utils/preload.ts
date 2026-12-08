import bts2 from '@/assets/images/bts/2.webp';
import bts3 from '@/assets/images/bts/3.webp';
import bts4 from '@/assets/images/bts/4.webp';
import bts5 from '@/assets/images/bts/5.webp';
import tpwt1 from '@/assets/images/tpwt/tpwt1.webp';
import bbd from '@/assets/images/bbd/bbdhorz.webp';
import bbdTle from '@/assets/images/cstm-title/bbdTle.webp';
import kaiv from '@/assets/images/logo/kaiv.png';
import mhhs2 from '@/assets/images/thumbnail/mhhs2.webp';
import mhhsTle from '@/assets/images/cstm-title/mhhsTle.png';
import aftone from '@/assets/images/logo/aftone.png';

const BELOW_FOLD_IMAGES = [
  bts2,
  bts3,
  bts4,
  bts5,
  tpwt1,
  bbd,
  bbdTle,
  kaiv,
  mhhs2,
  mhhsTle,
  aftone,
];

type IdleHandle = number;

export function runWhenIdle(task: () => void, timeoutMs = 1500): () => void {
  if (typeof window === 'undefined') return () => {};

  let idleId: IdleHandle | undefined;
  let timerId: ReturnType<typeof setTimeout> | undefined;
  let cancelled = false;

  const schedule = () => {
    if (cancelled) return;
    if ('requestIdleCallback' in window) {
      idleId = (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number })
        .requestIdleCallback(() => {
          if (!cancelled) task();
        }, { timeout: timeoutMs });
    } else {
      timerId = setTimeout(() => {
        if (!cancelled) task();
      }, 250);
    }
  };

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener('load', schedule);
    if (idleId !== undefined && 'cancelIdleCallback' in window) {
      (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleId);
    }
    if (timerId !== undefined) clearTimeout(timerId);
  };
}

export function preloadAndDecodeImages(urls: string[] = BELOW_FOLD_IMAGES): void {
  if (typeof window === 'undefined') return;
  const seen = new Set<string>();
  for (const url of urls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }
}
