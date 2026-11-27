import React, { useState } from 'react';
import {
  calculateCutoffScore,
  CUTOFF_SCHEMES,
  type CutoffSchemeId,
  type CutoffResult
} from '@kalam/cutoff-calculator';

const inputKey = (schemeId: CutoffSchemeId, subjectId: string): string => `${schemeId}:${subjectId}`;

export const CutoffCalculator: React.FC = () => {
  const [schemeId, setSchemeId] = useState<CutoffSchemeId>('engineering-tnea');
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CutoffResult | null>(null);

  const scheme = CUTOFF_SCHEMES.find(option => option.id === schemeId)!;
  const canEditWeights = !scheme.officialFormula && scheme.kind !== 'entrance-score';

  const selectScheme = (nextSchemeId: CutoffSchemeId) => {
    setSchemeId(nextSchemeId);
    setResult(null);
  };

  const handleCalculate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missingSubject = scheme.subjects.find(subject => marks[inputKey(scheme.id, subject.id)]?.trim() === undefined || marks[inputKey(scheme.id, subject.id)]?.trim() === '');
    if (missingSubject) {
      setResult({
        valid: false,
        score: 0,
        maxScore: 0,
        percentage: 0,
        errors: [`Enter your ${missingSubject.label} marks to calculate the score.`]
      });
      return;
    }

    const calculation = calculateCutoffScore(
      scheme.subjects.map(subject => ({
        ...subject,
        marks: Number(marks[inputKey(scheme.id, subject.id)]),
        weight: Number(weights[inputKey(scheme.id, subject.id)] ?? subject.weight)
      }))
    );
    setResult(calculation);
  };

  const handleReset = () => {
    setMarks(current => {
      const next = { ...current };
      scheme.subjects.forEach(subject => delete next[inputKey(scheme.id, subject.id)]);
      return next;
    });
    setWeights(current => {
      const next = { ...current };
      scheme.subjects.forEach(subject => delete next[inputKey(scheme.id, subject.id)]);
      return next;
    });
    setResult(null);
  };

  return (
    <section className="mx-auto w-full max-w-5xl" aria-labelledby="cutoff-calculator-title">
      <header className="mb-7 text-center">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.16em] text-[#548b00]">Admission score tools</p>
        <h1 id="cutoff-calculator-title" className="text-3xl font-semibold tracking-tight text-[#252a30] sm:text-4xl">
          Cutoff Calculator
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#68717d] sm:text-base">
          Choose a department, enter your marks, and calculate the relevant score.
        </p>
      </header>

      <nav className="mb-6 flex gap-2 overflow-x-auto pb-2" aria-label="Choose department">
        {CUTOFF_SCHEMES.map(option => (
          <button
            key={option.id}
            type="button"
            aria-pressed={schemeId === option.id}
            onClick={() => selectScheme(option.id)}
            className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#71a900] focus:ring-offset-2 ${
              schemeId === option.id
                ? 'border-[#64a500] bg-[#64a500] text-white shadow-md'
                : 'border-[#343a40] bg-white text-[#343a40] hover:border-[#64a500] hover:text-[#548b00]'
            }`}
          >
            {option.department}
          </button>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <form onSubmit={handleCalculate} autoComplete="off" className="rounded-3xl border border-[#d9e1eb] bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-col gap-1 border-b border-[#e7ebf0] pb-5">
            <span className="text-sm font-medium text-[#68717d]">Selected department</span>
            <h2 className="text-xl font-semibold text-[#252a30]">{scheme.name}</h2>
            <p className="mt-1 text-sm leading-6 text-[#68717d]">{scheme.description}</p>
          </div>

          <h3 className="mb-4 text-base font-semibold text-[#252a30]">
            {scheme.kind === 'entrance-score' ? 'Enter your entrance exam score' : 'Enter the following subject marks'}
          </h3>

          <div className="space-y-4">
            {scheme.subjects.map(subject => {
              const key = inputKey(scheme.id, subject.id);
              return (
                <div key={subject.id} className={`grid gap-3 ${canEditWeights ? 'sm:grid-cols-[minmax(0,1fr)_130px]' : ''}`}>
                  <div>
                    <label htmlFor={`marks-${key}`} className="mb-1.5 block text-sm font-medium text-[#5f6872]">
                      {subject.label} <span className="text-[#8b949e]">(out of {subject.maxMarks})</span>
                    </label>
                    <input
                      id={`marks-${key}`}
                      type="number"
                      min={0}
                      max={subject.maxMarks}
                      step="any"
                      required
                      value={marks[key] ?? ''}
                      onChange={event => {
                        setMarks(current => ({ ...current, [key]: event.target.value }));
                        setResult(null);
                      }}
                      placeholder={`${subject.label} marks`}
                      className="w-full rounded-lg border border-[#d6e0ec] bg-[#f8fafc] px-4 py-3 text-sm text-[#303841] placeholder:text-[#97a1ad] focus:border-[#64a500] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#64a500]/20"
                    />
                  </div>
                  {canEditWeights && (
                    <div>
                      <label htmlFor={`weight-${key}`} className="mb-1.5 block text-sm font-medium text-[#5f6872]">
                        Weight
                      </label>
                      <input
                        id={`weight-${key}`}
                        type="number"
                        min={0}
                        step="any"
                        value={weights[key] ?? String(subject.weight)}
                        onChange={event => {
                          setWeights(current => ({ ...current, [key]: event.target.value }));
                          setResult(null);
                        }}
                        aria-label={`${subject.label} weight`}
                        className="w-full rounded-lg border border-[#d6e0ec] bg-[#f8fafc] px-3 py-3 text-sm text-[#303841] focus:border-[#64a500] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#64a500]/20"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl border border-[#e1e7ef] bg-[#f8fafc] p-4 text-sm leading-6 text-[#5f6872]">
            <span className="font-semibold text-[#343a40]">Calculation: </span>{scheme.formula}
            {canEditWeights && <span className="block text-xs text-[#68717d]">Weights are editable. Set them to match your target college or course admission criteria.</span>}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-full bg-[#64a500] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#548b00] focus:outline-none focus:ring-2 focus:ring-[#64a500] focus:ring-offset-2"
            >
              Calculate
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full bg-[#4b5563] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#374151] focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Reset
            </button>
          </div>
        </form>

        <aside className="flex flex-col space-y-4" aria-live="polite">
          {result?.valid ? (
            <section className="rounded-3xl border border-[#d9e1eb] bg-white p-6 shadow-sm sm:p-7">
              <p className="text-sm font-semibold text-[#68717d]">{scheme.scoreLabel}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-5xl font-semibold tracking-tight text-[#252a30]">{result.score}</span>
                <span className="text-lg text-[#68717d]">/ {result.maxScore}</span>
              </div>
              {scheme.kind !== 'entrance-score' && (
                <p className="mt-3 text-sm text-[#68717d]">Weighted equivalent: <strong className="text-[#343a40]">{result.percentage}%</strong></p>
              )}
              {!scheme.officialFormula && (
                <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  This is a weighted academic estimate, not an official admission cutoff. Criteria vary by course, institution, category, and admission year.
                </p>
              )}
              {scheme.kind === 'entrance-score' && (
                <p className="mt-5 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-900">
                  This is your entered NEET score, not a prediction of qualifying marks, rank, or seat allotment.
                </p>
              )}
            </section>
          ) : (
            <section className="rounded-3xl border border-[#d9e1eb] bg-white p-6 shadow-sm sm:p-7">
              <p className="text-sm font-semibold text-[#68717d]">Your result</p>
              <p className="mt-2 text-2xl font-semibold text-[#252a30]">Enter marks to calculate</p>
              <p className="mt-2 text-sm leading-6 text-[#68717d]">Your {scheme.scoreLabel.toLowerCase()} will appear here.</p>
              {result && !result.valid && (
                <ul className="mt-4 list-inside list-disc rounded-xl bg-red-50 p-3 text-sm leading-6 text-red-700" role="alert">
                  {result.errors.map(error => <li key={error}>{error}</li>)}
                </ul>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-[#e1e7ef] bg-white p-5">
            <h3 className="text-sm font-semibold text-[#343a40]">Before you apply</h3>
            <p className="mt-2 text-xs leading-5 text-[#68717d]">
              Admission cutoffs and ranking rules can change each year. Confirm the current formula, eligible subjects, reservation rules, and closing ranks with the official admissions authority.
            </p>
          </section>
        </aside>
      </div>
    </section>
  );
};

export default CutoffCalculator;
