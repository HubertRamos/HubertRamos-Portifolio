import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { ProjectItem } from '../lib/portfolioData';

interface ParallaxCardsProps {
  projects: ProjectItem[];
  focusedSlotIndex: number | null;
  isModalOpen?: boolean;
  onFocusSlot: (slotIndex: number | null, projectIndex?: number) => void;
}

interface SpatialCoord {
  x: number;
  y: number;
  z: number;
  rotateX: number;
  rotateY: number;
  scale: number;
}

interface SpatialSlotConfig {
  projectIndex: number;
  isPrimary: boolean;
  desktop: SpatialCoord;
  tablet: SpatialCoord;
  mobile: SpatialCoord;
}

const SPATIAL_SLOTS: SpatialSlotConfig[] = [
  {
    projectIndex: 0,
    isPrimary: true,
    desktop: { x: -300, y: -125, z: -90, rotateX: 4, rotateY: 8, scale: 0.94 },
    tablet: { x: -170, y: -108, z: -90, rotateX: 4, rotateY: 7, scale: 0.9 },
    mobile: { x: -64, y: -112, z: -70, rotateX: 3, rotateY: 5, scale: 0.88 },
  },
  {
    projectIndex: 1,
    isPrimary: true,
    desktop: { x: 290, y: -105, z: -40, rotateX: 3, rotateY: -9, scale: 0.98 },
    tablet: { x: 170, y: -92, z: -40, rotateX: 3, rotateY: -8, scale: 0.94 },
    mobile: { x: 66, y: -22, z: -150, rotateX: 2, rotateY: -6, scale: 0.84 },
  },
  {
    projectIndex: 2,
    isPrimary: true,
    desktop: { x: -195, y: 145, z: -180, rotateX: -5, rotateY: 6, scale: 0.9 },
    tablet: { x: -135, y: 118, z: -170, rotateX: -4, rotateY: 5, scale: 0.86 },
    mobile: { x: -58, y: 98, z: -100, rotateX: -3, rotateY: 4, scale: 0.88 },
  },
  {
    projectIndex: 0,
    isPrimary: false,
    desktop: { x: 8, y: -128, z: -640, rotateX: 2, rotateY: -2, scale: 0.72 },
    tablet: { x: 4, y: -118, z: -600, rotateX: 2, rotateY: -2, scale: 0.68 },
    mobile: { x: 66, y: -126, z: -520, rotateX: 2, rotateY: -3, scale: 0.64 },
  },
  {
    projectIndex: 1,
    isPrimary: false,
    desktop: { x: 260, y: 148, z: -360, rotateX: -4, rotateY: -7, scale: 0.82 },
    tablet: { x: 162, y: 124, z: -340, rotateX: -4, rotateY: -6, scale: 0.78 },
    mobile: { x: 64, y: 114, z: -340, rotateX: -3, rotateY: -4, scale: 0.74 },
  },
  {
    projectIndex: 2,
    isPrimary: false,
    desktop: { x: 52, y: 162, z: -820, rotateX: -2, rotateY: 3, scale: 0.64 },
    tablet: { x: 18, y: 132, z: -760, rotateX: -2, rotateY: 3, scale: 0.6 },
    mobile: { x: -68, y: 4, z: -660, rotateX: -2, rotateY: 3, scale: 0.56 },
  },
];

const FOCUS_TRANSITION = {
  duration: 1.05,
  ease: [0.16, 1, 0.3, 1] as const,
};

