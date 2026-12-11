import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export interface TargetCursorProps {
  targetSelector?: string;
  spinDuration?: number;
  hideDefaultCursor?: boolean;
  hoverDuration?: number;
  parallaxOn?: boolean;
  cornerSize?: number;
  padding?: number;
  cursorColor?: string;
}

const RETICLE_HALF = 16;

export function TargetCursor({
  targetSelector = '.cursor-target',
  spinDuration = 2,
  hideDefaultCursor = true,
  hoverDuration = 0.2,
  parallaxOn = true,
  cornerSize = 12,
  padding = 6,
  cursorColor = '#FFFFFF',
}: TargetCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const spinnerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const cornersRef = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapability = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };
    syncCapability();

    finePointer.addEventListener('change', syncCapability);
    reducedMotion.addEventListener('change', syncCapability);
    return () => {
      finePointer.removeEventListener('change', syncCapability);
      reducedMotion.removeEventListener('change', syncCapability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    const spinner = spinnerRef.current;
    const dot = dotRef.current;
    const corners = cornersRef.current;
    if (!root || !spinner || !dot || corners.some((c) => !c)) return;

    let styleEl: HTMLStyleElement | null = null;
    if (hideDefaultCursor) {
      styleEl = document.createElement('style');
      styleEl.setAttribute('data-target-cursor', 'true');
      styleEl.textContent = `
        @media (hover: hover) and (pointer: fine) {
          body.target-cursor-active,
          body.target-cursor-active * {
            cursor: none !important;
          }
        }
      `;
      document.head.appendChild(styleEl);
      document.body.classList.add('target-cursor-active');
    }

    let cursorX = window.innerWidth / 2;
    let cursorY = window.innerHeight / 2;
    let activeTarget: HTMLElement | null = null;
    let hasMoved = false;

    gsap.set(root, { x: cursorX, y: cursorY, opacity: 0 });

    const setIdleCorners = (duration = hoverDuration) => {
      const idleOffsets = [
        { x: -RETICLE_HALF, y: -RETICLE_HALF, borderTopLeftRadius: '2px' },
        { x: RETICLE_HALF - cornerSize, y: -RETICLE_HALF, borderTopRightRadius: '2px' },
        { x: RETICLE_HALF - cornerSize, y: RETICLE_HALF - cornerSize, borderBottomRightRadius: '2px' },
        { x: -RETICLE_HALF, y: RETICLE_HALF - cornerSize, borderBottomLeftRadius: '2px' },
      ];
      corners.forEach((corner, index) => {
        if (!corner) return;
        gsap.to(corner, {
          ...idleOffsets[index],
          duration,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      });
    };

    setIdleCorners(0);

    const spinTween = gsap.to(spinner, {
      rotation: 360,
      duration: spinDuration,
      repeat: -1,
      ease: 'none',
    });

    const lockCornersToTarget = (target: HTMLElement, duration = hoverDuration) => {
      const rect = target.getBoundingClientRect();
      const computed = window.getComputedStyle(target);
      const rawRadius = parseFloat(computed.borderTopLeftRadius) || 0;
      const cornerRadius = `${Math.max(2, Math.min(20, rawRadius + 3))}px`;

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const px = parallaxOn ? (cursorX - centerX) * 0.04 : 0;
      const py = parallaxOn ? (cursorY - centerY) * 0.04 : 0;

      const left = rect.left - padding - cursorX + px;
      const right = rect.right + padding - cursorX + px;
      const top = rect.top - padding - cursorY + py;
      const bottom = rect.bottom + padding - cursorY + py;

      const positions = [
        { x: left, y: top, borderTopLeftRadius: cornerRadius },
        { x: right - cornerSize, y: top, borderTopRightRadius: cornerRadius },
        { x: right - cornerSize, y: bottom - cornerSize, borderBottomRightRadius: cornerRadius },
        { x: left, y: bottom - cornerSize, borderBottomLeftRadius: cornerRadius },
      ];

      corners.forEach((corner, index) => {
        if (!corner) return;
        gsap.to(corner, {
          ...positions[index],
          duration,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    const enterTarget = (target: HTMLElement) => {
      if (activeTarget === target) return;
      activeTarget = target;
      spinTween.pause();
      gsap.to(dot, { opacity: 0, scale: 0.4, duration: 0.15, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(spinner, {
        rotation: 0,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      lockCornersToTarget(target, hoverDuration);
    };

    const leaveTarget = () => {
      if (!activeTarget) return;
      activeTarget = null;
      gsap.to(dot, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
      setIdleCorners(hoverDuration);
      spinTween.restart();
    };

    const handleMouseMove = (event: MouseEvent) => {
      cursorX = event.clientX;
      cursorY = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        gsap.to(root, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      }

      gsap.set(root, { x: cursorX, y: cursorY });

      if (activeTarget && !document.contains(activeTarget)) {
        leaveTarget();
      }

      const hoveredEl = (event.target as HTMLElement | null)?.closest?.(targetSelector) as
        | HTMLElement
        | null;

      if (hoveredEl) {
        if (hoveredEl !== activeTarget) {
          enterTarget(hoveredEl);
        } else {
          lockCornersToTarget(hoveredEl, 0.08);
        }
      } else if (activeTarget) {
        leaveTarget();
      }
    };

    const handleScrollOrResize = () => {
      if (!activeTarget) return;
      if (!document.contains(activeTarget)) {
        leaveTarget();
        return;
      }
      lockCornersToTarget(activeTarget, 0.06);
    };

    const handleMouseDown = () => {
      gsap.to(dot, { scale: 0.65, duration: 0.12, ease: 'power2.out' });
      gsap.to(spinner, { scale: 0.94, duration: 0.12, ease: 'power2.out' });
    };

    const handleMouseUp = () => {
      gsap.to(dot, { scale: activeTarget ? 0.4 : 1, duration: 0.18, ease: 'power2.out' });
      gsap.to(spinner, { scale: 1, duration: 0.18, ease: 'power2.out' });
    };

    const handleWindowLeave = () => {
      leaveTarget();
      hasMoved = false;
      gsap.to(root, { opacity: 0, duration: 0.2, ease: 'power2.out' });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.documentElement.addEventListener('mouseleave', handleWindowLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.documentElement.removeEventListener('mouseleave', handleWindowLeave);
      spinTween.kill();
      gsap.killTweensOf([root, spinner, dot, ...corners.filter(Boolean)]);
      document.body.classList.remove('target-cursor-active');
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
    };
  }, [enabled, targetSelector, spinDuration, hideDefaultCursor, hoverDuration, parallaxOn, cornerSize, padding]);

  if (!enabled) return null;

  const cornerBaseStyle = {
    width: `${cornerSize}px`,
    height: `${cornerSize}px`,
    borderColor: cursorColor,
  };

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-testid="target-cursor"
      className="pointer-events-none fixed top-0 left-0 z-[9999] w-0 h-0 mix-blend-difference"
    >
      <div
        ref={dotRef}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full"
        style={{ backgroundColor: cursorColor }}
      />

      <div ref={spinnerRef} className="absolute top-0 left-0 w-0 h-0">
        <div
          ref={(el) => {
            cornersRef.current[0] = el;
          }}
          style={cornerBaseStyle}
          className="absolute top-0 left-0 border-t-[2.5px] border-l-[2.5px]"
        />
        <div
          ref={(el) => {
            cornersRef.current[1] = el;
          }}
          style={cornerBaseStyle}
          className="absolute top-0 left-0 border-t-[2.5px] border-r-[2.5px]"
        />
        <div
          ref={(el) => {
            cornersRef.current[2] = el;
          }}
          style={cornerBaseStyle}
          className="absolute top-0 left-0 border-b-[2.5px] border-r-[2.5px]"
        />
        <div
          ref={(el) => {
            cornersRef.current[3] = el;
          }}
          style={cornerBaseStyle}
          className="absolute top-0 left-0 border-b-[2.5px] border-l-[2.5px]"
        />
      </div>
    </div>
  );
}
