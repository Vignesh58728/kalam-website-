export type CutoffSchemeId =
  | 'engineering-tnea'
  | 'medical-neet'
  | 'agriculture'
  | 'arts-science'
  | 'nursing-allied'
  | 'polytechnic'
  | 'law';

export type CutoffSchemeKind = 'cutoff' | 'entrance-score' | 'academic-aggregate';

export interface CutoffSubject {
  id: string;
  label: string;
  maxMarks: number;
  /** Contribution to the resulting score. Subject marks are normalized to maxMarks first. */
  weight: number;
}

export interface CutoffScheme {
  id: CutoffSchemeId;
  name: string;
  department: string;
  kind: CutoffSchemeKind;
  scoreLabel: string;
  description: string;
  formula: string;
  officialFormula: boolean;
  subjects: readonly CutoffSubject[];
}

export interface CutoffMark {
  id: string;
  label: string;
  marks: number;
  maxMarks: number;
  weight: number;
}

export interface CutoffResult {
  valid: boolean;
  score: number;
  maxScore: number;
  percentage: number;
  errors: string[];
}

/**
 * Schemes use configurable weighted marks. Only the TNEA engineering scheme
 * encodes the commonly used Tamil Nadu engineering aggregate (Maths + Physics/2 + Chemistry/2).
 * Other academic aggregates are editable starting points, not official admission cutoffs.
 */
export const CUTOFF_SCHEMES: readonly CutoffScheme[] = [
  {
    id: 'engineering-tnea',
    name: 'Engineering Cutoff',
    department: 'Engineering',
    kind: 'cutoff',
    scoreLabel: 'Engineering cutoff',
    description: 'Tamil Nadu B.E. / B.Tech academic cutoff calculation.',
    formula: 'Mathematics + Physics ÷ 2 + Chemistry ÷ 2 (out of 200)',
    officialFormula: true,
    subjects: [
      { id: 'mathematics', label: 'Mathematics', maxMarks: 100, weight: 100 },
      { id: 'physics', label: 'Physics', maxMarks: 100, weight: 50 },
      { id: 'chemistry', label: 'Chemistry', maxMarks: 100, weight: 50 }
    ]
  },
  {
    id: 'medical-neet',
    name: 'Medical / Dental (NEET)',
    department: 'Medical & Dental',
    kind: 'entrance-score',
    scoreLabel: 'NEET score',
    description: 'Enter the NEET score shown on your scorecard. This tool reports your score; it does not predict an admission cutoff.',
    formula: 'NEET score (out of 720)',
    officialFormula: true,
    subjects: [{ id: 'neet', label: 'NEET score', maxMarks: 720, weight: 720 }]
  },
  {
    id: 'agriculture',
    name: 'Agriculture Aggregate',
    department: 'Agriculture',
    kind: 'academic-aggregate',
    scoreLabel: 'Weighted academic aggregate',
    description: 'A configurable academic aggregate. Adjust subject weights to match the current university prospectus.',
    formula: 'Weighted average of the entered subject marks',
    officialFormula: false,
    subjects: [
      { id: 'mathematics', label: 'Mathematics', maxMarks: 100, weight: 25 },
      { id: 'physics', label: 'Physics', maxMarks: 100, weight: 25 },
      { id: 'chemistry', label: 'Chemistry', maxMarks: 100, weight: 25 },
      { id: 'biology', label: 'Biology', maxMarks: 100, weight: 25 }
    ]
  },
  {
    id: 'arts-science',
    name: 'Arts & Science Aggregate',
    department: 'Arts & Science',
    kind: 'academic-aggregate',
    scoreLabel: 'Weighted academic aggregate',
    description: 'Enter relevant higher-secondary subject marks and set weights for the course and college you are applying to.',
    formula: 'Weighted average of the entered subject marks',
    officialFormula: false,
    subjects: [
      { id: 'subject-1', label: 'Core subject 1', maxMarks: 100, weight: 25 },
      { id: 'subject-2', label: 'Core subject 2', maxMarks: 100, weight: 25 },
      { id: 'subject-3', label: 'Core subject 3', maxMarks: 100, weight: 25 },
      { id: 'subject-4', label: 'Core subject 4', maxMarks: 100, weight: 25 }
    ]
  },
  {
    id: 'nursing-allied',
    name: 'Nursing / Allied Health',
    department: 'Nursing & Allied Health',
    kind: 'academic-aggregate',
    scoreLabel: 'Weighted academic aggregate',
    description: 'A configurable PCB aggregate. Confirm required subjects and weightage with the institution before applying.',
    formula: 'Weighted average of Physics, Chemistry, and Biology marks',
    officialFormula: false,
    subjects: [
      { id: 'physics', label: 'Physics', maxMarks: 100, weight: 33.34 },
      { id: 'chemistry', label: 'Chemistry', maxMarks: 100, weight: 33.33 },
      { id: 'biology', label: 'Biology', maxMarks: 100, weight: 33.33 }
    ]
  },
  {
    id: 'polytechnic',
    name: 'Polytechnic Aggregate',
    department: 'Polytechnic',
    kind: 'academic-aggregate',
    scoreLabel: 'Weighted academic aggregate',
    description: 'An editable SSLC aggregate. Use the subjects and weights specified by your target polytechnic.',
    formula: 'Weighted average of the entered subject marks',
    officialFormula: false,
    subjects: [
      { id: 'mathematics', label: 'Mathematics', maxMarks: 100, weight: 20 },
      { id: 'science', label: 'Science', maxMarks: 100, weight: 20 },
      { id: 'english', label: 'English', maxMarks: 100, weight: 20 },
      { id: 'language', label: 'Language', maxMarks: 100, weight: 20 },
      { id: 'social-science', label: 'Social Science', maxMarks: 100, weight: 20 }
    ]
  },
  {
    id: 'law',
    name: 'Law Aggregate',
    department: 'Law',
    kind: 'academic-aggregate',
    scoreLabel: 'Weighted academic aggregate',
    description: 'A configurable qualifying-exam aggregate. Set the weights required for your course and admission year.',
    formula: 'Weighted average of the entered subject marks',
    officialFormula: false,
    subjects: [
      { id: 'subject-1', label: 'Subject 1', maxMarks: 100, weight: 20 },
      { id: 'subject-2', label: 'Subject 2', maxMarks: 100, weight: 20 },
      { id: 'subject-3', label: 'Subject 3', maxMarks: 100, weight: 20 },
      { id: 'subject-4', label: 'Subject 4', maxMarks: 100, weight: 20 },
      { id: 'subject-5', label: 'Subject 5', maxMarks: 100, weight: 20 }
    ]
  }
] as const;

