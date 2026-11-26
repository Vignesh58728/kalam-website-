# `@kalam/cgpa-calculator`

Zero-dependency TypeScript package for calculating semester GPA, cumulative CGPA, and percentage conversions across Indian (Anna University / UGC 10-point) and International (4.0) grading scales.

## API

- `calculateSemesterGpa(subjects, scale?)`
- `calculateCumulativeCgpa(semesters, scale?)`
- `cgpaToPercentage(cgpa, scale?)`
- `percentageToCgpa(percentage, scale?)`
- `getClassification(score, maxPoints?)`
- Scales: `ANNA_UNIVERSITY_SCALE`, `AUTONOMOUS_10_POINT_SCALE`, `US_4_POINT_SCALE`, `GRADE_SCALES`

## Run tests

```sh
node --test packages/cgpa-calculator/tests/cgpa.test.ts
```
