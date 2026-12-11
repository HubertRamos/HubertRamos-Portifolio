import { useCallback, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PROJECTS, type ProjectItem } from '../lib/portfolioData';
import { AnimatedContent } from './AnimatedContent';
import { ParallaxCards } from './ParallaxCards';
import { ProjectLightbox } from './ProjectLightbox';

export function ProjectsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusedSlotIndex, setFocusedSlotIndex] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];
  const hasFocusedProject = focusedSlotIndex !== null;

  const handleFocusSlot = useCallback((slotIndex: number | null, projectIndex?: number) => {
    setFocusedSlotIndex(slotIndex);
    if (typeof projectIndex === 'number') {
      setActiveIndex(projectIndex);
    }
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <section
      id="projetos"
      className="scroll-mt-28 mx-auto max-w-[1200px] px-6 sm:px-10 py-24 sm:py-36"
    >
      <AnimatedContent distance={72} direction="vertical" duration={0.8} ease="power3.out" threshold={0.12}>
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6 sm:mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F5]">
            Projetos
          </h2>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1" role="group" aria-label="Selecionar projeto">
              {PROJECTS.map((project, index) => {
                const isCurrent = hasFocusedProject && index === activeIndex;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleFocusSlot(index, index)}
                    aria-label={`Trazer ${project.title} para a frente`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`cursor-target rounded-lg px-2.5 py-1 font-mono text-xs tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? 'text-[#F5F5F5] bg-[#161616]'
                        : 'text-[#888888] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {project.index}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-xs text-[#888888] tabular-nums">
              0{PROJECTS.length} selecionados
            </span>
          </div>
        </div>
      </AnimatedContent>

      <AnimatedContent distance={72} direction="vertical" duration={0.85} delay={0.08} ease="power3.out" threshold={0.08}>
        <ParallaxCards
          projects={PROJECTS}
          focusedSlotIndex={focusedSlotIndex}
          isModalOpen={Boolean(selectedProject)}
          onFocusSlot={handleFocusSlot}
        />
      </AnimatedContent>

      {/* Rendered only when a project card is clicked, positioned right below the focused image */}
      <AnimatePresence mode="wait">
        {hasFocusedProject && (
          <motion.div
            key={activeProject.id}
            data-testid="focused-project-cta"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
            }
            className="relative z-30 -mt-14 sm:-mt-20 flex flex-col items-center text-center gap-4 pointer-events-auto"
          >
            <div className="space-y-1">
              <p className="font-mono text-xs text-[#888888] tabular-nums">
                {activeProject.index} · {activeProject.category}
              </p>
              <p className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#F5F5F5]">
                {activeProject.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedProject(activeProject)}
                className="cursor-target inline-flex items-center gap-2.5 rounded-lg px-6 py-3.5 bg-[#F5F5F5] text-[#000000] text-sm font-medium tracking-[0.01em] hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver projeto</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleFocusSlot(null)}
                className="cursor-target rounded-lg px-4 py-3.5 font-mono text-xs text-[#888888] hover:text-[#F5F5F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Mostrar todos
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectLightbox
        project={selectedProject}
        onClose={handleCloseLightbox}
      />
    </section>
  );
}

