import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANNA_UNIVERSITY_SCALE,
  AUTONOMOUS_10_POINT_SCALE,
  US_4_POINT_SCALE,
  calculateCumulativeCgpa,
  calculateSemesterGpa,
  cgpaToPercentage,
  percentageToCgpa
} from '../src/index.ts';

test('calculateSemesterGpa computes weighted Anna University GPA correctly', () => {
  const result = calculateSemesterGpa(
    [
      { name: 'Mathematics', credits: 4, grade: 'O' },
      { name: 'Physics', credits: 3, grade: 'A+' },
      { name: 'Programming', credits: 3, grade: 'A' }
    ],
    ANNA_UNIVERSITY_SCALE
  );

  // (4*10 + 3*9 + 3*8) / 10 = 91 / 10 = 9.1
  assert.equal(result.gpa, 9.1);
  assert.equal(result.totalAttemptedCredits, 10);
  assert.equal(result.earnedCredits, 10);
  assert.equal(result.arrearCount, 0);
  assert.equal(result.percentage, 91);
  assert.equal(result.classification, 'First Class with Distinction');
});

test('calculateSemesterGpa handles arrear grades and invalid credits safely', () => {
  const result = calculateSemesterGpa(
    [
      { name: 'Networks', credits: 4, grade: 'A+' },
      { name: 'Compiler', credits: 4, grade: 'U' },
      { name: 'Empty', credits: 0, grade: 'O' }
    ],
    ANNA_UNIVERSITY_SCALE
  );

  // (4*9 + 4*0) / 8 = 4.5
  assert.equal(result.gpa, 4.5);
  assert.equal(result.totalAttemptedCredits, 8);
  assert.equal(result.earnedCredits, 4);
  assert.equal(result.arrearCount, 1);
  assert.equal(result.classification, 'Pass');
});

test('calculateCumulativeCgpa computes credit-weighted and unweighted fallback CGPA', () => {
  const weighted = calculateCumulativeCgpa(
    [
      { label: 'Sem 1', gpa: 8.5, credits: 20 },
      { label: 'Sem 2', gpa: 9.0, credits: 25 }
    ],
    ANNA_UNIVERSITY_SCALE
  );
  // (170 + 225) / 45 = 8.777... -> 8.78
  assert.equal(weighted.cgpa, 8.78);
  assert.equal(weighted.totalCredits, 45);
  assert.equal(weighted.semesterCount, 2);

  const unweighted = calculateCumulativeCgpa(
    [
      { label: 'Sem 1', gpa: 8.0, credits: 0 },
      { label: 'Sem 2', gpa: 9.0, credits: 0 }
    ],
    ANNA_UNIVERSITY_SCALE
  );
  assert.equal(unweighted.cgpa, 8.5);
  assert.equal(unweighted.totalCredits, 0);
});

test('percentage conversion respects scale multipliers and bounds', () => {
  assert.equal(cgpaToPercentage(8.5, ANNA_UNIVERSITY_SCALE), 85);
  assert.equal(cgpaToPercentage(8.5, AUTONOMOUS_10_POINT_SCALE), 80.75);
  assert.equal(cgpaToPercentage(3.6, US_4_POINT_SCALE), 90);
  assert.equal(percentageToCgpa(85, ANNA_UNIVERSITY_SCALE), 8.5);
  assert.equal(percentageToCgpa(120, ANNA_UNIVERSITY_SCALE), 10);
});
