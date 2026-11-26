import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCutoffScore, CUTOFF_SCHEMES } from '../src/index.ts';

test('Tamil Nadu engineering cutoff uses maths + half physics + half chemistry', () => {
  const scheme = CUTOFF_SCHEMES.find(item => item.id === 'engineering-tnea');
  assert.ok(scheme);
  const result = calculateCutoffScore([
    { ...scheme.subjects[0], marks: 95 },
    { ...scheme.subjects[1], marks: 90 },
    { ...scheme.subjects[2], marks: 80 }
  ]);

  assert.deepEqual(
    { valid: result.valid, score: result.score, maxScore: result.maxScore, percentage: result.percentage },
    { valid: true, score: 180, maxScore: 200, percentage: 90 }
  );
});

test('NEET scheme reports the score out of 720 without predicting an admission cutoff', () => {
  const scheme = CUTOFF_SCHEMES.find(item => item.id === 'medical-neet');
  assert.ok(scheme);
  const result = calculateCutoffScore([{ ...scheme.subjects[0], marks: 612 }]);

  assert.equal(result.score, 612);
  assert.equal(result.maxScore, 720);
  assert.equal(result.percentage, 85);
});

test('weighted subject schemes calculate an aggregate and reject out-of-range marks', () => {
  const valid = calculateCutoffScore([
    { id: 'a', label: 'Biology', marks: 90, maxMarks: 100, weight: 60 },
    { id: 'b', label: 'Chemistry', marks: 80, maxMarks: 100, weight: 40 }
  ]);
  assert.equal(valid.score, 86);
  assert.equal(valid.maxScore, 100);

  const invalid = calculateCutoffScore([
    { id: 'a', label: 'Mathematics', marks: 101, maxMarks: 100, weight: 100 }
  ]);
  assert.equal(invalid.valid, false);
  assert.match(invalid.errors[0], /between 0 and 100/);
});
