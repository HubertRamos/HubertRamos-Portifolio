import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

interface ProfileCardProps {
  avatarUrl: string;
  avatarAlt: string;
  miniAvatarUrl?: string;
  name: string;
  title: string;
  footerLabel?: string;
  enableTilt?: boolean;
  className?: string;
}

const clamp = (value: number, min = 0, max = 100) => Math.min(Math.max(value, min), max);
const round = (value: number, precision = 3) => parseFloat(value.toFixed(precision));
const adjust = (
  value: number,
  fromMin: number,
  fromMax: number,
  toMin: number,
  toMax: number
) => round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));

export function ProfileCard({
  avatarUrl,
  avatarAlt,
  miniAvatarUrl,
  name,
  title,
  footerLabel,
  enableTilt = true,
  className = '',
}: ProfileCardProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [processedSrc, setProcessedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setProcessedSrc(null);
    setImageFailed(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = avatarUrl;

    img.onload = () => {
      if (cancelled) return;
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Check whether corners are bright uniform studio backdrop
        const cornerIdx = 0;
        const cornerLum =
          (data[cornerIdx] + data[cornerIdx + 1] + data[cornerIdx + 2]) / 3;
        if (cornerLum < 235) {
          return;
        }

        // Edge-connected flood fill from borders so interior whites (eyes/teeth) stay untouched
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isBackdrop = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          return minC > 224 && maxC - minC < 22;
        };

        const enqueue = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx] || !isBackdrop(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          data[idx * 4 + 3] = 0;

          enqueue(x + 1, y);
          enqueue(x - 1, y);
          enqueue(x, y + 1);
          enqueue(x, y - 1);
        }

        // Soft 1px alpha feathering along cutout boundary to remove bright halo
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            const hasBgNeighbor =
              visited[idx - 1] ||
              visited[idx + 1] ||
              visited[idx - w] ||
              visited[idx + w];
            if (hasBgNeighbor) {
              const p = idx * 4;
              const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
              if (lum > 180) {
                data[p + 3] = Math.round(data[p + 3] * 0.25);
              } else {
                data[p + 3] = Math.round(data[p + 3] * 0.65);
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        if (!cancelled) {
          setProcessedSrc(canvas.toDataURL('image/png'));
        }
      } catch {
        // Fallback smoothly to original asset
      }
    };

    img.onerror = () => {
      if (!cancelled) setImageFailed(true);
    };

    return () => {
      cancelled = true;
    };
  }, [avatarUrl]);

  const setVarsFromPosition = useCallback((offsetX: number, offsetY: number) => {
    const wrap = wrapRef.current;
    const shell = shellRef.current;
    if (!wrap || !shell) return;

    const width = shell.clientWidth || 1;
    const height = shell.clientHeight || 1;

    const percentX = clamp((100 / width) * offsetX);
    const percentY = clamp((100 / height) * offsetY);
    const centerX = percentX - 50;
    const centerY = percentY - 50;

    const fromCenter = clamp(Math.hypot(centerY, centerX) / 50, 0, 1);

    wrap.style.setProperty('--pointer-x', `${percentX}%`);
    wrap.style.setProperty('--pointer-y', `${percentY}%`);
    wrap.style.setProperty('--background-x', `${adjust(percentX, 0, 100, 35, 65)}%`);
    wrap.style.setProperty('--background-y', `${adjust(percentY, 0, 100, 35, 65)}%`);
    wrap.style.setProperty('--pointer-from-center', `${fromCenter}`);
    wrap.style.setProperty('--pointer-from-top', `${percentY / 100}`);
    wrap.style.setProperty('--pointer-from-left', `${percentX / 100}`);
    wrap.style.setProperty('--rotate-x', `${round(-(centerX / 5.5))}deg`);
    wrap.style.setProperty('--rotate-y', `${round(centerY / 4.5)}deg`);
    wrap.style.setProperty('--card-opacity', '1');
  }, []);

  const resetVars = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    wrap.style.setProperty('--pointer-x', '50%');
    wrap.style.setProperty('--pointer-y', '50%');
    wrap.style.setProperty('--background-x', '50%');
    wrap.style.setProperty('--background-y', '50%');
    wrap.style.setProperty('--pointer-from-center', '0');
    wrap.style.setProperty('--rotate-x', '0deg');
    wrap.style.setProperty('--rotate-y', '0deg');
    wrap.style.setProperty('--card-opacity', '0');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (!enableTilt) return;
    setIsActive(true);
    const shell = shellRef.current;
    if (!shell) return;
    const rect = shell.getBoundingClientRect();
    setVarsFromPosition(event.clientX - rect.left, event.clientY - rect.top);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!enableTilt) return;
    const shell = shellRef.current;
    if (!shell) return;
    const clientX = event.clientX;
    const clientY = event.clientY;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      const rect = shell.getBoundingClientRect();
      setVarsFromPosition(clientX - rect.left, clientY - rect.top);
    });
  };

  const handlePointerLeave = () => {
    setIsActive(false);
    resetVars();
  };

  const displaySrc = processedSrc ?? avatarUrl;

  return (
    <div
      ref={wrapRef}
      className={`pc-card-wrapper w-full max-w-[350px] sm:max-w-[370px] ${className}`}
    >
      <div className="pc-behind" aria-hidden="true" />
      <div
        ref={shellRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="pc-card-shell"
      >
        <section
          aria-label={`${name} — ${title}`}
          className={`pc-card ${isActive ? 'active' : ''}`}
        >
          <div className="pc-inside">
            <div className="pc-shine" aria-hidden="true" />
            <div className="pc-glare" aria-hidden="true" />

            {/* Top details block (matching React Bits ProfileCard pc-details) */}
            <div className="relative z-[5] pt-8 px-6 text-center pointer-events-none select-none">
              <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.03em] text-[#F5F5F5] leading-tight">
                {name}
              </h3>
              <p className="mt-1 text-sm font-normal text-[#888888]">{title}</p>
            </div>

            {/* Avatar media content (matching React Bits ProfileCard pc-avatar-content) */}
            <div className="absolute top-[74px] inset-x-0 bottom-0 z-[2] pointer-events-none">
              {!imageFailed ? (
                <img
                  src={displaySrc}
                  alt={avatarAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover object-[50%_14%]"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-b from-[#141414] via-[#0B0B0B] to-[#050505]" />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050505]/95 via-[#050505]/45 to-transparent"
              />
            </div>

            {/* Bottom glass info bar (matching React Bits ProfileCard pc-user-info, without status or contact CTA) */}
            <div className="absolute bottom-4 inset-x-4 z-[6] rounded-2xl bg-white/[0.08] backdrop-blur-xl px-3.5 py-3 flex items-center gap-3 pointer-events-none select-none">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#121212] shrink-0">
                {!imageFailed ? (
                  <img
                    src={miniAvatarUrl ?? displaySrc}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[50%_20%] scale-125"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-display font-semibold text-[#F5F5F5]">
                    HR
                  </div>
                )}
              </div>

              <div className="min-w-0 flex flex-col justify-center">
                <span className="text-sm font-medium text-[#F5F5F5] truncate leading-tight">
                  {footerLabel ?? name}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
