import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export interface CardNavLink {
  label: string;
  href: string;
  ariaLabel?: string;
}

export interface CardNavItem {
  id: string;
  label: string;
  description?: string;
  links: CardNavLink[];
}

interface CardNavProps {
  brand: string;
  brandHref?: string;
  items: CardNavItem[];
  cta: {
    label: string;
    href: string;
  };
}

export function CardNav({ brand, brandHref = '#topo', items, cta }: CardNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const drawerId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen]);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="mx-auto max-w-[1040px] px-4 sm:px-6 pt-3 sm:pt-4">
      <div className="bg-[#0A0A0A]/88 backdrop-blur-md rounded-xl overflow-hidden">
        {/* Top bar: Menu toggle — Brand wordmark — Primary CTA */}
        <div className="h-13 sm:h-14 px-3 sm:px-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              aria-controls={drawerId}
              aria-label={isOpen ? 'Fechar navegação' : 'Abrir navegação'}
              className="cursor-target inline-flex items-center gap-2 min-h-[40px] px-2.5 rounded-lg text-sm font-medium text-[#F5F5F5] hover:bg-white/8 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isOpen ? (
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs sm:text-sm">{isOpen ? 'Fechar' : 'Menu'}</span>
            </button>
          </div>

          <a
            href={brandHref}
            onClick={handleLinkClick}
            className="cursor-target rounded-lg px-2.5 py-1 font-display text-sm sm:text-[15px] font-semibold tracking-[-0.02em] text-[#F5F5F5] whitespace-nowrap shrink-0 text-center"
          >
            {brand}
          </a>

          <div className="flex items-center justify-end">
            <a
              href={cta.href}
              onClick={handleLinkClick}
              className="cursor-target hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#F5F5F5] text-[#000000] text-xs font-medium tracking-[0.01em] hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {cta.label}
            </a>
          </div>
        </div>

        {/* Expandable Card Drawer */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.nav
              id={drawerId}
              aria-label="Navegação principal"
              initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : { type: 'spring', bounce: 0.18, duration: 0.45 }
              }
              className="overflow-hidden"
            >
              <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.1 }
                        : {
                            type: 'spring',
                            bounce: 0.2,
                            duration: 0.42,
                            delay: idx * 0.06,
                          }
                    }
                    className="flex flex-col justify-between rounded-lg bg-[#121212] p-4 min-h-[144px] sm:min-h-[164px]"
                  >
                    <div>
                      <h2 className="font-display text-base font-semibold tracking-[-0.015em] text-[#F5F5F5]">
                        {item.label}
                      </h2>
                      {item.description && (
                        <p className="mt-1 text-xs leading-relaxed text-[#888888]">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <ul className="mt-5 space-y-1.5">
                      {item.links.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            aria-label={link.ariaLabel ?? link.label}
                            onClick={handleLinkClick}
                            className="cursor-target group inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-sm font-normal text-[#F5F5F5] hover:opacity-70 transition-opacity duration-150"
                          >
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-[#888888] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                            <span>{link.label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>

              <div className="sm:hidden px-3 pb-3">
                <a
                  href={cta.href}
                  onClick={handleLinkClick}
                  className="cursor-target w-full min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#F5F5F5] text-[#000000] text-sm font-medium hover:bg-white transition-colors"
                >
                  {cta.label}
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
