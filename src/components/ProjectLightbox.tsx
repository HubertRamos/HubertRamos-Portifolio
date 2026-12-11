import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { ProjectItem } from '../lib/portfolioData';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectLightbox({ project, onClose }: ProjectLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8 bg-black/92"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-xl bg-[#0A0A0A] text-[#F5F5F5] p-5 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-6 pb-5">
          <div>
            <span className="font-mono text-xs text-[#888888] tabular-nums">{project.index}</span>
            <h3
              id="lightbox-title"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F5] mt-1"
            >
              {project.title}
            </h3>
            <p className="text-sm text-[#888888] mt-1">{project.category}</p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="cursor-target inline-flex items-center justify-center rounded-lg min-h-[44px] min-w-[44px] bg-[#141414] hover:bg-[#1F1F1F] text-[#F5F5F5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#050505]">
          <img
            src={project.image}
            alt={project.imageAlt}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${project.cropEdge ? 'scale-[1.04]' : ''}`}
          />
        </div>

        <p className="mt-5 text-xs text-[#888888]">
          Registro visual reservado para detalhamento futuro do projeto.
        </p>
      </div>
    </div>
  );
}
