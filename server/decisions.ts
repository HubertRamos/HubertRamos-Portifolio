import { GoogleGenAI } from '@google/genai';
import {
  CLARITY_CRITERIA,
  formatCategoryLabel,
  pickTopRubricIndex,
  type InquiryCategoryKey,
  type TriageEvaluationResult,
} from '../src/lib/decisionTriage';

const decisionsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export class DecisionServiceError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'DecisionServiceError';
    this.status = status;
  }
}

export async function evaluateContactBrief(brief: string): Promise<TriageEvaluationResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new DecisionServiceError(
      'GEMINI_API_KEY não configurada no ambiente do servidor.',
      503,
    );
  }

  let response;
  try {
    response = await decisionsAi.decisions.create({
      model: 'gemini-decision-1',
      input: [{ type: 'text', text: JSON.stringify({ mensagem_contato: brief }) }],
      questions: {
        escopo_definido: {
          type: 'noul',
          instructions:
            'Does `mensagem_contato` state a concrete software project, technical collaboration, or professional inquiry?',
          criteria: {
            true_description:
              'Describes a concrete project, technical advisory need, collaboration, or clear professional objective.',
            false_description:
              'Empty greeting, unrelated spam, or phrase without an identifiable topic.',
          },
        },
        categoria: {
          type: 'choice',
          instructions: 'Which category best matches `mensagem_contato`?',
          criteria: {
            colaboracao: 'Technical partnership, open-source, or joint software engineering.',
            consultoria: 'Architecture review, advisory, or technical diagnosis.',
            contato_geral: 'General professional message or initial contact.',
            projeto: 'Development of a new software product, system, or interface.',
            outro: 'Anything outside these categories.',
          },
        },
        nivel_clareza: {
          type: 'score',
          instructions: 'How clear and actionable is `mensagem_contato` for a technical reply?',
          criteria: [...CLARITY_CRITERIA],
        },
      },
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
        ? err.status
        : 502;
    const message =
      err instanceof Error
        ? err.message
        : 'Falha ao consultar o serviço Gemini Decision 1.';
    throw new DecisionServiceError(message, status);
  }

  if (!response.answers) {
    throw new DecisionServiceError(
      'A mensagem não pôde ser avaliada pelas políticas de segurança.',
      400,
    );
  }

  const scopeAnswer = response.answers.escopo_definido;
  const categoryAnswer = response.answers.categoria;
  const clarityAnswer = response.answers.nivel_clareza;

  const scopeProbability =
    scopeAnswer?.type === 'noul' ? scopeAnswer.noul : 0;
  const categoryKey = (
    categoryAnswer?.type === 'choice' ? categoryAnswer.choice : 'outro'
  ) as InquiryCategoryKey;
  const categoryConfidence =
    categoryAnswer?.type === 'choice' ? categoryAnswer.confidence : 0;

  const clarityScore = clarityAnswer?.type === 'score' ? clarityAnswer.score : 0;
  const topIndex =
    clarityAnswer?.type === 'score'
      ? pickTopRubricIndex(clarityAnswer.probabilities)
      : 0;
  const clarityLevelLabel =
    clarityAnswer?.type === 'score' && clarityAnswer.legend?.[String(topIndex)]
      ? clarityAnswer.legend[String(topIndex)]
      : CLARITY_CRITERIA[topIndex] ?? CLARITY_CRITERIA[0];

  return {
    actionableScope: scopeProbability >= 0.5,
    scopeProbability,
    categoryKey,
    categoryLabel: formatCategoryLabel(categoryKey),
    categoryConfidence,
    clarityScore,
    clarityMax: CLARITY_CRITERIA.length - 1,
    clarityLevelLabel,
  };
}