export function ParallaxCards({
  projects,
  focusedSlotIndex,
  isModalOpen = false,
  onFocusSlot,
}: ParallaxCardsProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [viewportTier, setViewportTier] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportTier('mobile');
      else if (w < 1024) setViewportTier('tablet');
      else setViewportTier('desktop');
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (focusedSlotIndex === null || isModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onFocusSlot(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedSlotIndex, isModalOpen, onFocusSlot]);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion) return;
      const stage = stageRef.current;
      if (!stage) return;
      const clientX = event.clientX;
      const clientY = event.clientY;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect();
        const nx = ((clientX - rect.left) / (rect.width || 1)) * 2 - 1;
        const ny = ((clientY - rect.top) / (rect.height || 1)) * 2 - 1;
        setPointer({
          x: Math.max(-1, Math.min(1, nx)),
          y: Math.max(-1, Math.min(1, ny)),
        });
      });
    },
    [prefersReducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    setPointer({ x: 0, y: 0 });
    setHoveredSlot(null);
  }, []);

  const hasFocus = focusedSlotIndex !== null;
  const mouseSensitivity = 3;

  return (
    <div className="relative w-full select-none">
      {/* Perspective 3D canvas matching React Bits Pro parallax-cards */}
      <div
        ref={stageRef}
        data-testid="parallax-cards-stage"
        data-focused-slot={focusedSlotIndex === null ? 'none' : String(focusedSlotIndex)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => {
          if (hasFocus) onFocusSlot(null);
        }}
        className="relative w-full h-[390px] sm:h-[490px] lg:h-[550px] overflow-hidden flex items-center justify-center cursor-default"
        style={{ perspective: '2500px' }}
      >
        {/* Inner 3D space responding softly to cursor angle */}
        <motion.div
          animate={{
            rotateY: prefersReducedMotion || hasFocus ? 0 : pointer.x * (mouseSensitivity * 1.4),
            rotateX: prefersReducedMotion || hasFocus ? 0 : -pointer.y * (mouseSensitivity * 1.1),
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 120, damping: 24 }
          }
          className="relative w-full h-full flex items-center justify-center pointer-events-none"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {SPATIAL_SLOTS.map((slot, slotIndex) => {
            const project = projects[slot.projectIndex % projects.length];
            if (!project) return null;

            const base = slot[viewportTier];
            const isFocused = focusedSlotIndex === slotIndex;
            const isDimmedByFocus = hasFocus && !isFocused;
            const isHovered = hoveredSlot === slotIndex && !hasFocus;

            // Depth-based parallax displacement (closer planes move more than deep planes)
            const depthWeight = Math.max(0.28, 1 + base.z / 1100);
            const parallaxX =
              prefersReducedMotion || isFocused
                ? 0
                : pointer.x * 26 * depthWeight;
            const parallaxY =
              prefersReducedMotion || isFocused
                ? 0
                : pointer.y * 18 * depthWeight;

            // Magnetic attraction gently pulls hovered unfocused card closer
            const magneticZ = isHovered ? 55 : 0;
            const magneticScale = isHovered ? 1.04 : 1;

            const focusedOffsetY = viewportTier === 'mobile' ? -12 : viewportTier === 'tablet' ? -16 : -18;
            const targetX = isFocused ? 0 : base.x + parallaxX;
            const targetY = isFocused ? focusedOffsetY : base.y + parallaxY;
            const targetZ = isFocused ? 220 : base.z + magneticZ;
            const targetRotateX = isFocused
              ? prefersReducedMotion
                ? 0
                : -pointer.y * 3.5
              : base.rotateX;
            const targetRotateY = isFocused
              ? prefersReducedMotion
                ? 0
                : pointer.x * 4.5
              : base.rotateY;
            const targetScale = isFocused
              ? viewportTier === 'mobile'
                ? 1.12
                : 1.14
              : base.scale * magneticScale;

            // Depth fog & focus fade
            const naturalDepthOpacity = Math.max(0.45, Math.min(1, 1 + base.z / 1600));
            const targetOpacity = isFocused
              ? 1
              : isDimmedByFocus
              ? slot.isPrimary
                ? 0.34
                : 0.2
              : naturalDepthOpacity;

            const baseDepthBlur = !slot.isPrimary ? Math.min(1.6, Math.abs(base.z) / 520) : 0;
            const targetBlur = isFocused ? 0 : isDimmedByFocus ? 2.5 : baseDepthBlur;
            const computedZIndex = isFocused
              ? 200
              : Math.round(100 + base.z / 10);

            return (
              <motion.div
                key={`parallax-slot-${slotIndex}-${project.id}`}
                animate={{
                  x: targetX,
                  y: targetY,
                  z: targetZ,
                  rotateX: targetRotateX,
                  rotateY: targetRotateY,
                  scale: targetScale,
                  opacity: targetOpacity,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : isFocused || hasFocus
                    ? FOCUS_TRANSITION
                    : {
                        x: { type: 'spring', stiffness: 150, damping: 24 },
                        y: { type: 'spring', stiffness: 150, damping: 24 },
                        z: { type: 'spring', stiffness: 170, damping: 26 },
                        scale: { type: 'spring', stiffness: 180, damping: 26 },
                        rotateX: { type: 'spring', stiffness: 160, damping: 24 },
                        rotateY: { type: 'spring', stiffness: 160, damping: 24 },
                        opacity: { duration: 0.45, ease: 'easeOut' },
                      }
                }
                style={{
                  zIndex: computedZIndex,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute w-[204px] sm:w-[276px] lg:w-[376px] aspect-[4/3] pointer-events-auto"
              >
                <button
                  type="button"
                  data-testid={`parallax-card-${slotIndex}`}
                  data-project-id={project.id}
                  data-focused={isFocused ? 'true' : 'false'}
                  onPointerEnter={() => setHoveredSlot(slotIndex)}
                  onPointerLeave={() =>
                    setHoveredSlot((prev) => (prev === slotIndex ? null : prev))
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    if (isFocused) {
                      onFocusSlot(null);
                    } else {
                      onFocusSlot(slotIndex, slot.projectIndex);
                    }
                  }}
                  aria-pressed={isFocused}
                  aria-label={
                    isFocused
                      ? `${project.title} em foco — clique para voltar à visão espacial`
                      : `Trazer ${project.title} para a frente`
                  }
                  className={`cursor-target group relative w-full h-full rounded-xl overflow-hidden bg-[#0A0A0A] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5F5F5] focus-visible:outline-offset-4 transition-shadow duration-500 ${
                    isFocused
                      ? 'shadow-[0_38px_100px_rgba(0,0,0,0.95)] ring-1 ring-white/25'
                      : 'shadow-[0_24px_64px_rgba(0,0,0,0.9)] ring-1 ring-white/10 hover:ring-white/25'
                  }`}
                >
                  {!failedImages[project.id] ? (
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                      }
                      style={{
                        transform: `scale(${project.cropEdge ? 1.09 : 1.03})`,
                        filter: targetBlur > 0.1 ? `blur(${targetBlur}px)` : undefined,
                      }}
                      className={`w-full h-full object-cover transition-[filter,transform] duration-500 ease-out ${
                        isFocused
                          ? 'brightness-100'
                          : isHovered
                          ? 'brightness-95'
                          : slot.isPrimary
                          ? 'brightness-85'
                          : 'brightness-65'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-5 bg-[#0A0A0A] text-[#F5F5F5]">
                      <span className="font-mono text-xs text-[#888888] tabular-nums">
                        {project.index}
                      </span>
                      <span className="font-display text-lg font-semibold tracking-tight">
                        {project.title}
                      </span>
                    </div>
                  )}

                  {/* Subtle monochrome legibility scrim */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/30 to-transparent transition-opacity duration-300 ${
                      isFocused || slot.isPrimary || isHovered ? 'opacity-100' : 'opacity-60'
                    }`}
                  />

                  {/* Caption shown cleanly on primary cards & whichever card is focused */}
                  {(slot.isPrimary || isFocused) && (
                    <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 flex flex-col gap-0.5">
                      <span className="font-mono text-[11px] sm:text-xs text-[#A3A3A3] tabular-nums">
                        {project.index}
                      </span>
                      <h3 className="font-display text-sm sm:text-lg lg:text-xl font-semibold tracking-[-0.02em] text-[#F5F5F5] max-w-full truncate">
                        {project.title}
                      </h3>
                    </div>
                  )}
                </button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
