export type ScaleId = 'anna-university' | 'autonomous-10' | 'us-4';

export interface GradeOption {
  label: string;
  code: string;
  points: number;
  passing: boolean;
}

export interface GradeScale {
  id: ScaleId;
  name: string;
  maxPoints: number;
  percentageMultiplier: number;
  percentageOffset: number;
  grades: readonly GradeOption[];
}

export interface SubjectEntry {
  id?: string;
  name?: string;
  credits: number;
  grade: string;
}

export interface SemesterEntry {
  id?: string;
  label?: string;
  gpa: number;
  credits: number;
}

export interface GpaResult {
  gpa: number;
  totalAttemptedCredits: number;
  earnedCredits: number;
  arrearCount: number;
  classification: string;
  percentage: number;
}

export interface CgpaResult {
  cgpa: number;
  totalCredits: number;
  semesterCount: number;
  classification: string;
  percentage: number;
}

export const ANNA_UNIVERSITY_SCALE: GradeScale = {
  id: 'anna-university',
  name: 'Anna University (10-Point)',
  maxPoints: 10,
  percentageMultiplier: 10,
  percentageOffset: 0,
  grades: [
    { code: 'O', label: 'O (Outstanding)', points: 10, passing: true },
    { code: 'A+', label: 'A+ (Excellent)', points: 9, passing: true },
    { code: 'A', label: 'A (Very Good)', points: 8, passing: true },
    { code: 'B+', label: 'B+ (Good)', points: 7, passing: true },
    { code: 'B', label: 'B (Average)', points: 6, passing: true },
    { code: 'C', label: 'C (Satisfactory)', points: 5, passing: true },
    { code: 'U', label: 'U / RA (Reappear)', points: 0, passing: false }
  ]
};

export const AUTONOMOUS_10_POINT_SCALE: GradeScale = {
  id: 'autonomous-10',
  name: 'UGC / Autonomous (10-Point)',
  maxPoints: 10,
  percentageMultiplier: 9.5,
  percentageOffset: 0,
  grades: [
    { code: 'O', label: 'O (Outstanding)', points: 10, passing: true },
    { code: 'A+', label: 'A+ (Excellent)', points: 9, passing: true },
    { code: 'A', label: 'A (Very Good)', points: 8, passing: true },
    { code: 'B+', label: 'B+ (Good)', points: 7, passing: true },
    { code: 'B', label: 'B (Above Average)', points: 6, passing: true },
    { code: 'C', label: 'C (Average)', points: 5, passing: true },
    { code: 'P', label: 'P (Pass)', points: 4, passing: true },
    { code: 'F', label: 'F (Fail)', points: 0, passing: false }
  ]
};

export const US_4_POINT_SCALE: GradeScale = {
  id: 'us-4',
  name: 'International / US (4.0 Scale)',
  maxPoints: 4,
  percentageMultiplier: 25,
  percentageOffset: 0,
  grades: [
    { code: 'A', label: 'A / A+', points: 4.0, passing: true },
    { code: 'A-', label: 'A-', points: 3.7, passing: true },
    { code: 'B+', label: 'B+', points: 3.3, passing: true },
    { code: 'B', label: 'B', points: 3.0, passing: true },
    { code: 'B-', label: 'B-', points: 2.7, passing: true },
    { code: 'C+', label: 'C+', points: 2.3, passing: true },
    { code: 'C', label: 'C', points: 2.0, passing: true },
    { code: 'D', label: 'D', points: 1.0, passing: true },
    { code: 'F', label: 'F', points: 0, passing: false }
  ]
};

export const GRADE_SCALES: Record<ScaleId, GradeScale> = {
  'anna-university': ANNA_UNIVERSITY_SCALE,
  'autonomous-10': AUTONOMOUS_10_POINT_SCALE,
  'us-4': US_4_POINT_SCALE
};

