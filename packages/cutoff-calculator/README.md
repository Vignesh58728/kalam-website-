# `@kalam/cutoff-calculator`

Zero-runtime-dependency TypeScript package for configurable subject-weighted admission scores, with presets for Tamil Nadu Engineering (TNEA), NEET score entry, Agriculture, Arts & Science, Nursing / Allied Health, Polytechnic, and Law.

## API

- `CUTOFF_SCHEMES` provides department-specific starting configurations.
- `calculateCutoffScore(entries)` validates marks and calculates the weighted score.
- `CutoffScheme`, `CutoffSubject`, `CutoffMark`, and `CutoffResult` describe the public API.

Engineering uses `Mathematics + Physics / 2 + Chemistry / 2` out of 200. NEET mode reports the score entered out of 720; it does not estimate admission cutoffs. The other department presets are editable academic aggregates, not official cutoffs. Admission formulas vary by institution, course, category, and year; verify each prospectus and adjust weights before relying on an aggregate.

## Build and test

```sh
npm run build --workspace @kalam/cutoff-calculator
npm test --workspace @kalam/cutoff-calculator
```
