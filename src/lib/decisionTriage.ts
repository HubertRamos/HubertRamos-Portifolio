export type InquiryCategoryKey =
  | 'projeto'
  | 'consultoria'
  | 'colaboracao'
  | 'contato_geral'
  | 'outro';

export interface TriageEvaluationResult {
  actionableScope: boolean;
  scopeProbability: number;
  categoryKey: InquiryCategoryKey;
  categoryLabel: string;
  categoryConfidence: number;
  clarityScore: number;
  clarityMax: number;
  clarityLevelLabel: string;
}

export interface BriefValidationResult {
  valid: boolean;
  trimmed: string;
  error?: string;
}

export const CATEGORY_LABELS: Record<InquiryCategoryKey, string> = {
  projeto: 'Novo projeto',
  consultoria: 'Consultoria técnica',
  colaboracao: 'Colaboração',
  contato_geral: 'Contato geral',
  outro: 'Outro assunto',
};

export const CLARITY_CRITERIA = [
  'Fragmento vago sem contexto',
  'Tema inicial sem escopo definido',
  'Objetivo claro com contexto básico',
  'Briefing estruturado pronto para resposta técnica',
] as const;

export const BRIEF_PRESETS = [
  {
    id: 'preset-projeto',
    label: 'Exemplo: Projeto',
    text: 'Busco desenvolvimento de uma aplicação web em TypeScript e React com foco em performance e arquitetura modular para lançamento no próximo trimestre.',
  },
  {
    id: 'preset-consultoria',
    label: 'Exemplo: Consultoria',
    text: 'Gostaria de agendar uma revisão técnica da arquitetura do nosso editor web e avaliar gargalos de renderização.',
  },
] as const;

export function validateBriefInput(raw: string): BriefValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      trimmed: '',
      error: 'Digite uma mensagem breve antes de classificar.',
    };
  }
  if (trimmed.length < 10) {
    return {
      valid: false,
      trimmed,
      error: 'Inclua pelo menos 10 caracteres para avaliar o contexto.',
    };
  }
  if (trimmed.length > 2000) {
    return {
      valid: false,
      trimmed,
      error: 'Limite máximo de 2.000 caracteres excedido.',
    };
  }
  return { valid: true, trimmed };
}

export function formatCategoryLabel(key: string): string {
  if (key in CATEGORY_LABELS) {
    return CATEGORY_LABELS[key as InquiryCategoryKey];
  }
  return CATEGORY_LABELS.outro;
}

export function clampProbability(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function formatConfidencePercent(value: number): string {
  return `${Math.round(clampProbability(value) * 100)}%`;
}

export function formatClarityScore(score: number, maxScore = CLARITY_CRITERIA.length - 1): string {
  const bounded = Math.min(maxScore, Math.max(0, score));
  return `${bounded.toFixed(1)} / ${maxScore}`;
}

export function pickTopRubricIndex(probabilities: Record<string, number> | undefined): number {
  if (!probabilities) return 0;
  let bestKey = 0;
  let bestProb = -1;
  for (const [key, prob] of Object.entries(probabilities)) {
    const numKey = Number(key);
    if (Number.isInteger(numKey) && prob > bestProb) {
      bestProb = prob;
      bestKey = numKey;
    }
  }
  return bestKey;
}
