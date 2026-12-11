import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CONTACT_CONTENT } from '../lib/portfolioData';
import { AnimatedContent } from './AnimatedContent';

export function ContactSection() {
  const [unconfiguredNotice, setUnconfiguredNotice] = useState<string | null>(null);

  const emailSlot = CONTACT_CONTENT.slots.find((slot) => slot.id === 'email');
  const emailHref = emailSlot?.href ? `mailto:${emailSlot.href}` : 'mailto:';

  return (
    <section
      id="contato"
      className="scroll-mt-28 mx-auto max-w-[1200px] px-6 sm:px-10 py-28 sm:py-40"
    >
      <AnimatedContent distance={72} direction="vertical" duration={0.8} ease="power3.out" threshold={0.12}>
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#888888]">
            {CONTACT_CONTENT.eyebrow}
          </p>

          <h2 className="mt-5 font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.035em] leading-[1.08] text-[#F5F5F5]">
            {CONTACT_CONTENT.titleLine1}
            <br />
            {CONTACT_CONTENT.titleLine2}
          </h2>

          <p className="mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-[#888888]">
            {CONTACT_CONTENT.description}
          </p>

          <div className="mt-10">
            <a
              href={emailHref}
              className="cursor-target inline-flex items-center gap-2.5 rounded-lg px-6 py-3.5 bg-[#F5F5F5] text-[#000000] text-sm font-medium tracking-[0.01em] hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{CONTACT_CONTENT.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <nav
            aria-label="Links de contato"
            className="mt-10 flex flex-wrap items-center gap-5 sm:gap-7"
          >
            {CONTACT_CONTENT.slots.map((slot) => {
              const resolvedHref =
                slot.id === 'email'
                  ? slot.href
                    ? `mailto:${slot.href}`
                    : 'mailto:'
                  : slot.href;

              if (resolvedHref) {
                return (
                  <a
                    key={slot.id}
                    href={resolvedHref}
                    target={slot.external ? '_blank' : undefined}
                    rel={slot.external ? 'noopener noreferrer' : undefined}
                    className="cursor-target inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-[#B3B3B3] hover:text-[#F5F5F5] transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>{slot.label}</span>
                  </a>
                );
              }

              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() =>
                    setUnconfiguredNotice(`${slot.label}: link ainda não configurado no projeto.`)
                  }
                  aria-label={`${slot.label} — endereço ainda não configurado`}
                  className="cursor-target inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-[#B3B3B3] hover:text-[#F5F5F5] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{slot.label}</span>
                </button>
              );
            })}
          </nav>

          {unconfiguredNotice && (
            <p aria-live="polite" className="mt-4 font-mono text-xs text-[#888888]">
              {unconfiguredNotice}
            </p>
          )}
        </div>
      </AnimatedContent>
    </section>
  );
}
