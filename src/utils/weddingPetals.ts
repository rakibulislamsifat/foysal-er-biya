import roseCrimsonUrl from '../assets/petals/rose-crimson.svg?url';
import roseRedUrl from '../assets/petals/rose-red.svg?url';
import rosePinkUrl from '../assets/petals/rose-pink.svg?url';
import roseBlushUrl from '../assets/petals/rose-blush.svg?url';
import marigoldOrangeUrl from '../assets/petals/marigold-orange.svg?url';
import marigoldYellowUrl from '../assets/petals/marigold-yellow.svg?url';
import marigoldDeepUrl from '../assets/petals/marigold-deep.svg?url';
import jasmineWhiteUrl from '../assets/petals/jasmine-white.svg?url';
import jasmineCreamUrl from '../assets/petals/jasmine-cream.svg?url';

type PetalKind = 'rose' | 'marigold' | 'jasmine';

interface PetalSpriteDef {
  url: string;
  kind: PetalKind;
  /** Relative frequency in the petal mix. */
  weight: number;
}

interface PetalSprite extends PetalSpriteDef {
  source: HTMLCanvasElement;
}

// Natural Bangladeshi wedding flower mix: roses, marigolds and a few jasmine/beli petals.
const SPRITE_DEFS: PetalSpriteDef[] = [
  { url: roseCrimsonUrl, kind: 'rose', weight: 10 },
  { url: roseRedUrl, kind: 'rose', weight: 8 },
  { url: rosePinkUrl, kind: 'rose', weight: 12 },
  { url: roseBlushUrl, kind: 'rose', weight: 8 },
  { url: marigoldOrangeUrl, kind: 'marigold', weight: 20 },
  { url: marigoldYellowUrl, kind: 'marigold', weight: 18 },
  { url: marigoldDeepUrl, kind: 'marigold', weight: 10 },
  { url: jasmineWhiteUrl, kind: 'jasmine', weight: 9 },
  { url: jasmineCreamUrl, kind: 'jasmine', weight: 5 },
];

// Internal raster size for each SVG petal. SVG has real transparency; rasterizing
// once per sprite keeps per-frame canvas blits cheap on mobile.
const SPRITE_SIZE = 192;
const MAX_PETALS = 60;
const MOBILE_PETALS = 44;
const DESKTOP_PETALS = 56;

