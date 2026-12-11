import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCategoryLabel,
  formatClarityScore,
  formatConfidencePercent,
  pickTopRubricIndex,
  validateBriefInput,
} from './decisionTriage';

test('validateBriefInput rejects empty and overly short briefs', () => {
  const empty = validateBriefInput('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const short = validateBriefInput('Olá');
  assert.equal(short.valid, false);
  assert.ok(short.error);
});

test('validateBriefInput accepts trimmed valid briefs and rejects > 2000 chars', () => {
  const ok = validateBriefInput('  Projeto em React e TypeScript com foco editorial.  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmed, 'Projeto em React e TypeScript com foco editorial.');

  const tooLong = validateBriefInput('a'.repeat(2001));
  assert.equal(tooLong.valid, false);
});

test('formatCategoryLabel maps known Portuguese categories and defaults unknown keys', () => {
  assert.equal(formatCategoryLabel('projeto'), 'Novo projeto');
  assert.equal(formatCategoryLabel('consultoria'), 'Consultoria técnica');
  assert.equal(formatCategoryLabel('unknown_key'), 'Outro assunto');
});

test('formatConfidencePercent and formatClarityScore clamp and format cleanly', () => {
  assert.equal(formatConfidencePercent(0.846), '85%');
  assert.equal(formatConfidencePercent(1.4), '100%');
  assert.equal(formatClarityScore(2.34, 3), '2.3 / 3');
  assert.equal(formatClarityScore(-1, 3), '0.0 / 3');
});

test('pickTopRubricIndex returns highest-probability rubric level index', () => {
  assert.equal(pickTopRubricIndex({ '0': 0.05, '1': 0.15, '2': 0.62, '3': 0.18 }), 2);
  assert.equal(pickTopRubricIndex(undefined), 0);
});