const roundTo = (value: number, decimals = 2): number => {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

/** Calculates a weighted score while validating marks, maxima, and weights. */
export function calculateCutoffScore(entries: readonly CutoffMark[]): CutoffResult {
  const errors: string[] = [];
  if (entries.length === 0) errors.push('Add at least one subject to calculate a score.');

  let score = 0;
  let maxScore = 0;

  for (const entry of entries) {
    const label = entry.label || 'Subject';
    if (!Number.isFinite(entry.marks) || !Number.isFinite(entry.maxMarks) || entry.maxMarks <= 0) {
      errors.push(`${label}: enter a valid mark and maximum mark.`);
      continue;
    }
    if (entry.marks < 0 || entry.marks > entry.maxMarks) {
      errors.push(`${label}: marks must be between 0 and ${entry.maxMarks}.`);
      continue;
    }
    if (!Number.isFinite(entry.weight) || entry.weight < 0) {
      errors.push(`${label}: weight cannot be negative or invalid.`);
      continue;
    }

    score += (entry.marks / entry.maxMarks) * entry.weight;
    maxScore += entry.weight;
  }

  if (maxScore <= 0) errors.push('At least one subject must have a weight greater than zero.');
  const valid = errors.length === 0;
  const roundedScore = valid ? roundTo(score) : 0;
  const roundedMax = valid ? roundTo(maxScore) : 0;

  return {
    valid,
    score: roundedScore,
    maxScore: roundedMax,
    percentage: valid ? roundTo((score / maxScore) * 100) : 0,
    errors
  };
}