interface Petal {
  sprite: PetalSprite;
  size: number;
  x0: number;
  y0: number;
  vy: number;
  vx0: number;
  driftTau: number;
  drift: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  swayAmp2: number;
  swayFreq2: number;
  swayPhase2: number;
  rot0: number;
  rotSpeed: number;
  rotWobbleAmp: number;
  rotWobbleFreq: number;
  rotWobblePhase: number;
  flipPhase: number;
  flipSpeed: number;
  tiltPhase: number;
  tiltSpeed: number;
  alpha: number;
  delay: number;
  life: number;
  fadeIn: number;
  fadeOut: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const randSign = () => (Math.random() < 0.5 ? -1 : 1);
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

let cachedSpritesPromise: Promise<PetalSprite[]> | null = null;
let activeCleanup: (() => void) | null = null;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load petal sprite: ${url}`));
    img.src = url;
  });
}

function loadPetalSprites(): Promise<PetalSprite[]> {
  if (cachedSpritesPromise) return cachedSpritesPromise;

  cachedSpritesPromise = Promise.all(
    SPRITE_DEFS.map(async (def) => {
      try {
        const img = await loadImage(def.url);
        const canvas = document.createElement('canvas');
        canvas.width = SPRITE_SIZE;
        canvas.height = SPRITE_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
        return { ...def, source: canvas } satisfies PetalSprite;
      } catch {
        return null;
      }
    }),
  ).then((sprites) => sprites.filter((s): s is PetalSprite => s !== null));

  return cachedSpritesPromise;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function pickSprite(sprites: PetalSprite[]): PetalSprite {
  const total = sprites.reduce((sum, sprite) => sum + sprite.weight, 0);
  let roll = Math.random() * total;
  for (const sprite of sprites) {
    roll -= sprite.weight;
    if (roll <= 0) return sprite;
  }
  return sprites[sprites.length - 1];
}

function petalSizeFor(kind: PetalKind, scale: number): number {
  switch (kind) {
    case 'rose':
      return rand(24, 40) * scale;
    case 'marigold':
      return rand(21, 35) * scale;
    case 'jasmine':
      return rand(14, 23) * scale;
  }
}

function createPetals(
  sprites: PetalSprite[],
  count: number,
  width: number,
  height: number,
): { petals: Petal[]; timelineEnd: number } {
  const isMobile = width < 640;
  const sizeScale = clamp(Math.min(width, 1100) / 390, 0.82, 1.14);
  const maxDelay = isMobile ? 1.5 : 1.9;
  const petals: Petal[] = [];
  let timelineEnd = 0;

  for (let i = 0; i < count; i += 1) {
    const sprite = pickSprite(sprites);
    const size = petalSizeFor(sprite.kind, sizeScale);

    // Gentle flower scattering ("ফুল ছিটানো"): most petals drift down from the
    // top edge, with a few released from the upper corners and floating inward.
    const originRoll = Math.random();
    let x0: number;
    let y0: number;
    let vx0: number;

    if (originRoll < 0.16) {
      x0 = rand(-0.04, 0.18) * width;
      y0 = rand(-0.04, 0.1) * height;
      vx0 = rand(26, 58);
    } else if (originRoll < 0.32) {
      x0 = rand(0.82, 1.04) * width;
      y0 = rand(-0.04, 0.1) * height;
      vx0 = -rand(26, 58);
    } else {
      x0 = rand(-0.03, 1.03) * width;
      y0 = -size - rand(0, 0.08) * height;
      vx0 = rand(-18, 18);
    }

    const fallDuration = rand(isMobile ? 6.2 : 7, isMobile ? 11 : 12);
    const vy = (height + size * 2.5) / fallDuration;
    const life = Math.max(2.5, (height + size * 2 - y0) / vy + 0.35);
    // Many petals start immediately, the rest cascade in gently.
    const delay = Math.pow(Math.random(), 1.7) * maxDelay;

    const petal: Petal = {
      sprite,
      size,
      x0,
      y0,
      vy,
      vx0,
      driftTau: rand(1.1, 1.9),
      drift: rand(-15, 15),
      swayAmp: rand(14, 44) * (isMobile ? 0.88 : 1),
      swayFreq: rand(0.85, 1.75),
      swayPhase: rand(0, Math.PI * 2),
      swayAmp2: rand(3, 9),
      swayFreq2: rand(2.2, 3.6),
      swayPhase2: rand(0, Math.PI * 2),
      rot0: rand(0, Math.PI * 2),
      rotSpeed: rand(0.22, 0.85) * randSign(),
      rotWobbleAmp: rand(0.12, 0.5),
      rotWobbleFreq: rand(0.6, 1.5),
      rotWobblePhase: rand(0, Math.PI * 2),
      flipPhase: rand(0, Math.PI * 2),
      flipSpeed: rand(0.65, 1.5) * randSign(),
      tiltPhase: rand(0, Math.PI * 2),
      tiltSpeed: rand(0.8, 1.7),
      alpha: rand(0.88, 1),
      delay,
      life,
      fadeIn: rand(0.25, 0.45),
      fadeOut: Math.min(2.4, Math.max(1.2, life * 0.22)),
    };

    petals.push(petal);
    timelineEnd = Math.max(timelineEnd, delay + life);
  }

  return { petals, timelineEnd };
}

/**
 * Launches a realistic shower of rose, marigold and jasmine petals for the
 * wedding celebration. The overlay canvas is fully transparent, fixed and
 * pointer-events: none, and removes itself once every petal has fallen.
 * Skipped entirely when the user prefers reduced motion.
 */
export function fireWeddingPetals(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (prefersReducedMotion()) return;

  // Retriggering replaces the current shower so we never exceed the petal cap
  // or leave an old canvas behind.
  activeCleanup?.();

  let cancelled = false;
  let canvas: HTMLCanvasElement | null = null;
  let rafId = 0;
  let safetyTimer = 0;
  let removeResizeListener: (() => void) | null = null;

  function cleanup(): void {
    cancelled = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (safetyTimer) {
      window.clearTimeout(safetyTimer);
      safetyTimer = 0;
    }
    if (removeResizeListener) {
      removeResizeListener();
      removeResizeListener = null;
    }
    window.removeEventListener('pagehide', cleanup);
    if (canvas) {
      canvas.remove();
      canvas = null;
    }
    if (activeCleanup === cleanup) activeCleanup = null;
  }

  activeCleanup = cleanup;

  void loadPetalSprites().then((sprites) => {
    if (cancelled) return;
    if (sprites.length === 0) {
      cleanup();
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const overlay = document.createElement('canvas');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.dataset.weddingPetals = 'true';
    Object.assign(overlay.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      zIndex: '9997',
      pointerEvents: 'none',
      background: 'transparent',
      display: 'block',
      overflow: 'hidden',
    });
    canvas = overlay;
    document.body.appendChild(overlay);

    const ctx = overlay.getContext('2d');
    if (!ctx) {
      cleanup();
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const applySize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      overlay.width = Math.round(width * dpr);
      overlay.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applySize();

    const onResize = () => applySize();
    window.addEventListener('resize', onResize, { passive: true });
    removeResizeListener = () => window.removeEventListener('resize', onResize);
    window.addEventListener('pagehide', cleanup);

    const isMobile = width < 640;
    const count = Math.min(MAX_PETALS, isMobile ? MOBILE_PETALS : DESKTOP_PETALS);
    const { petals, timelineEnd } = createPetals(sprites, count, width, height);
    let timeline = 0;

    const drawFrame = (t: number, petal: Petal) => {
      const progress = t / petal.life;
      if (progress >= 1) return;

      // Ease in the side-to-side sway so petals don't jerk sideways at birth.
      const swayWeight = clamp(t / 1.5, 0, 1);
      const cornerDrift =
        petal.vx0 * petal.driftTau * (1 - Math.exp(-t / petal.driftTau));

      const x =
        petal.x0 +
        cornerDrift +
        petal.drift * t +
        swayWeight *
          (petal.swayAmp * Math.sin(petal.swayFreq * t + petal.swayPhase) +
            petal.swayAmp2 * Math.sin(petal.swayFreq2 * t + petal.swayPhase2));

      const y =
        petal.y0 +
        petal.vy * t +
        swayWeight * 5 * Math.sin(petal.swayFreq * 0.8 * t + petal.swayPhase);

      if (y - petal.size > height + petal.size) return;

      const rot =
        petal.rot0 +
        petal.rotSpeed * t +
        petal.rotWobbleAmp * Math.sin(petal.rotWobbleFreq * t + petal.rotWobblePhase);

      // Slow tumbling: turning over in the air reads as width compressing and
      // mirroring, while vertical size breathes slightly like a real petal.
      const flipCos = Math.cos(petal.flipPhase + petal.flipSpeed * t);
      const flipSign = flipCos < 0 ? -1 : 1;
      const flipScale = flipSign * Math.max(0.26, Math.abs(flipCos));
      const scaleX = petal.size * flipScale;
      const scaleY =
        petal.size *
        (0.93 + 0.07 * Math.sin(petal.tiltPhase + petal.tiltSpeed * t)) *
        (0.9 + 0.1 * Math.abs(flipCos));

      const fadeIn = clamp(t / petal.fadeIn, 0, 1);
      const fadeOut = clamp((petal.life - t) / petal.fadeOut, 0, 1);
      const alpha = petal.alpha * fadeIn * fadeOut * (flipCos < 0 ? 0.88 : 1);
      if (alpha <= 0.01) return;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scaleX / SPRITE_SIZE, scaleY / SPRITE_SIZE);
      ctx.globalAlpha = alpha;
      ctx.drawImage(petal.sprite.source, -SPRITE_SIZE / 2, -SPRITE_SIZE / 2);
      ctx.restore();
    };

    let lastFrame = performance.now();
    const frame = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      timeline += dt;

      ctx.clearRect(0, 0, width, height);

      for (const petal of petals) {
        const t = timeline - petal.delay;
        if (t > 0) drawFrame(t, petal);
      }

      if (timeline >= timelineEnd + 0.15) {
        cleanup();
        return;
      }
      rafId = requestAnimationFrame(frame);
    };

    // Safety net: if the tab is backgrounded and rAF stalls, still remove the
    // overlay shortly after the shower should have finished.
    safetyTimer = window.setTimeout(cleanup, (timelineEnd + 2) * 1000);
    rafId = requestAnimationFrame(frame);
  });
}
