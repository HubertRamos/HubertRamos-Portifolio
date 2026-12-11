import { SITE_META } from '../lib/portfolioData';
import { AnimatedContent } from './AnimatedContent';

export function Footer() {
  return (
    <footer className="bg-[#000000]">
      <AnimatedContent distance={32} direction="vertical" duration={0.7} ease="power3.out" threshold={0.05}>
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10 py-12 sm:py-16 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#888888]">
          <p>
            © {SITE_META.year} {SITE_META.brand}
          </p>

          <a
            href="#topo"
            className="cursor-target rounded-lg px-2.5 py-1.5 text-[#F5F5F5] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
          >
            Voltar ao topo
          </a>
        </div>
      </AnimatedContent>
    </footer>
  );
}
