import { ArrowDownRight } from 'lucide-react';
import { SITE_META } from '../lib/portfolioData';
import { AnimatedContent } from './AnimatedContent';
import { DriftWall } from './DriftWall';
import { MagnetAction, SplitReveal } from './EditorialMotion';

export function Hero() {
  return (
    <section
      id="topo"
      className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden bg-[#000000] text-[#F5F5F5] pt-24 pb-14 sm:pt-28 sm:pb-16"
    >
      <DriftWall />

      <AnimatedContent
        distance={56}
        direction="vertical"
        duration={0.85}
        ease="power3.out"
        threshold={0.05}
        className="relative z-10 w-full mx-auto max-w-[1200px] px-6 sm:px-10 flex flex-col items-center text-center"
      >
        <p className="text-sm sm:text-base font-normal text-[#888888] tracking-[0.02em] mb-4 sm:mb-6">
          {SITE_META.role}
        </p>

        <h1 className="font-display font-bold text-[#F5F5F5] tracking-[-0.04em] leading-[1.02] text-[clamp(1.85rem,8.2vw,6.75rem)] uppercase whitespace-nowrap">
          <SplitReveal text="HUBERT RAMOS" />
        </h1>

        <div className="mt-9 sm:mt-12 flex flex-wrap items-center justify-center gap-6">
          <MagnetAction>
            <a
              href="#projetos"
              className="cursor-target inline-flex items-center gap-3 rounded-lg bg-[#F5F5F5] text-[#000000] px-6 py-3.5 text-sm font-medium tracking-[0.01em] hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span>Projetos selecionados</span>
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </MagnetAction>

          <a
            href="#contato"
            className="cursor-target inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-[#888888] hover:text-[#F5F5F5] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Contato
          </a>
        </div>
      </AnimatedContent>
    </section>
  );
}