const roundTo = (value: number, decimals = 2): number => {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function getGradeOption(gradeCode: string, scale: GradeScale = ANNA_UNIVERSITY_SCALE): GradeOption | undefined {
  const normalized = gradeCode.trim().toUpperCase();
  return scale.grades.find(g => g.code.toUpperCase() === normalized);
}

export function getClassification(score: number, maxPoints = 10): string {
  if (!Number.isFinite(score) || score <= 0) return 'Not Calculated';
  const ratio = score / maxPoints;
  if (ratio >= 0.85) return 'First Class with Distinction';
  if (ratio >= 0.65) return 'First Class';
  if (ratio >= 0.5) return 'Second Class';
  if (ratio >= 0.4) return 'Pass';
  return 'Needs Improvement';
}

export function cgpaToPercentage(cgpa: number, scale: GradeScale = ANNA_UNIVERSITY_SCALE): number {
  if (!Number.isFinite(cgpa) || cgpa <= 0) return 0;
  const bounded = clamp(cgpa, 0, scale.maxPoints);
  const raw = bounded * scale.percentageMultiplier + scale.percentageOffset;
  return roundTo(clamp(raw, 0, 100), 2);
}

export function percentageToCgpa(percentage: number, scale: GradeScale = ANNA_UNIVERSITY_SCALE): number {
  if (!Number.isFinite(percentage) || percentage <= 0) return 0;
  const bounded = clamp(percentage, 0, 100);
  const raw = (bounded - scale.percentageOffset) / scale.percentageMultiplier;
  return roundTo(clamp(raw, 0, scale.maxPoints), 2);
}

/**
 * Calculates Semester GPA from a list of subjects and credits.
 * Arrear / failing grades contribute 0 grade points and are excluded from earnedCredits,
 * while remaining counted in totalAttemptedCredits.
 */
export function calculateSemesterGpa(
  subjects: readonly SubjectEntry[],
  scale: GradeScale = ANNA_UNIVERSITY_SCALE
): GpaResult {
  let totalAttemptedCredits = 0;
  let earnedCredits = 0;
  let weightedPoints = 0;
  let arrearCount = 0;

  for (const subject of subjects) {
    const credits = Number(subject.credits);
    if (!Number.isFinite(credits) || credits <= 0) continue;

    const option = getGradeOption(subject.grade, scale);
    if (!option) continue;

    totalAttemptedCredits += credits;
    if (option.passing) {
      earnedCredits += credits;
      weightedPoints += credits * option.points;
    } else {
      arrearCount += 1;
    }
  }

  const gpa = totalAttemptedCredits > 0 ? roundTo(weightedPoints / totalAttemptedCredits, 2) : 0;
  return {
    gpa,
    totalAttemptedCredits: roundTo(totalAttemptedCredits, 2),
    earnedCredits: roundTo(earnedCredits, 2),
    arrearCount,
    classification: getClassification(gpa, scale.maxPoints),
    percentage: cgpaToPercentage(gpa, scale)
  };
}

/**
 * Calculates cumulative CGPA across multiple semesters using credit-weighted averaging.
 * If all semester credits are omitted/zero, falls back to unweighted mean of valid GPAs.
 */
export function calculateCumulativeCgpa(
  semesters: readonly SemesterEntry[],
  scale: GradeScale = ANNA_UNIVERSITY_SCALE
): CgpaResult {
  const valid = semesters.filter(sem => Number.isFinite(sem.gpa) && sem.gpa > 0);
  if (valid.length === 0) {
    return {
      cgpa: 0,
      totalCredits: 0,
      semesterCount: 0,
      classification: 'Not Calculated',
      percentage: 0
    };
  }

  let totalCredits = 0;
  let weightedGpaSum = 0;
  let unweightedSum = 0;

  for (const sem of valid) {
    const boundedGpa = clamp(sem.gpa, 0, scale.maxPoints);
    const credits = Number(sem.credits);
    unweightedSum += boundedGpa;
    if (Number.isFinite(credits) && credits > 0) {
      totalCredits += credits;
      weightedGpaSum += boundedGpa * credits;
    }
  }

  const rawCgpa = totalCredits > 0 ? weightedGpaSum / totalCredits : unweightedSum / valid.length;
  const cgpa = roundTo(clamp(rawCgpa, 0, scale.maxPoints), 2);

  return {
    cgpa,
    totalCredits: roundTo(totalCredits, 2),
    semesterCount: valid.length,
    classification: getClassification(cgpa, scale.maxPoints),
    percentage: cgpaToPercentage(cgpa, scale)
  };
}
